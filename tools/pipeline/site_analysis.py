"""Coroczna analiza roślinności dennej w ramce 20x20 km — metoda z hand-offu, odniesienia wybierane automatycznie.

Wskaźnik jak w hand-offie (analysis.py):
  Rn  = (G - G_głęboka) / (G_piasek - G_głęboka)   normalizacja sceny: jasny piasek = 1, głęboka woda = 0
  p90 = 90. percentyl Rn piksela ze scen dobrej jakości 2017–2026 ("jasny stan dna")
  M   = Rn_rok / p90                               M < 0,6 => dno o >= 40% ciemniejsze niż jego jasny stan => roślinność
Różnice wobec hand-offu:
  * sceny o nietypowej jasności całego dna (|z| > 2 wg MAD mediany Rn) wypadają z p90 i z trendu,
  * trend i okresy liczone tylko z lat wiarygodnych (bez scen mętnych i nietypowych),
  * jedna scena na rok (sierpień; zob. s2_fetch.py) zamiast mediany kilku scen,
  * odniesienia nie są zaszyte na sztywno (Ryf Mew / dołek przy Kuźnicy), tylko wybierane z batymetrii EMODnet:
      głęboka woda = najgłębsze dno w ramce (< 15 m, w razie braku płycej) >= 500 m od lądu,
      jasny piasek = 5% najjaśniejszych (mediana z lat) pikseli płycizny 0–3 m >= 300 m od lądu,
  * strefa analizy = woda morska w ramce (bez jezior), > 30 m od lądu, dno 0–10 m (EMODnet), p90 >= 0,2.

Użycie: py tools/pipeline/site_analysis.py <site>
Wynik:  src/assets/data/sites/<site>/site.json + obrazy; data/work/<site>/*.npy (do porównań)
"""
import glob
import json
import os
import sys

import numpy as np
np.seterr(divide="ignore", invalid="ignore")
import warnings
warnings.simplefilter("ignore", RuntimeWarning)
from PIL import Image
from scipy import ndimage, stats

from common import BAD_SCL, PUB, RAW, SITE, WORK, YEARS, site_depth
from land_mask import main as mask_land
from site_years import make as years_layer

THR, THR_LO, THR_HI = 0.6, 0.5, 0.7
P90_MIN = 0.2
CONTRAST_MAX = 20
CONTRAST_REL_MIN = 0.8      # scena "mętna", gdy kontrast < 0,8 x mediana kontrastu lokalizacji (hand-off: 4,5 przy medianie ~5,6)
CLOUD_BUF_PX = 100
ATYPICAL_Z = 2.0             # scena "nietypowa": mediana Rn dna odstaje od pozostałych lat o > 2 odporne odchylenia (MAD)
SITE_CONTRAST_MIN = 3.0      # mediana kontrastu < 3 => lokalizacja o niskim kontraście dna, wyniki tylko orientacyjne
EARLY, LATE = [2018, 2019, 2020], [2024, 2025, 2026]
PIX_HA = 0.01
ZONE_MAX_DEPTH = 10          # m; HELCOM HUB AA.J1B7 (Zostera) występuje do ok. 8 m
DEPTH_BINS = [(0, 2), (2, 4), (4, 6), (6, 8), (8, 10)]

# na mapach zmian i porownaniu okresow: przybylo = zielony, porosniete w obu = niebieski (decyzja z 2026-12-07)
COL = {"sav": (0, 184, 148), "gain": (0, 184, 148), "stable": (37, 125, 224), "loss": (244, 114, 48), "bare": (222, 205, 170), "nodata": (160, 160, 160)}


def nanq(stack, q, axis=0):
    """Szybki kwantyl z pominięciem NaN wzdłuż osi 0 (np.nanpercentile liczy piksel po pikselu)."""
    a = np.sort(np.asarray(stack, np.float32), axis=axis)          # NaN ląduje na końcu
    n = np.isfinite(a).sum(axis=axis)
    pos = np.clip((n - 1) * q, 0, None)
    lo = np.floor(pos).astype(np.int64); hi = np.minimum(lo + 1, np.maximum(n - 1, 0))
    vlo = np.take_along_axis(a, lo[None], axis=0)[0]; vhi = np.take_along_axis(a, hi[None], axis=0)[0]
    out = vlo + (vhi - vlo) * (pos - lo)
    out[n == 0] = np.nan
    return out.astype(np.float32)


