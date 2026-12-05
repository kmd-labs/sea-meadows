"""Walidacja: czy to, co aplikacja pokazuje jako łąkę, zgadza się z niezależnymi danymi?

Ramki 20x20 km (wynik site_analysis.py, mapy klas data/work/<site>/cls.npy):
  F = odsetek wiarygodnych lat (trend.years), w których piksel wyszedł jako roślinność.
  1. HOLAS 3 (HELCOM, Zostera marina 2016–2021, komórki 1 km): średni udział roślinności w komórkach z Zosterą
     i bez niej; AUC (Mann–Whitney) — szansa, że losowa komórka z Zosterą ma więcej wykrytej roślinności niż losowa bez.
  2. GBIF (Zostera marina, CC0 / CC BY 4.0, od 2010 r., niepewność położenia <= 100 m lub nieznana): ile punktów
     wypada w strefie analizy i ile z nich trafia w roślinność (w promieniu 30 m) wobec odsetka trafień losowych.
  3. Głębokość: część roślinności głębiej niż 8 m (granica HUB dla Zostery) i głębiej niż strefa fotyczna 2,5 × Secchi.
  4. Podłoże HELCOM pod roślinnością: piasek, muł, żwir, twarde (na twardym dnie ciemne plamy to raczej morszczyn).
  5. Stałość: rozrzut powierzchni między wiarygodnymi latami.
  6. Dno stale ciemne: woda 0,5–6 m, której jasny stan (p90 Rn) < 0,2 — poza strefą metody; może to być stała łąka,
     ale też muł lub kamienie. Jego zgodność z HOLAS 3 liczona tak samo jak w p. 1.

Bałtyk (model potencjału i warstwa S2): gdzie wypadają punkty GBIF — w warunkach dla Zostery, w strefie
fotycznej, w dnie widocznym z orbity — wobec udziału tych klas w powierzchni morza.

Wynik: src/assets/data/validation.json
"""
import json
import re
import os

import geopandas as gpd
import numpy as np
import rasterio
from pyproj import Transformer
from shapely.geometry import Point
from rasterio.warp import reproject, Resampling
from rasterio.windows import from_bounds
from scipy import ndimage, stats

from common import PUB, RAW, SITES, WORK, site_transform

HOLAS = os.path.join(RAW, "helcom", "zostera_holas3", "EC_22.tif")
SUBST = os.path.join(WORK, "baltic", "substrate_3035.tif")
POT = os.path.join(WORK, "baltic", "potential_3035.tif")
S2V = os.path.join(WORK, "baltic", "s2_visible_3035.tif")
SECCHI = os.path.join(RAW, "helcom", "secchi_mean", "secchi_depth_mean_resample_250m.tif")
GBIF = os.path.join(RAW, "gbif", "zostera.json")
SUBST_KEYS = ("sand", "soft", "coarse", "hard")
ZOS_DMAX, PHOTIC_K = 8.0, 2.5
MIN_CELL_PX = 500          # komórka HOLAS wchodzi do porównania, gdy ma >= 5 ha strefy analizy
GBIF_YEAR_MIN, GBIF_UNC_MAX = 2010, 100


def onto_site(path, s, resampling, dtype=np.float32, nodata_out=np.nan):
    """Raster HELCOM przeniesiony na siatkę 10 m ramki (tylko okno wokół ramki, żeby nie czytać całego Bałtyku)."""
    n = s["size_m"] // s["res_m"]
    out = np.full((n, n), nodata_out, dtype)
    with rasterio.open(path) as src:
        b = s["bbox_wgs84"]
        tb = Transformer.from_crs(4326, src.crs, always_xy=True).transform_bounds(b[0] - 0.05, b[1] - 0.05, b[2] + 0.05, b[3] + 0.05)
        win = from_bounds(*tb, transform=src.transform).round_offsets().round_lengths()
        a = src.read(1, window=win, boundless=True, fill_value=src.nodata if src.nodata is not None else 0)
        if dtype == np.float32:
            a = a.astype(np.float32)
            if src.nodata is not None:
                a[a == src.nodata] = np.nan
        reproject(a, out, src_transform=src.window_transform(win), src_crs=src.crs, dst_transform=site_transform(s),
                  dst_crs=f"EPSG:{s['epsg']}", resampling=resampling,
                  src_nodata=np.nan if dtype == np.float32 else src.nodata, dst_nodata=nodata_out)
    return out


