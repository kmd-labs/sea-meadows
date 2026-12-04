"""Mapa potencjału łąk podwodnych dla obszaru HELCOM, w definicjach HELCOM HUB.

Siatka: predyktory HELCOM / Protect Baltic, 250 m, EPSG:3035 (ETRS89-LAEA). Obszar: 17 podakwenów HELCOM 2022 (level 2),
czyli obszar Konwencji Helsińskiej z Kattegatem.

Klasy (zob. karty HUB: AA, AA.J1, AA.J1B, AA.J1B7):
  strefa fotyczna (HUB „AA Baltic photic benthos”): głębokość <= 2,5 x średnia głębokość Secchiego
      (zalecenie HUB: „Secchi depth multiplied by 2.5 … long-term growth season average”)
  podłoże: klasa dominująca (maksimum) z predykcji podłoża: piasek (J), miękkie/muł (H), gruboziarniste (I), twarde (A)
  1 — warunki dla biotopów z Zostera marina (HUB …1B7): fotyczne dno miękkie (J/H/I), zasolenie przy dnie > 6 PSU,
      głębokość 1–8 m (karta AA.J1B7: „Salinity range: >6 psu … Depth range: from 1 to about 8 meters”)
  2 — warunki dla roślin zakorzenionych (HUB …1B, w tym ramienice): pozostałe fotyczne dno miękkie
  3 — fotyczne dno twarde (HUB AA.A …): siedlisko glonów przytwierdzonych, nie łąk
  0 — dno afotyczne; 255 — poza obszarem / ląd
To mapa WARUNKÓW (potencjału), nie występowania: łąka może tu rosnąć, ale nie musi.

Wynik: src/assets/data/baltic/{potential.pmtiles, holas_zostera.geojson, holas_charophytes.geojson, stats.json}
"""
import json
import os

import geopandas as gpd
import numpy as np
import rasterio
from PIL import Image
from rasterio import features
from rasterio.enums import Resampling
from rasterio.warp import reproject
from shapely.geometry import shape

from common import PUB, RAW, WORK
from tiles import write_pmtiles

H = os.path.join(RAW, "helcom")
CAT = json.load(open(os.path.join(H, "catalog.json"), encoding="utf-8"))
P = lambda k: os.path.join(H, k, CAT[k]["data_files"][0])
OUT = os.path.join(PUB, "baltic"); W = os.path.join(WORK, "baltic")
PHOTIC_K = 2.5
ZOS_SAL, ZOS_DMIN, ZOS_DMAX = 6.0, 1.0, 8.0
SUBST = ["J", "H", "I", "A"]          # piasek, muł/miękkie, gruboziarniste, twarde (kody podłoża HUB)
CELL_KM2 = 0.0625
COLORS = {1: (0, 184, 148, 235), 2: (0, 138, 23, 200), 3: (150, 140, 120, 120)}


