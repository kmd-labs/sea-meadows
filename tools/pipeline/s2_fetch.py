"""Pobiera JEDNĄ letnią scenę Sentinel-2 L2A na rok (Earth Search, AWS) dla ramki 20x20 km lokalizacji.

Jak w raporcie z hand-offu: obraz dna z sierpnia. Reguła wyboru dla roku:
  1. kandydaci z okna 1–31 sierpnia; jeśli żaden się nie nadaje — 1–30 września; potem 15–31 lipca,
  2. kandydat nadaje się, gdy maska chmur SCL z 1-km buforem (jak w analizie) zostawia >= 80% płycizny
     (dno 0,5–10 m wg EMODnet) i są widoczne zbiory odniesienia (głęboka woda i jasny piasek, >= 200 pikseli każdy),
  3. spośród nadających się wybierana jest scena o najwyższym kontraście dna (piasek / głęboka woda, < 20),
  4. gdy w żadnym oknie nie ma sceny z 80% czystej płycizny, próg spada do 50% (jak `clear_spot >= 0,5` w hand-offie)
     i wybierana jest scena najczystsza.
Ta sama kolekcja (sentinel-2-l2a), filtr zachmurzenia kafla (< 60%) i deduplikacja wersji co w hand-offie.
Pasma zapisywane jako surowe DN uint16 (odbicie = DN * 1e-4, 0 = brak danych).

Użycie:  py tools/pipeline/s2_fetch.py <site> [rok_od] [rok_do]
Wynik:   data/raw/s2/<site>/<rok>/<data>.npz + data/raw/s2/<site>/scenes.json (kandydaci i uzasadnienie wyboru)
"""
import json
import os
import re
import sys
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.windows import from_bounds
from pystac_client import Client
from scipy import ndimage
import glob

from common import BAD_SCL, COLL, RAW, SITE, STAC, selection_masks, site_bounds, site_depth, site_shape

BANDS = ("blue", "green", "red", "nir")
WINDOWS = [("08-01", "08-31"), ("09-01", "09-30"), ("07-15", "07-31")]
CLEAR_MIN, CLEAR_FALLBACK = 0.8, 0.5
CLOUD_BUF_PX = 100   # 1 km bufora wokół chmur > 1 ha, jak w analizie (cienie bywają przesunięte)
MAX_CONTRAST_READS = 6


def version(item_id):
    m = re.search(r"_(\d+)_L2A$", item_id)
    return int(m.group(1)) if m else 0


def read(href, s, nearest=False):
    with rasterio.open(href) as src:
        assert src.crs.to_epsg() == s["epsg"], (href, src.crs)
        win = from_bounds(*site_bounds(s), transform=src.transform)
        return src.read(1, window=win, out_shape=site_shape(s), boundless=True, fill_value=0,
                        resampling=Resampling.nearest if nearest else Resampling.bilinear)


def search(s, year):
    res = Client.open(STAC).search(collections=[COLL], bbox=s["bbox_wgs84"], datetime=f"{year}-07-15/{year}-09-30",
                                   query={"eo:cloud_cover": {"lt": 60}}, max_items=500)
    by_day = {}
    for it in res.items():
        if s["tile"] not in it.id:
            continue
        d = it.datetime.strftime("%Y-%m-%d")
        if d not in by_day or version(it.id) > version(by_day[d].id):
            by_day[d] = it
    return sorted(by_day.values(), key=lambda i: i.datetime)


