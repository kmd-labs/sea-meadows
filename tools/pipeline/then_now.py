"""Zostera marina dawniej i dziś, w tej samej postaci co HELCOM HOLAS 3 (do suwaka porównania na mapie Bałtyku).

  * Dziś: HELCOM HOLAS 3 (EC_22, rekordy 2000–2021 uogólnione przez HELCOM do kwadratów 5×5 km i przycięte do dna
    płytszego niż 10 m). Kwadrat z komórkami przy zasoleniu dna < 5 PSU ma doubtful = true (jak w holas_layers.py).
  * Dawniej: rekordy GBIF Zostera marina sprzed 2000 r. (licencje CC0 1.0 i CC BY 4.0, niepewność położenia ≤ 5 km
    albo nie podana), uogólnione tą samą metodą: kwadraty siatki HELCOM 5×5 km (EPSG:3035, początek y przesunięty
    o 2 km; dopasowane do kwadratów HOLAS 3) i przycięte do obszaru, który HOLAS 3 ocenia (dno płytsze niż 10 m).
  * Obie warstwy dzielimy na kwadraty 5 km z długością geograficzną środka (cx), bo suwak na mapie rozdziela je po
    południku. Dokładność podziału = rozdzielczość danych.

Rekordy tylko obecności: brak rekordu w kwadracie nie znaczy, że łąki tam nie ma. Dawniej szukano rzadziej i gdzie
indziej, więc porównanie pokazuje, gdzie Zosterę kiedyś notowano, a nie bilans strat.

Użycie:  py tools/pipeline/then_now.py
Wynik:   src/assets/data/baltic/zostera_then.geojson, zostera_now.geojson, sekcja "then_now" w baltic/stats.json,
         data/raw/gbif/zostera_hist.json, hist_datasets.json
"""
import glob
import json
import os
import re
import time

import geopandas as gpd
import numpy as np
import rasterio
from pyproj import Transformer
from rasterio import features
from rasterio.warp import Resampling, reproject
from shapely.geometry import shape

from common import RAW
from gbif_fetch import BBOX, LICENCES, TAXON, get

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "src", "assets", "data", "baltic")
GRID, OX, OY = 5000, 0, 2000
UNC_MAX = 5000
SAL_MIN = 5.0
EDNA = re.compile(r"metabarcod|eDNA|environmental DNA", re.I)