def main():
    os.makedirs(OUT, exist_ok=True); os.makedirs(W, exist_ok=True)
    with rasterio.open(P("depth")) as ref:
        prof, T, shp, crs = ref.profile, ref.transform, ref.shape, ref.crs
    sb = gpd.read_file(P("subbasins_l2")).to_crs(crs)
    sb["sid"] = sb["HELCOM_ID"].str[-3:].astype(int)
    SUB = features.rasterize(((g, i) for g, i in zip(sb.geometry, sb["sid"])), out_shape=shp, transform=T, fill=0, dtype="uint8")

    keys = ["depth", "secchi_mean", "bottom_salinity_mean", "sand", "soft", "coarse", "hard"]
    srcs = {k: rasterio.open(P(k)) for k in keys}
    for k, s in srcs.items():
        assert s.shape == shp and s.transform == T, k
    CLS = np.full(shp, 255, np.uint8); SUBS = np.full(shp, 255, np.uint8)
    stats = {int(i): dict(water=0, photic=0, c1=0, c2=0, c3=0, zos_by_subst={c: 0 for c in SUBST[:3]}) for i in sb["sid"]}
    step = 400
    for r0 in range(0, shp[0], step):
        win = rasterio.windows.Window(0, r0, shp[1], min(step, shp[0] - r0))
        a = {k: s.read(1, window=win).astype(np.float32) for k, s in srcs.items()}
        sub = SUB[r0:r0 + win.height]
        water = (sub > 0) & np.isfinite(a["depth"]) & (a["depth"] > 0)
        photic = water & np.isfinite(a["secchi_mean"]) & (a["depth"] <= PHOTIC_K * a["secchi_mean"])
        st = np.stack([np.nan_to_num(a[k], nan=-1) for k in ("sand", "soft", "coarse", "hard")])
        subst = np.argmax(st, axis=0).astype(np.uint8); subst[st.max(axis=0) < 0] = 255
        softb = subst <= 2
        zos = photic & softb & (a["bottom_salinity_mean"] > ZOS_SAL) & (a["depth"] >= ZOS_DMIN) & (a["depth"] <= ZOS_DMAX)
        c = np.full(sub.shape, 255, np.uint8); c[water] = 0
        c[photic & (subst == 3)] = 3; c[photic & softb] = 2; c[zos] = 1
        CLS[r0:r0 + win.height] = c; SUBS[r0:r0 + win.height] = np.where(water, subst, 255)
        for i in stats:
            m = sub == i
            if not m.any():
                continue
            S = stats[i]
            S["water"] += int((water & m).sum()); S["photic"] += int((photic & m).sum())
            for k in (1, 2, 3):
                S[f"c{k}"] += int(((c == k) & m).sum())
            for j, code in enumerate(SUBST[:3]):
                S["zos_by_subst"][code] += int((zos & m & (subst == j)).sum())
        print("wiersze", r0, flush=True)
    for s in srcs.values():
        s.close()
    prof.update(dtype="uint8", nodata=255, compress="deflate", count=1)
    cls_tif = os.path.join(W, "potential_3035.tif")
    with rasterio.open(cls_tif, "w", **prof) as d:
        d.write(CLS, 1)
    with rasterio.open(os.path.join(W, "substrate_3035.tif"), "w", **prof) as d:
        d.write(SUBS, 1)

    # --- porównanie z obserwowanym występowaniem (HOLAS 3, siatka 1 km) ---
    def to_holas_grid(mask, path):
        with rasterio.open(path) as h:
            obs = h.read(1); dst = np.zeros(h.shape, np.uint8)
            reproject(mask.astype(np.uint8), dst, src_transform=T, src_crs=crs, dst_transform=h.transform, dst_crs=h.crs,
                      resampling=Resampling.max)
            sbh = np.zeros(h.shape, np.uint8)
            reproject(SUB, sbh, src_transform=T, src_crs=crs, dst_transform=h.transform, dst_crs=h.crs, resampling=Resampling.nearest)
            return obs == 1, dst > 0, sbh, h.transform, h.crs
    val = {}
    for key, mask, label in [("zostera", CLS == 1, "zostera_holas3"), ("charophytes", (CLS == 1) | (CLS == 2), "charophytes_holas3")]:
        obs, pot, sbh, ht, hcrs = to_holas_grid(mask, P(label))
        tot = dict(observed_cells=int(obs.sum()), observed_in_potential=int((obs & pot).sum()))
        per = {}
        for i in stats:
            m = sbh == i
            per[i] = dict(observed_cells=int((obs & m).sum()), observed_in_potential=int((obs & pot & m).sum()))
        val[key] = dict(total=tot, per_subbasin=per)
        # kontury obserwacji do mapy
        geoms = [shape(g) for g, v in features.shapes(obs.astype(np.uint8), mask=obs, transform=ht) if v == 1]
        gdf = gpd.GeoDataFrame(geometry=geoms, crs=hcrs).to_crs(4326)
        gdf["geometry"] = gdf.geometry.simplify(0.002)
        gdf.to_file(os.path.join(OUT, f"holas_{key}.geojson"), driver="GeoJSON", COORDINATE_PRECISION=4)
        print(key, tot, flush=True)

    # podakweny do mapy: subbasins_vectors.py

    # --- kafle mapy potencjału ---
    lut = np.zeros((256, 4), np.uint8)
    for k, col in COLORS.items():
        lut[k] = col

    def render(a, z):
        v = np.nan_to_num(a, nan=255).astype(np.uint8)
        if not np.isin(v, list(COLORS)).any():
            return None
        return Image.fromarray(lut[v], "RGBA")
    n = write_pmtiles(os.path.join(OUT, "potential.pmtiles"), cls_tif, (9.0, 53.0, 31.0, 66.0), range(4, 12), render, "png",
                      resampling=Resampling.nearest, nodata=255,
                      metadata={"name": "Sea Meadows — habitat potential (HELCOM HUB)", "attribution": "HELCOM (Protect Baltic predictors, sub-basins 2022)"})

    names = dict(zip(g["sid"], g["name"])); codes = dict(zip(g["sid"], g["HELCOM_ID"]))
    out = dict(cell_km2=CELL_KM2, photic_k=PHOTIC_K, zostera=dict(salinity_min=ZOS_SAL, depth_min=ZOS_DMIN, depth_max=ZOS_DMAX),
               classes={"1": "zostera", "2": "rooted", "3": "photic_hard"}, colors={str(k): list(v) for k, v in COLORS.items()},
               subbasins=[dict(sid=i, code=codes[i], name=names[i],
                               water_km2=round(S["water"] * CELL_KM2, 1), photic_km2=round(S["photic"] * CELL_KM2, 1),
                               zostera_km2=round(S["c1"] * CELL_KM2, 1), rooted_km2=round(S["c2"] * CELL_KM2, 1),
                               photic_hard_km2=round(S["c3"] * CELL_KM2, 1),
                               zostera_by_hub={f"AA.{c}1B7": round(v * CELL_KM2, 1) for c, v in S["zos_by_subst"].items()},
                               holas_zostera_cells=val["zostera"]["per_subbasin"][i]["observed_cells"],
                               holas_zostera_in_potential=val["zostera"]["per_subbasin"][i]["observed_in_potential"],
                               holas_charophyte_cells=val["charophytes"]["per_subbasin"][i]["observed_cells"],
                               holas_charophyte_in_potential=val["charophytes"]["per_subbasin"][i]["observed_in_potential"])
                          for i, S in sorted(stats.items())],
               validation={k: v["total"] for k, v in val.items()}, tiles=n)
    json.dump(out, open(os.path.join(OUT, "stats.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    for s_ in out["subbasins"]:
        print(s_["code"], s_["name"], s_["photic_km2"], s_["zostera_km2"], s_["rooted_km2"], s_["holas_zostera_cells"], s_["holas_zostera_in_potential"])


if __name__ == "__main__":
    main()