def refl(z, b):
    a = z[b].astype(np.float32) * 1e-4
    a[z[b] == 0] = np.nan
    return a


def main():
    s = SITE[sys.argv[1]]; sid = s["id"]
    work = os.path.join(WORK, sid); out = os.path.join(PUB, "sites", sid)
    os.makedirs(work, exist_ok=True); os.makedirs(out, exist_ok=True)
    for f in glob.glob(os.path.join(out, "*")):
        os.remove(f)
    depth = site_depth(s)
    log = json.load(open(os.path.join(RAW, "s2", sid, "scenes.json")))
    scenes = {}
    for y in YEARS:
        e = log.get(str(y), {})
        if e.get("chosen"):
            rec = next(r for r in e["candidates"] if r["date"] == e["chosen"])
            scenes[y] = dict(date=e["chosen"], f=os.path.join(RAW, "s2", sid, str(y), e["chosen"] + ".npz"),
                             reason=e["reason"], n_candidates=len(e["candidates"]), id=rec["id"],
                             baseline=rec.get("baseline"), tile_cloud=rec.get("tile_cloud"))
    ys = sorted(scenes)
    load = lambda y: np.load(scenes[y]["f"])

    # --- maski stałe ---
    cl = np.zeros(depth.shape, np.float32); nd = []
    for y in ys:
        z = load(y); scl = z["scl"]
        cl += np.isin(scl, [8, 9])
        g, n = refl(z, "green"), refl(z, "nir")
        x = (g - n) / (g + n); x[np.isin(scl, BAD_SCL)] = np.nan; nd.append(x.astype(np.float16))
    FALSECLOUD = (cl / len(ys)) >= 0.3
    WATER = nanq(nd, 0.5) > 0.15
    del nd
    lab, nlab = ndimage.label(WATER)
    deep_lab = np.unique(lab[WATER & (depth < -5)])
    SEA = np.isin(lab, deep_lab[deep_lab > 0])                      # woda połączona z morzem (bez jezior)
    NEAR = ndimage.binary_dilation(~WATER, iterations=3)            # 30 m od lądu
    DIST = ndimage.distance_transform_edt(WATER)                    # odległość od lądu, piksele 10 m

    def valid_mask(z):
        ok = np.isin(z["scl"], BAD_SCL, invert=True) & (z["green"] > 0)
        cloud = np.isin(z["scl"], [8, 9]) & ~FALSECLOUD
        if cloud.any():
            lab_, n_ = ndimage.label(cloud)
            sizes = ndimage.sum(cloud, lab_, range(1, n_ + 1))
            cloud = np.isin(lab_, np.nonzero(sizes >= 100)[0] + 1)
        if cloud.any():
            ok &= ndimage.distance_transform_edt(~cloud) > CLOUD_BUF_PX
        return ok

    # --- zbiory odniesienia ---
    for dthr in (-15, -12, -10, -8, -6):
        DEEP = SEA & (depth < dthr) & (DIST > 50)
        if DEEP.sum() >= 5000:
            break
    cand = SEA & ~NEAR & (depth > -3) & (DIST > 30)
    med = nanq([np.where(np.isin(load(y)["scl"], BAD_SCL), np.nan, refl(load(y), "green"))[cand] for y in ys], 0.5)
    BRIGHT = np.zeros_like(cand); BRIGHT[cand] = med >= np.nanpercentile(med, 95)
    refs = dict(deep_depth_m=dthr, deep_px=int(DEEP.sum()), bright_px=int(BRIGHT.sum()),
                bright_depth_median_m=round(float(np.median(depth[BRIGHT])), 2))
    print(sid, "odniesienia", refs, flush=True)

    # --- znormalizowana jasność dna, rok po roku, trzy pasma ---
    SHALLOW = SEA & ~NEAR & (depth > -10)
    RN = {b: {} for b in ("green", "blue", "red")}
    for y in ys:
        z = load(y); ok = valid_mask(z)
        for b in RN:
            g = refl(z, b)
            sand, dw = np.nanpercentile(g[BRIGHT & ok], 95), np.nanmedian(g[DEEP & ok])
            R = (g - dw) / (sand - dw); R[~ok] = np.nan
            R = ndimage.median_filter(np.nan_to_num(R, nan=-9), size=3); R[R == -9] = np.nan
            RN[b][y] = R.astype(np.float16)
            if b == "green":
                scenes[y].update(contrast=round(float(sand / dw), 2), sand=round(float(sand), 4), deep=round(float(dw), 4),
                                 clear_shallow=round(float(ok[SHALLOW].mean()), 3))
    for y in ys:
        scenes[y]["rn_median"] = round(float(np.nanmedian(RN["green"][y][SHALLOW].astype(np.float32))), 3)
    # Scena, w której całe dno jest wyraźnie jaśniejsze/ciemniejsze względem odniesień niż w pozostałych latach, ma
    # zawodną normalizację (np. odniesienie "piasek" przygaszone przez stan wody); nie wchodzi do p90 ani do trendu.
    rn = np.array([scenes[y]["rn_median"] for y in ys])
    mad = 1.4826 * np.median(np.abs(rn - np.median(rn)))
    ATYP = {y for y, v in zip(ys, rn) if len(ys) >= 5 and mad > 0 and abs(v - np.median(rn)) / mad > ATYPICAL_Z}
    print(sid, "jasność dna (mediana Rn)", {y: scenes[y]["rn_median"] for y in ys}, "nietypowe", sorted(ATYP),
          "piasek/głęboka", {y: (scenes[y]["sand"], scenes[y]["deep"]) for y in ys}, flush=True)
    cmed = float(np.median([scenes[y]["contrast"] for y in ys]))
    CMIN = round(CONTRAST_REL_MIN * cmed, 2)
    GOOD = [y for y in ys if CMIN <= scenes[y]["contrast"] < CONTRAST_MAX and scenes[y]["clear_shallow"] >= 0.5 and y not in ATYP]
    print(sid, "kontrasty", {y: scenes[y]["contrast"] for y in ys}, "próg", CMIN, "dobre", GOOD, flush=True)

    # Uwaga: w hand-offie Rn był filtrowany medianowo dopiero po złożeniu roku, a p90 liczony z niefiltrowanych scen.
    # Przy jednej scenie na rok obie wersje różnią się minimalnie; filtrujemy raz, przed p90 — spójnie dla wszystkich lat.
    P90 = {b: nanq([RN[b][y] for y in GOOD], 0.9) for b in RN}
    ZONE = SEA & ~NEAR & (depth > -ZONE_MAX_DEPTH) & (P90["green"] >= P90_MIN)
    zone_ha = float(ZONE.sum() * PIX_HA)

    res, CLS = {}, {}
    for y in YEARS:
        if y not in scenes:
            res[y] = None; CLS[y] = np.full(depth.shape, -1, np.int8); continue
        M = RN["green"][y].astype(np.float32) / P90["green"]; M[~ZONE] = np.nan
        valid = np.isfinite(M)
        cls = np.full(M.shape, -1, np.int8); cls[valid] = 0; cls[valid & (M < THR)] = 1
        CLS[y] = cls
        cov = float(valid.sum()) / float(ZONE.sum())
        ha = lambda th: round(float(((M < th) & valid).sum() / max(valid.sum(), 1) * zone_ha), 1)
        sc = scenes[y]
        q = "good"
        if sc["contrast"] < CMIN:
            q = "turbid"
        elif y in ATYP:
            q = "atypical"
        elif cov < 0.8:
            q = "clouds"
        if not sc["date"][5:7] == "08":
            q = q if q != "good" else "off_window"
        dprof = []
        sav = (cls == 1)
        for a, b in DEPTH_BINS:
            m = valid & (-depth >= a) & (-depth < b)
            dprof.append(dict(bin=[a, b], zone_ha=round(float(m.sum() * PIX_HA), 1),
                              sav_pct=round(100 * float((sav & m).sum()) / max(int(m.sum()), 1), 1)))
        res[y] = dict(date=sc["date"], scene_id=sc["id"], reason=sc["reason"], quality=q, contrast=sc["contrast"],
                      clear_shallow=sc["clear_shallow"], coverage=round(100 * cov, 1), brightness=sc["rn_median"],
                      valid_ha=round(float(valid.sum() * PIX_HA), 1),
                      sav_ha=ha(THR), sav_lo=ha(THR_LO), sav_hi=ha(THR_HI),
                      sav_pct=round(100 * float((sav & valid).sum()) / max(int(valid.sum()), 1), 1),
                      depth_profile=dprof,
                      sav_depth_p95=round(float(np.percentile(-depth[sav & valid], 95)), 1) if (sav & valid).any() else None)

    # --- sprawdzenie odporności: pasma niebieskie i czerwone ---
    robust = {}
    for b in ("blue", "red"):
        robust[b] = {}
        for y in ys:
            M = RN[b][y].astype(np.float32) / P90[b]; v = ZONE & np.isfinite(M)
            robust[b][y] = round(100 * float(((M < THR) & v).sum()) / max(int(v.sum()), 1), 1)
    yy = [y for y in ys]
    rob_rho = {b: round(float(stats.spearmanr([res[y]["sav_pct"] for y in yy], [robust[b][y] for y in yy])[0]), 2) for b in robust}

    # --- zmiany rok do roku i okresy ---
    changes = {}
    for a, b in zip(YEARS[:-1], YEARS[1:]):
        if res[a] is None or res[b] is None:
            continue
        both = (CLS[a] >= 0) & (CLS[b] >= 0)
        g = both & (CLS[a] == 0) & (CLS[b] == 1); l = both & (CLS[a] == 1) & (CLS[b] == 0); st = both & (CLS[a] == 1) & (CLS[b] == 1)
        changes[f"{a}-{b}"] = dict(gain=round(g.sum() * PIX_HA, 1), loss=round(l.sum() * PIX_HA, 1),
                                   stable=round(st.sum() * PIX_HA, 1), net=round((g.sum() - l.sum()) * PIX_HA, 1),
                                   compared_ha=round(both.sum() * PIX_HA, 1))

    # lata wiarygodne: scena jest i nie jest mętna ani nietypowa (chmury i scena spoza sierpnia zostają)
    RELIABLE = [y for y in YEARS if res[y] and res[y]["quality"] not in ("turbid", "atypical")]

    def freq(yrs):
        st = np.array([CLS[y] for y in yrs if y in RELIABLE]).astype(np.float32); st[st < 0] = np.nan
        return np.nanmean(st, axis=0)
    F_E, F_L = freq(EARLY), freq(LATE)
    dF = F_L - F_E; zf = ZONE & np.isfinite(dF)
    periods = dict(early=EARLY, late=LATE,
                   stable=round(float((zf & (F_E >= 0.66) & (F_L >= 0.66) & (np.abs(dF) < 0.5)).sum() * PIX_HA), 1),
                   gain=round(float((zf & (dF >= 0.5)).sum() * PIX_HA), 1),
                   loss=round(float((zf & (dF <= -0.5)).sum() * PIX_HA), 1))

    # --- trend ---
    ty = RELIABLE
    pct = [res[y]["sav_pct"] for y in ty]
    rho, p = stats.spearmanr(ty, pct)
    ts = stats.theilslopes(pct, ty)
    em = [res[y]["sav_ha"] for y in EARLY if y in RELIABLE]; lm = [res[y]["sav_ha"] for y in LATE if y in RELIABLE]
    trend = dict(years=ty, spearman_rho=round(float(rho), 2), p=round(float(p), 3), theil_sen_pp_per_year=round(float(ts.slope), 2),
                 early_mean_ha=round(float(np.mean(em)), 1), late_mean_ha=round(float(np.mean(lm)), 1),
                 clarity_rho=round(float(stats.spearmanr(pct, [res[y]["contrast"] for y in ty])[0]), 2))

    # --- obrazy na mapę (przezroczyste poza strefą) ---
    def rgba(paint):
        img = np.zeros(depth.shape + (4,), np.uint8)
        for mask, c in paint:
            img[mask] = c + (255,)
        return img

    def save_png(img, name):
        Image.fromarray(img, "RGBA").quantize(colors=8, method=Image.Quantize.FASTOCTREE).save(os.path.join(out, name), optimize=True)
        return name

    assets = {"rgb": {}, "cls": {}, "chg": {}}
    for y in ys:
        z = load(y)
        rgb = np.dstack([refl(z, "red"), refl(z, "green"), refl(z, "blue")])
        rgb = (np.nan_to_num(np.clip(rgb / 0.085, 0, 1) ** 0.6) * 255).astype(np.uint8)
        im = Image.fromarray(rgb).resize((1600, 1600), Image.LANCZOS)
        im.save(os.path.join(out, f"rgb_{y}.webp"), quality=78, method=6); assets["rgb"][y] = f"rgb_{y}.webp"
        c = CLS[y]
        assets["cls"][y] = save_png(rgba([(c == 0, COL["bare"]), (c == 1, COL["sav"]), (ZONE & (c < 0), COL["nodata"])]), f"cls_{y}.png")
    for key in changes:
        a, b = map(int, key.split("-")); A_, B_ = CLS[a], CLS[b]; both = (A_ >= 0) & (B_ >= 0)
        assets["chg"][key] = save_png(rgba([(both & (A_ == 0) & (B_ == 0), COL["bare"]), (both & (A_ == 1) & (B_ == 1), COL["stable"]),
                                            (both & (A_ == 0) & (B_ == 1), COL["gain"]), (both & (A_ == 1) & (B_ == 0), COL["loss"]),
                                            (ZONE & ~both, COL["nodata"])]), f"chg_{a}_{b}.png")
    assets["periods"] = save_png(rgba([(zf, COL["bare"]), (zf & (F_E >= 0.66) & (F_L >= 0.66), COL["stable"]),
                                       (zf & (dF >= 0.5), COL["gain"]), (zf & (dF <= -0.5), COL["loss"])]), "periods.png")

    np.save(os.path.join(work, "cls.npy"), np.array([CLS[y] for y in YEARS]))
    np.save(os.path.join(work, "zone.npy"), ZONE)
    np.save(os.path.join(work, "water.npy"), WATER)
    np.save(os.path.join(work, "p90.npy"), P90["green"].astype(np.float16))

    out_json = dict(id=sid, name=s["name"], note=s["note"], country=s["country"], tile=s["tile"], epsg=s["epsg"],
                    corners=s["corners_wgs84"], bbox=s["bbox_wgs84"], size_km=s["size_m"] / 1000,
                    zone_ha=round(zone_ha, 1), threshold=dict(main=THR, lo=THR_LO, hi=THR_HI, p90_min=P90_MIN),
                    contrast_min=CMIN, contrast_median=round(cmed, 2),
                    reliability="low_contrast" if cmed < SITE_CONTRAST_MIN else "ok", good_years=GOOD, refs=refs, years={str(y): res[y] for y in YEARS},
                    changes=changes, periods=periods, trend=trend,
                    robust=dict(rho=rob_rho, **{b: {str(k): v for k, v in robust[b].items()} for b in robust}),
                    assets={"rgb": {str(k): v for k, v in assets["rgb"].items()}, "cls": {str(k): v for k, v in assets["cls"].items()},
                            "chg": assets["chg"], "periods": assets["periods"]})
    json.dump(out_json, open(os.path.join(out, "site.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    mask_land([sid])  # neutralny ląd na zbliżeniach: ląd w zdjęciach RGB przezroczysty
    years_layer(sid)  # warstwa "Lata z łąką" z cls.npy i zone.npy zapisanych wyżej
    for y in YEARS:
        r = res[y]
        print(y, "—" if r is None else f'{r["date"]} {r["quality"]:<10} kontrast {r["contrast"]:<5} pokrycie {r["coverage"]:>5}% '
              f'roślinność {r["sav_ha"]:>7} ha ({r["sav_lo"]}–{r["sav_hi"]}) {r["sav_pct"]}%  p95 głęb. {r["sav_depth_p95"]} m')
    print("strefa", round(zone_ha, 1), "ha | okresy", periods, "| trend", trend, "| odporność", rob_rho)


if __name__ == "__main__":
    main()
