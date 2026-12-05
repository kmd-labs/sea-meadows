"""Scenariusz "czysta woda": ile dna dostałoby światło, gdyby przejrzystość wody osiągnęła cel HELCOM?

HELCOM ocenia przejrzystość wody wskaźnikiem "Water clarity" (letnia głębokość Secchiego, czerwiec–wrzesień) z progiem
dobrego stanu dla każdego akwenu otwartego morza (HELCOM 2023, HOLAS 3, tabele 2–3). Scenariusz:
  * dla każdego podakwenu HELCOM (2022, poziom 2; kody SEA-001…SEA-017 = jednostki oceny) liczymy współczynnik
    k = próg dobrego stanu / średnia 2016–2021 (gdy średnia już spełnia próg: k = 1),
  * Secchi z predyktorów Protect Baltic mnożymy przez k, strefa fotyczna = 2,5 × Secchi (jak w baltic_model.py),
  * klasy liczone jak w modelu bazowym: warunki dla Zostery (miękkie dno, > 6 PSU, 1–8 m), roślin zakorzenionych
    (pozostałe miękkie dno fotyczne), fotyczne dno twarde.
Zatoka Pomorska leży w podakwenie Basen Bornholmski (próg HELCOM też jest ten sam); Zatoka Fińska ma w 2022 jeden
podakwen, a HOLAS 3 dwie jednostki (13A i 13B) — bierzemy średnią ich współczynników.

Wynik:  sekcja "clarity" w src/assets/data/baltic/stats.json i src/assets/data/baltic/clarity_gain.pmtiles
        (dno, które stałoby się fotyczne: 1 = warunki dla Zostery, 2 = rośliny zakorzenione, 3 = dno twarde)
"""
import json
import os

import geopandas as gpd
import numpy as np
import rasterio
from PIL import Image
from rasterio import features
from rasterio.enums import Resampling

from baltic_model import CELL_KM2, P, PHOTIC_K, ZOS_DMAX, ZOS_DMIN, ZOS_SAL
from common import PUB, WORK
from tiles import write_pmtiles

OUT = os.path.join(PUB, "baltic"); W = os.path.join(WORK, "baltic")
# HELCOM (2023) Water clarity, HELCOM core indicator report: próg (m) i średnia 2016–2021 (m)
HELCOM_SECCHI = {
    1: (7.6, 9.1), 2: (8.5, 7.8), 3: (8.2, 7.7), 4: (7.4, 7.4), 5: (7.1, 5.6), 6: (7.2, 6.1), 7: (7.1, 6.3),
    8: (6.5, 4.8), 9: (7.6, 5.7), 10: (8.4, 5.1), 11: (5.0, 3.1), 12: (7.1, 5.1),
    13: ((5.9 + 5.3) / 2, None), 14: (6.9, 6.4), 15: (6.8, 6.2), 16: (6.0, 5.0), 17: (5.8, 5.2)}
GOF_K = (5.9 / 4.3 + 5.3 / 3.8) / 2       # Zatoka Fińska: średnia współczynników jednostek 13A i 13B
COLORS = {1: (0, 184, 148, 255), 2: (0, 138, 23, 230), 3: (150, 140, 120, 160)}


def factor(sid):
    thr, avg = HELCOM_SECCHI[sid]
    k = GOF_K if avg is None else thr / avg
    return max(1.0, k)