def main():
    s = SITE[sys.argv[1]]
    y0 = int(sys.argv[2]) if len(sys.argv) > 2 else 2017
    y1 = int(sys.argv[3]) if len(sys.argv) > 3 else 2026
    deep, bright, shallow = selection_masks(site_depth(s))
    base = os.path.join(RAW, "s2", s["id"]); os.makedirs(base, exist_ok=True)
    # stałe jasne obiekty (plaże), które SCL myli z chmurami — z poprzednio pobranych scen; nie są źródłem bufora
    prev = sorted(f for f in glob.glob(os.path.join(base, "*", "*.npz")) if ".part" not in f)
    falsecloud = np.zeros(shallow.shape, bool)
    if len(prev) >= 5:
        acc = np.zeros(shallow.shape, np.float32)
        for f in prev:
            acc += np.isin(np.load(f)["scl"], [8, 9])
        falsecloud = acc / len(prev) >= 0.3

    def buffered_ok(scl):
        ok = np.isin(scl, BAD_SCL, invert=True)
        cloud = np.isin(scl, [8, 9]) & ~falsecloud
        if cloud.any():
            lab, n = ndimage.label(cloud)
            sizes = ndimage.sum(cloud, lab, range(1, n + 1))
            cloud = np.isin(lab, np.nonzero(sizes >= 100)[0] + 1)
        if cloud.any():
            ok &= ndimage.distance_transform_edt(~cloud) > CLOUD_BUF_PX
        return ok
    path = os.path.join(base, "scenes.json")
    log = json.load(open(path)) if os.path.exists(path) else {}

    def scl_stats(it):
        d = it.datetime.strftime("%Y-%m-%d")
        rec = {"id": it.id, "date": d, "tile_cloud": it.properties.get("eo:cloud_cover"),
               "baseline": it.properties.get("s2:processing_baseline"), "sun_elev": it.properties.get("view:sun_elevation")}
        try:
            ok = buffered_ok(read(it.assets["scl"].href, s, nearest=True))
            rec.update(clear_shallow=round(float(ok[shallow].mean()), 3), n_deep=int((ok & deep).sum()),
                       n_bright=int((ok & bright).sum()))
        except Exception as e:
            rec["error"] = str(e)[:300]
        return rec, it

    def contrast(pair):
        rec, it = pair
        try:
            ok = buffered_ok(read(it.assets["scl"].href, s, nearest=True))
            g = read(it.assets["green"].href, s).astype(np.float32) * 1e-4
            ok &= g > 0
            sand, dw = np.percentile(g[bright & ok], 95), np.median(g[deep & ok])
            rec["contrast"] = round(float(sand / dw), 2) if dw > 0.005 else None
        except Exception as e:
            rec["error"] = str(e)[:300]
        return rec

    for y in range(y0, y1 + 1):
        items = search(s, y)
        with ThreadPoolExecutor(6) as ex:
            stats = list(ex.map(scl_stats, items))
        chosen, why = None, None
        for clear_min in (CLEAR_MIN, CLEAR_FALLBACK):
            for lo, hi in WINDOWS:
                cand = [(r, it) for r, it in stats if "error" not in r and lo <= r["date"][5:] <= hi
                        and r["clear_shallow"] >= clear_min and r["n_deep"] >= 200 and r["n_bright"] >= 200]
                cand = sorted(cand, key=lambda p: -p[0]["clear_shallow"])[:MAX_CONTRAST_READS]
                if not cand:
                    continue
                with ThreadPoolExecutor(6) as ex:
                    recs = list(ex.map(contrast, cand))
                ok = [(r, it) for r, (_, it) in zip(recs, cand) if r.get("contrast") and r["contrast"] < 20]
                if ok:
                    if clear_min == CLEAR_MIN:
                        chosen = max(ok, key=lambda p: p[0]["contrast"])
                        why = f"okno {lo}..{hi}, czysta płycizna >= {clear_min:.0%}, najwyższy kontrast dna"
                    else:
                        chosen = max(ok, key=lambda p: p[0]["clear_shallow"])
                        why = f"okno {lo}..{hi}, brak sceny z >= {CLEAR_MIN:.0%} czystej płycizny; wybrano najczystszą"
                    break
            if chosen:
                break
        entry = {"candidates": [r for r, _ in stats], "chosen": None, "reason": why}
        if chosen:
            rec, it = chosen
            ydir = os.path.join(base, str(y)); os.makedirs(ydir, exist_ok=True)
            out = os.path.join(ydir, rec["date"] + ".npz")
            if not os.path.exists(out):
                data = {"scl": read(it.assets["scl"].href, s, nearest=True).astype(np.uint8)}
                for key in BANDS:
                    data[key] = read(it.assets[key].href, s).astype(np.uint16)
                np.savez_compressed(out + ".part.npz", **data)
                os.replace(out + ".part.npz", out)
            entry["chosen"] = rec["date"]
        else:
            entry["reason"] = "brak sceny L2A z czystą płycizną w oknie 15 lipca – 30 września"
        log[str(y)] = entry
        print(s["id"], y, f"kandydatów: {len(items)}", "wybrano:", entry["chosen"], "|", entry["reason"], flush=True)
        json.dump(log, open(path, "w"), indent=1)


if __name__ == "__main__":
    main()
