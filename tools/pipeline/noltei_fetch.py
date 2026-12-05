"""Rekordy Zostera noltei (zostera drobna) z GBIF jako warstwa mapy.

HELCOM nie publikuje mapy rozmieszczenia Zostera noltei (w katalogu MADS jest tylko Zostera marina, HOLAS 3), więc
źródłem są rekordy GBIF, z tymi samymi zasadami co dla Z. marina w gbif_fetch.py:
  * takson z dopasowania nazwy w GBIF (wraz z synonimami, np. Nanozostera noltei),
  * tylko licencje CC0 1.0 i CC BY 4.0, bez zbiorów DNA środowiskowego,
  * lata 2000–2026 (gatunek rzadki; okno jak w HOLAS 3), niepewność położenia ≤ 1000 m albo nie podana,
  * tylko obszar HELCOM: podakweny 2022 z buforem 2 km (rekordy przybrzeżne), bez Morza Wattowego i Morza Północnego.

Użycie:  py tools/pipeline/noltei_fetch.py
Wynik:   src/assets/data/baltic/zostera_noltei.geojson, data/raw/gbif/noltei_datasets.json
"""
import glob
import json
import os
import re
import time

import geopandas as gpd
from shapely.geometry import Point

from common import RAW
from gbif_fetch import BBOX, LICENCES, get

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "src", "assets", "data", "baltic", "zostera_noltei.geojson")
EDNA = re.compile(r"metabarcod|eDNA|environmental DNA", re.I)
UNC_MAX = 1000


def main():
    m = get("species/match", dict(name="Zostera noltei", kingdom="Plantae"))
    taxon = m.get("acceptedUsageKey") or m["usageKey"]
    print("taxon", taxon, m.get("scientificName"), m.get("matchType"), flush=True)
    pts = []
    for lic in LICENCES:
        offset = 0
        while True:
            q = dict(taxonKey=taxon, geometry=BBOX, hasCoordinate="true", hasGeospatialIssue="false", license=lic,
                     year="2000,2026", limit=300, offset=offset)
            page = get("occurrence/search", q)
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
        datasets[k] = dict(title=d.get("title"), licence=d.get("license"), doi=d.get("doi"), publisher=None)
        if d.get("publishingOrganizationKey"):
            datasets[k]["publisher"] = get(f"organization/{d['publishingOrganizationKey']}").get("title")
        time.sleep(1.0)
    edna = {k for k, v in datasets.items() if EDNA.search(v.get("title") or "")}
    pts = [p for p in pts if p["dataset"] not in edna]

    sub = gpd.read_file(glob.glob(os.path.join(RAW, "helcom", "subbasins_l2", "*.shp"))[0]).to_crs(3035)
    area = sub.buffer(2000).union_all()
    g = gpd.GeoDataFrame(pts, geometry=[Point(p["lon"], p["lat"]) for p in pts], crs=4326)
    inside = g.to_crs(3035).within(area)
    g = g[inside.values].copy()
    for k in datasets:
        datasets[k]["n"] = int((g["dataset"] == k).sum())
    datasets = {k: v for k, v in datasets.items() if v["n"] > 0}
    g["title"] = g["dataset"].map(lambda k: datasets.get(k, {}).get("title"))
    g[["year", "title", "geometry"]].to_file(OUT, driver="GeoJSON", COORDINATE_PRECISION=5)
    json.dump(dict(taxon=taxon, name=m.get("scientificName"), n=len(g), datasets=datasets),
              open(os.path.join(RAW, "gbif", "noltei_datasets.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("rekordy w obszarze HELCOM:", len(g), "z", len(pts), "| zbiory:", len(datasets), "| pominięte eDNA:", len(edna))


if __name__ == "__main__":
    main()