def holas_cells(s):
    """Numer komórki HOLAS (1 km) i jej stan (1 = Zostera, 0 = brak, 255 = brak danych) dla każdego piksela ramki."""
    n = s["size_m"] // s["res_m"]
    with rasterio.open(HOLAS) as src:
        b = s["bbox_wgs84"]
        tb = Transformer.from_crs(4326, src.crs, always_xy=True).transform_bounds(b[0] - 0.05, b[1] - 0.05, b[2] + 0.05, b[3] + 0.05)
        win = from_bounds(*tb, transform=src.transform).round_offsets().round_lengths()
        a = src.read(1, window=win, boundless=True, fill_value=src.nodata)
        ids = np.arange(a.size, dtype=np.int32).reshape(a.shape)
        cid = np.full((n, n), -1, np.int32)
        val = np.full((n, n), 255, np.uint8)
        kw = dict(src_transform=src.window_transform(win), src_crs=src.crs, dst_transform=site_transform(s),
                  dst_crs=f"EPSG:{s['epsg']}", resampling=Resampling.nearest)
        reproject(ids, cid, src_nodata=-1, dst_nodata=-1, **kw)
        a = np.where(a == src.nodata, 255, a).astype(np.uint8)
        reproject(a, val, src_nodata=255, dst_nodata=255, **kw)
    return cid, val


def auc(pos, neg):
    if len(pos) < 3 or len(neg) < 3:
        return None
    u = stats.mannwhitneyu(pos, neg, alternative="two-sided").statistic
    return round(float(u / (len(pos) * len(neg))), 3)


def cell_compare(share_px, mask, cid, val):
    """Porównanie z HOLAS na poziomie komórek 1 km: średni udział w komórkach z Zosterą i bez, AUC."""
    ok = mask & (cid >= 0) & (val != 255)
    ids = cid[ok]
    uniq, inv, cnt = np.unique(ids, return_inverse=True, return_counts=True)
    sums = np.bincount(inv, weights=share_px[ok])
    state = np.zeros(len(uniq), np.uint8)
    state[inv] = val[ok]
    keep = cnt >= MIN_CELL_PX
    share = sums[keep] / cnt[keep]
    st = state[keep]
    pos, neg = share[st == 1], share[st == 0]
    return dict(cells_with=int(len(pos)), cells_without=int(len(neg)),
                mean_with=round(100 * float(pos.mean()), 1) if len(pos) else None,
                mean_without=round(100 * float(neg.mean()), 1) if len(neg) else None,
                auc=auc(pos, neg))