def fetch_history():
    path = os.path.join(RAW, "gbif", "zostera_hist.json")
    if os.path.exists(path):
        return json.load(open(path, encoding="utf-8"))
    pts = []
    for lic in LICENCES:
        offset = 0
        while True:
            page = get("occurrence/search", dict(taxonKey=TAXON, geometry=BBOX, hasCoordinate="true", hasGeospatialIssue="false",
                                                 license=lic, year="1800,1999", limit=300, offset=offset))
            for r in page["results"]:
                unc = r.get("coordinateUncertaintyInMeters")
                if unc is not None and unc > UNC_MAX:
                    continue
                pts.append(dict(key=r["key"], dataset=r.get("datasetKey"), lon=r["decimalLongitude"], lat=r["decimalLatitude"],
                                year=r.get("year"), unc=unc, basis=r.get("basisOfRecord"), licence=lic))
            offset += len(page["results"])
            print(lic, offset, "/", page["count"], flush=True)
            if page["endOfRecords"] or not page["results"]:
                break
            time.sleep(1.5)
    datasets = {}
    for k in sorted({p["dataset"] for p in pts if p["dataset"]}):
        d = get(f"dataset/{k}")
        datasets[k] = dict(title=d.get("title"), licence=d.get("license"), doi=d.get("doi"), publisher=None,
                           n=sum(1 for p in pts if p["dataset"] == k))
        if d.get("publishingOrganizationKey"):
            datasets[k]["publisher"] = get(f"organization/{d['publishingOrganizationKey']}").get("title")
        time.sleep(1.0)
    edna = {k for k, v in datasets.items() if EDNA.search(v.get("title") or "")}
    pts = [p for p in pts if p["dataset"] not in edna]
    datasets = {k: v for k, v in datasets.items() if k not in edna}
    json.dump(pts, open(path, "w", encoding="utf-8"))
    json.dump(datasets, open(os.path.join(RAW, "gbif", "hist_datasets.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return pts


def blocks_to_geojson(block, keep, ht, hcrs, props, path):
    """Komórki 1 km (keep) zgrupowane w kwadraty 5 km (block = numer kwadratu) -> wielokąty z właściwościami."""
    lab = np.where(keep, block, 0).astype(np.int32)
    rows = []
    for g, v in features.shapes(lab, mask=lab > 0, transform=ht):
        rows.append(dict(geometry=shape(g), block=int(v)))
    gdf = gpd.GeoDataFrame(rows, geometry="geometry", crs=hcrs).dissolve(by="block", as_index=False).to_crs(4326)
    gdf["geometry"] = gdf.geometry.simplify(0.001)
    gdf["cx"] = gdf.geometry.centroid.x.round(4)
    for k, f in props.items():
        gdf[k] = gdf["block"].map(f)
    gdf.drop(columns=["block"]).to_file(path, driver="GeoJSON", COORDINATE_PRECISION=4)
    return len(gdf)


def main():
    with rasterio.open(os.path.join(RAW, "helcom", "zostera_holas3", "EC_22.tif")) as h:
        a = h.read(1)
        ht, hcrs, shp = h.transform, h.crs, h.shape
    assessed = a != 3
    now = a == 1
    sal_f = glob.glob(os.path.join(RAW, "helcom", "bottom_salinity_mean", "*.tif"))[0]
    with rasterio.open(sal_f) as s:
        sv = s.read(1).astype("float32")
        if s.nodata is not None:
            sv[sv == s.nodata] = np.nan
        smax = np.full(shp, np.nan, "float32")
        reproject(sv, smax, src_transform=s.transform, src_crs=s.crs, dst_transform=ht, dst_crs=hcrs,
                  resampling=Resampling.max, src_nodata=np.nan, dst_nodata=np.nan)

    # numer kwadratu 5 km (EPSG:3035) dla środka każdej komórki 1 km
    rr, cc = np.indices(shp)
    x = ht.c + (cc + 0.5) * ht.a
    y = ht.f + (rr + 0.5) * ht.e
    X, Y = Transformer.from_crs(hcrs, 3035, always_xy=True).transform(x, y)
    bx = np.floor((X - OX) / GRID).astype(np.int64)
    by = np.floor((Y - OY) / GRID).astype(np.int64)
    bx0, by0 = bx.min(), by.min()
    block = ((bx - bx0) * 10000 + (by - by0) + 1).astype(np.int64)
    assert block.max() < 2**31

    pts = fetch_history()
    tr = Transformer.from_crs(4326, 3035, always_xy=True)
    hist = {}
    for p in pts:
        px, py = tr.transform(p["lon"], p["lat"])
        k = int((np.floor((px - OX) / GRID) - bx0) * 10000 + (np.floor((py - OY) / GRID) - by0) + 1)
        e = hist.setdefault(k, dict(n=0, first=9999, last=0))
        e["n"] += 1
        if p["year"]:
            e["first"] = min(e["first"], p["year"]); e["last"] = max(e["last"], p["year"])
    then = np.isin(block, list(hist)) & assessed

    doubt_block = {}
    nb = block[now]
    for k, d in zip(nb, (smax[now] < SAL_MIN)):
        doubt_block.setdefault(int(k), []).append(bool(d))
    doubt_block = {k: sum(v) > len(v) / 2 for k, v in doubt_block.items()}

    n_then = blocks_to_geojson(block, then, ht, hcrs, dict(n=lambda k: hist[k]["n"], first=lambda k: hist[k]["first"], last=lambda k: hist[k]["last"]),
                               os.path.join(OUT, "zostera_then.geojson"))
    n_now = blocks_to_geojson(block, now, ht, hcrs, dict(doubtful=lambda k: doubt_block.get(k, False)), os.path.join(OUT, "zostera_now.geojson"))

    then_b = set(np.unique(block[then]).tolist())
    now_b = set(np.unique(block[now]).tolist())
    still = len(then_b & now_b)
    years = [p["year"] for p in pts if p["year"]]
    st_path = os.path.join(OUT, "stats.json")
    st = json.load(open(st_path, encoding="utf-8"))
    st["then_now"] = dict(records=len(pts), records_in_area=int(sum(hist[k]["n"] for k in then_b)),
                          year_min=min(years), year_max=max(years), then_cells=len(then_b), now_cells=len(now_b),
                          then_still_now=still, then_still_pct=round(100 * still / len(then_b), 1) if then_b else None,
                          grid_km=GRID / 1000)
    json.dump(st, open(st_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("dawniej: kwadraty", n_then, "| dziś:", n_now, "| dawne nadal w HOLAS 3:", still, "/", len(then_b), json.dumps(st["then_now"]))


if __name__ == "__main__":
    main()