def main():
    with rasterio.open(P("depth")) as ref:
        prof, T, shp, crs = ref.profile, ref.transform, ref.shape, ref.crs
    sb = gpd.read_file(P("subbasins_l2")).to_crs(crs)
    sb["sid"] = sb["HELCOM_ID"].str[-3:].astype(int)
    SUB = features.rasterize(((g, i) for g, i in zip(sb.geometry, sb["sid"])), out_shape=shp, transform=T, fill=0, dtype="uint8")
    K = np.zeros(256, np.float32)
    for sid in sb["sid"]:
        K[sid] = factor(int(sid))
    base = rasterio.open(os.path.join(W, "potential_3035.tif")).read(1)
    subst = rasterio.open(os.path.join(W, "substrate_3035.tif")).read(1)

    GAIN = np.full(shp, 255, np.uint8)
    st = {int(i): dict(photic=0, zostera=0, rooted=0, hard=0) for i in sb["sid"]}
    keys = ["depth", "secchi_mean", "bottom_salinity_mean"]
    srcs = {k: rasterio.open(P(k)) for k in keys}
    step = 512
    for r0 in range(0, shp[0], step):
        win = rasterio.windows.Window(0, r0, shp[1], min(step, shp[0] - r0))
        a = {k: s.read(1, window=win).astype(np.float32) for k, s in srcs.items()}
        sub = SUB[r0:r0 + win.height]; sbs = subst[r0:r0 + win.height]; b = base[r0:r0 + win.height]
        water = (sub > 0) & np.isfinite(a["depth"]) & (a["depth"] > 0)
        sec = a["secchi_mean"] * K[sub]
        photic = water & np.isfinite(sec) & (a["depth"] <= PHOTIC_K * sec)
        softb = sbs <= 2
        zos = photic & softb & (a["bottom_salinity_mean"] > ZOS_SAL) & (a["depth"] >= ZOS_DMIN) & (a["depth"] <= ZOS_DMAX)
        c = np.zeros(sub.shape, np.uint8)
        c[photic & (sbs == 3)] = 3; c[photic & softb] = 2; c[zos] = 1
        new = (c > 0) & ((b == 0) | (b == 255) | ((b == 2) & (c == 1)))   # nowe dno fotyczne albo rośliny → Zostera
        g = np.full(sub.shape, 255, np.uint8); g[new] = c[new]
        GAIN[r0:r0 + win.height] = g
        for i in st:
            m = sub == i
            if not m.any():
                continue
            st[i]["photic"] += int((photic & m).sum()); st[i]["zostera"] += int((c == 1)[m].sum())
            st[i]["rooted"] += int((c == 2)[m].sum()); st[i]["hard"] += int((c == 3)[m].sum())
        print("wiersze", r0, flush=True)

    prof.update(dtype="uint8", nodata=255, compress="deflate", count=1)
    tif = os.path.join(W, "clarity_gain_3035.tif")
    with rasterio.open(tif, "w", **prof) as d:
        d.write(GAIN, 1)
    lut = np.zeros((256, 4), np.uint8)
    for k, col in COLORS.items():
        lut[k] = col

    def render(a, z):
        v = np.nan_to_num(a, nan=255).astype(np.uint8)
        if not np.isin(v, list(COLORS)).any():
            return None
        return Image.fromarray(lut[v], "RGBA")
    write_pmtiles(os.path.join(OUT, "clarity_gain.pmtiles"), tif, (9.0, 53.0, 31.0, 66.0), range(4, 12), render, "png",
                  resampling=Resampling.nearest, nodata=255,
                  metadata={"name": "Sea Meadows — seabed gaining light at the HELCOM water clarity target",
                            "attribution": "HELCOM (Protect Baltic predictors, HOLAS 3 water clarity thresholds)"})

    path = os.path.join(OUT, "stats.json")
    S = json.load(open(path, encoding="utf-8"))
    rows = []
    for s in S["subbasins"]:
        i = s["sid"]; thr, avg = HELCOM_SECCHI[i]
        rows.append(dict(sid=i, factor=round(factor(i), 3), threshold_m=round(thr, 2), status_m=avg,
                         photic_km2=round(st[i]["photic"] * CELL_KM2, 1), zostera_km2=round(st[i]["zostera"] * CELL_KM2, 1),
                         rooted_km2=round(st[i]["rooted"] * CELL_KM2, 1), hard_km2=round(st[i]["hard"] * CELL_KM2, 1)))
        print(s["code"], s["name"], rows[-1], "| teraz", s["photic_km2"], s["zostera_km2"], s["rooted_km2"], flush=True)
    S["clarity"] = dict(source="HELCOM (2023) Water clarity. HELCOM core indicator report (HOLAS 3)", subbasins=rows,
                        tiles="clarity_gain.pmtiles")
    json.dump(S, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