def site_validation(s, gbif):
    sid = s["id"]
    w = os.path.join(WORK, sid)
    meta = json.load(open(os.path.join(PUB, "sites", sid, "site.json"), encoding="utf-8"))
    years = meta["trend"]["years"]
    y0 = 2017
    cls = np.load(os.path.join(w, "cls.npy"))
    zone, depth, water = np.load(os.path.join(w, "zone.npy")), np.load(os.path.join(w, "depth.npy")), np.load(os.path.join(w, "water.npy"))
    p90 = np.load(os.path.join(w, "p90.npy")).astype(np.float32)
    stack = np.stack([cls[y - y0] for y in years])
    valid = (stack >= 0).sum(0)
    veg = (stack == 1).sum(0)
    F = np.where(valid > 0, veg / np.maximum(valid, 1), np.nan).astype(np.float32)
    analysed = zone & (valid > 0)
    detected = analysed & (F >= 0.5)
    cid, hval = holas_cells(s)

    res = dict(years=years)
    # podakwen HELCOM środka ramki: SEA-001…005 (Kattegat, Bełty, Sund, Zatoka Kilońska, Zatoka Meklemburska) to
    # "zachód" (współczynniki z łąk duńskich), dalej na wschód "wschód" (współczynniki z łąk fińskich)
    lon = sum(c[0] for c in s["corners_wgs84"]) / 4; lat = sum(c[1] for c in s["corners_wgs84"]) / 4
    sb = gpd.read_file(os.path.join(PUB, "baltic", "subbasins.geojson"))
    hit = sb[sb.contains(Point(lon, lat))]
    if hit.empty:
        hit = sb.iloc[[sb.distance(Point(lon, lat)).idxmin()]]
    code = hit.iloc[0]["HELCOM_ID"]
    res["subbasin"] = code
    res["region"] = "west" if int(code[-3:]) <= 5 else "east"
    pot = onto_site(POT, s, Resampling.nearest, np.uint8, 255)
    res["potential_ha"] = dict(zostera=round(float((pot == 1).sum()) * 0.01, 1), rooted=round(float((pot == 2).sum()) * 0.01, 1))
    res["holas_ha"] = round(float(((hval == 1) & water).sum()) * 0.01, 1)
    res["holas"] = cell_compare(np.nan_to_num(F), analysed, cid, hval)

    dark = water & ~zone & (depth < -0.5) & (depth > -6) & np.isfinite(p90) & (p90 < 0.2)
    res["dark_ha"] = round(float(dark.sum()) * 0.01, 1)
    res["zone_ha"] = round(float(analysed.sum()) * 0.01, 1)
    res["detected_ha"] = round(float(detected.sum()) * 0.01, 1)
    shallow = water & (depth < -0.5) & (depth > -6)
    res["holas_dark"] = cell_compare(dark.astype(np.float32), shallow, cid, hval)

    # GBIF
    t = Transformer.from_crs(4326, s["epsg"], always_xy=True)
    n = s["size_m"] // s["res_m"]
    # trafienie: piksel z roślinnością (F >= 0,5) w promieniu 10 m od punktu; szansa = udział takich miejsc w strefie
    near = ndimage.maximum_filter(detected.astype(np.uint8), size=3) > 0
    near_dark = ndimage.maximum_filter(dark.astype(np.uint8), size=3) > 0
    g = dict(points=0, in_zone=0, hits=0, in_shallow=0, dark_hits=0, in_deep=0, other=0)
    for p in gbif:
        if (p.get("year") or 0) < GBIF_YEAR_MIN or (p.get("unc") or 0) > GBIF_UNC_MAX:
            continue
        x, y = t.transform(p["lon"], p["lat"])
        c, r = int((x - s["x0"]) / s["res_m"]), int((s["y0"] + s["size_m"] - y) / s["res_m"])
        if not (0 <= r < n and 0 <= c < n):
            continue
        g["points"] += 1
        if analysed[r, c]:
            g["in_zone"] += 1
            g["hits"] += int(near[r, c])
        elif shallow[r, c]:
            g["in_shallow"] += 1
            g["dark_hits"] += int(near_dark[r, c])
        elif water[r, c] and depth[r, c] <= -6:
            g["in_deep"] += 1
        else:
            g["other"] += 1
    g["hit_rate"] = round(100 * g["hits"] / g["in_zone"], 1) if g["in_zone"] else None
    g["chance_rate"] = round(100 * float(near[analysed].mean()), 1) if analysed.any() else None
    sh_out = shallow & ~analysed
    g["dark_rate"] = round(100 * g["dark_hits"] / g["in_shallow"], 1) if g["in_shallow"] else None
    g["dark_chance"] = round(100 * float(near_dark[sh_out].mean()), 1) if sh_out.any() else None
    res["gbif"] = g

    # Głębokość i podłoże pod roślinnością
    sec = onto_site(SECCHI, s, Resampling.bilinear)
    photic = PHOTIC_K * np.nanmedian(sec[analysed]) if np.isfinite(sec[analysed]).any() else None
    dv = -depth[detected]
    res["depth"] = dict(p95=round(float(np.percentile(dv, 95)), 1) if dv.size else None,
                        over_8m_pct=round(100 * float((dv > ZOS_DMAX).mean()), 1) if dv.size else None,
                        photic_m=round(float(photic), 1) if photic else None,
                        over_photic_pct=round(100 * float((dv > photic).mean()), 1) if dv.size and photic else None)
    sub = onto_site(SUBST, s, Resampling.nearest, np.uint8, 255)
    sv = sub[detected]
    sv = sv[sv != 255]
    res["substrate"] = {k: round(100 * float((sv == i).mean()), 1) if sv.size else None for i, k in enumerate(SUBST_KEYS)}

    pct = [meta["years"][str(y)]["sav_pct"] for y in years]
    res["consistency"] = dict(min_pct=min(pct), max_pct=max(pct),
                              cv=round(float(np.std(pct) / np.mean(pct)), 2) if np.mean(pct) > 0 else None)

    # Ocena: zgodność z HOLAS (AUC) i z punktami GBIF (>= 10 w strefie), rozrzut między latami, kontrast
    a = res["holas"]["auc"]
    lift = (g["hit_rate"] / g["chance_rate"]) if g["hit_rate"] is not None and g["chance_rate"] and g["in_zone"] >= 10 else None
    res["gbif"]["lift"] = round(lift, 2) if lift is not None else None
    if a is None and lift is None:
        res["verdict"] = "unverified"
    else:
        score = 0
        if a is not None:
            score += 2 if a >= 0.7 else (1 if a >= 0.6 else -1)
        if lift is not None:
            score += 1 if lift >= 1.3 else (0 if lift >= 1.0 else -1)
        score -= 1 if res["consistency"]["cv"] and res["consistency"]["cv"] > 0.6 else 0
        score -= 1 if meta.get("reliability") == "low_contrast" else 0
        res["verdict"] = "good" if score >= 2 else ("partial" if score >= 0 else "weak")
    print(sid, json.dumps(res, ensure_ascii=False), flush=True)
    return res


def baltic_validation(gbif):
    """Punkty GBIF wobec mapy potencjału (klasy 1–3) i warstwy S2, z udziałem tych klas w powierzchni morza."""
    with rasterio.open(POT) as src:
        P = src.read(1); tr = src.transform; crs = src.crs
    with rasterio.open(S2V) as src:
        V = src.read(1)
    water = P != 255
    area = dict(zostera=float((P == 1).sum()), rooted=float((P == 2).sum()), hard=float((P == 3).sum()), water=float(water.sum()))
    photic = (P >= 1) & (P <= 3)
    vis = (V > 0) & (V < 255)
    t = Transformer.from_crs(4326, crs, always_xy=True)
    c = dict(points=0, zostera=0, rooted=0, hard=0, deep=0, land=0, visible=0, photic=0, visible_of_photic=0)
    near_water = ndimage.binary_dilation(water, iterations=2)
    for p in gbif:
        if (p.get("year") or 0) < GBIF_YEAR_MIN or (p.get("unc") or 0) > 1000:
            continue
        x, y = t.transform(p["lon"], p["lat"])
        col, row = int((x - tr.c) / tr.a), int((y - tr.f) / tr.e)
        if not (0 <= row < P.shape[0] and 0 <= col < P.shape[1]):
            continue
        if not water[row, col]:
            if not near_water[row, col]:
                continue          # punkt poza obszarem HELCOM (np. inne morze w prostokącie)
            c["land"] += 1; c["points"] += 1
            continue
        c["points"] += 1
        k = int(P[row, col])
        c[{1: "zostera", 2: "rooted", 3: "hard"}.get(k, "deep")] += 1
        if 1 <= k <= 3:
            c["photic"] += 1
            if vis[row, col]:
                c["visible_of_photic"] += 1
        c["visible"] += int(vis[row, col])
    out = dict(gbif=c, area_pct={k: round(100 * v / area["water"], 2) for k, v in area.items() if k != "water"},
               visible_in_photic_area_pct=round(100 * float((vis & photic).sum()) / max(float(photic.sum()), 1), 1))
    pts_water = c["points"] - c["land"]
    out["gbif_pct"] = {k: round(100 * c[k] / pts_water, 1) if pts_water else None for k in ("zostera", "rooted", "hard", "deep")}
    out["gbif_pct"]["photic"] = round(100 * c["photic"] / pts_water, 1) if pts_water else None
    out["gbif_pct"]["visible_of_photic"] = round(100 * c["visible_of_photic"] / c["photic"], 1) if c["photic"] else None
    out["photic_area_pct"] = round(100 * float(photic.sum()) / area["water"], 1)
    print("baltic", json.dumps(out), flush=True)
    return out


EDNA = re.compile(r"metabarcod|eDNA|environmental DNA", re.I)


def main():
    gbif = json.load(open(GBIF, encoding="utf-8")) if os.path.exists(GBIF) else []
    ds = json.load(open(os.path.join(RAW, "gbif", "datasets.json"), encoding="utf-8")) if gbif else {}
    # DNA w próbkach wody (metabarkoding) nie wskazuje miejsca, gdzie rośnie łąka: te zbiory pomijamy
    edna = {k for k, v in ds.items() if EDNA.search(v.get("title") or "")}
    gbif = [r for r in gbif if r["dataset"] not in edna]
    ds = {k: v for k, v in ds.items() if k not in edna}
    print("eDNA datasets left out:", sorted(edna), flush=True)
    out = dict(gbif_filter=dict(year_min=GBIF_YEAR_MIN, unc_max_m=GBIF_UNC_MAX, licences=["CC0 1.0", "CC BY 4.0"], no_edna=True),
               sites={s["id"]: site_validation(s, gbif) for s in SITES},
               baltic=baltic_validation(gbif),
               gbif_datasets=[dict(key=k, **v) for k, v in sorted(ds.items(), key=lambda kv: -kv[1]["n"])])
    json.dump(out, open(os.path.join(PUB, "validation.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
