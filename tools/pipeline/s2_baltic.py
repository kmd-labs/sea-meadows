"""Sentinel-2 seabed signal ("seabed visible from orbit") over the whole HELCOM area.

An observation-based companion to the HELCOM HUB photic zone of baltic_model.py.
* Every August–September acquisition per MGRS tile 2022–2026 from Earth Search (cloud cover below 50%; one per tile
  and day), read at 160 m from the COG overviews (green B03, red B04, red-edge B05, SCL).
* Per scene: G_deep, R_deep = median green and red of cloud-free sea deeper than 25 m in the tile (15 m when there
  is too little), the signal of optically deep water. A pixel carries a seabed signal when its green reflectance is
  more than 30% above G_deep and the green rise is more than twice the red rise (water absorbs red, so light
  reflected by the seabed through a few metres of water is green; turbidity and haze raise both bands; the red
  condition is waived above 2 m depth), on seabed no deeper than 30 m. Surface blooms and scum (red-edge above red) and clouds with a
  320 m margin are masked. Tiles without deep water have no reference and give no data that year.
* Acquisitions are counted on the HELCOM 250 m grid (EPSG:3035), the tiles of one day merged first: "visible" = a
  seabed signal in at least 25% of the acquisitions in which the pixel was clear (at least 4 of them). One class only.
Limits: turbid water and blooms below the surface can mimic a seabed signal; dark seabed (dense vegetation, mud)
can hide it. Output: src/assets/data/baltic/s2_visible.pmtiles and an "s2" section in baltic/stats.json.
Usage: py tools/pipeline/s2_baltic.py   (per-year counts are cached in data/work/baltic/s2as_<year>.npz)
"""
import json
import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import rasterio
from PIL import Image
from pystac_client import Client
from rasterio import features
from rasterio.enums import Resampling
from rasterio.warp import reproject, transform_bounds
from rasterio.windows import from_bounds
from scipy import ndimage

import geopandas as gpd

from common import BAD_SCL, COLL, PUB, RAW, STAC, WORK
from tiles import write_pmtiles

YEARS = [2022, 2023, 2024, 2025, 2026]
BBOX = [9.0, 53.0, 31.0, 66.0]
PX = 686                       # 10980 px x 10 m -> 686 px x 160 m
MAX_DEPTH = 30.0
SIGNAL = 0.3                   # green above optically deep water by > 30%
SPECTRAL = 2.0                 # ... and rising more than 2x as much as red (water absorbs red; turbidity raises both)
SHALLOW_M = 2.0                # above 2 m the red rise is allowed (little water left to absorb red)
BLOOM = 0.001                  # red-edge minus red (reflectance) above which surface blooms/scum are masked
MIN_DEEP_PX = 200
THREADS = 10
MAX_CLOUD = 50                 # % of the tile; cloudier acquisitions add little clear sea
SHARE = 0.25                   # "visible": signal in at least a quarter of the clear acquisitions ...
MIN_CLEAR = 4                  # ... of at least four
COLORS = {1: (240, 180, 0, 235)}

H = os.path.join(RAW, "helcom")
CAT = json.load(open(os.path.join(H, "catalog.json"), encoding="utf-8"))
P = lambda k: os.path.join(H, k, CAT[k]["data_files"][0])
OUT = os.path.join(PUB, "baltic")
W = os.path.join(WORK, "baltic")


def pick_scenes(year, shallow, T, crs):
    """Every August–September acquisition (one per MGRS tile and day) of tiles that touch seabed <= 30 m, by date."""
    items = list(Client.open(STAC).search(collections=[COLL], bbox=BBOX, datetime=f"{year}-08-01/{year}-09-30",
                                          query={"eo:cloud_cover": {"lt": MAX_CLOUD}}, max_items=20000).items())
    best = {}
    for it in items:
        tile = it.properties.get("grid:code") or it.properties.get("s2:mgrs_tile")
        key = (tile, it.properties["datetime"][:10])
        score = it.properties.get("eo:cloud_cover", 100) + 0.5 * it.properties.get("s2:nodata_pixel_percentage", 0)
        if key not in best or score < best[key][0]:
            best[key] = (score, it)
    touches = {}
    chosen = []
    for (tile, day), (score, it) in best.items():
        if tile not in touches:
            b = transform_bounds("EPSG:4326", crs, *it.bbox)
            win = from_bounds(*b, transform=T).round_offsets().round_lengths()
            r0, c0 = max(int(win.row_off), 0), max(int(win.col_off), 0)
            sub = shallow[r0:max(int(win.row_off + win.height), 0), c0:max(int(win.col_off + win.width), 0)]
            touches[tile] = bool(sub.size and sub.any())
        if touches[tile]:
            chosen.append(it)
    return sorted(chosen, key=lambda it: it.properties["datetime"])


def grid_window(tt, tcrs, T, crs, shp, pad=4):
    """Rows/cols of the 250 m HELCOM grid covering a tile grid (plus a margin) and the window's transform."""
    b = transform_bounds(tcrs, crs, tt.c, tt.f + tt.e * PX, tt.c + tt.a * PX, tt.f, densify_pts=8)
    win = from_bounds(*b, transform=T).round_offsets().round_lengths()
    r0, c0 = max(int(win.row_off) - pad, 0), max(int(win.col_off) - pad, 0)
    r1, c1 = min(int(win.row_off + win.height) + pad, shp[0]), min(int(win.col_off + win.width) + pad, shp[1])
    return r0, r1, c0, c1, T * T.translation(c0, r0)


def scene_flag(it, depth, T, crs):
    """uint8 on the tile's 160 m grid: 0 no data, 1 no seabed signal, 2 seabed signal; plus the tile grid."""
    a = it.assets
    with rasterio.open(a["green"].href) as src:
        g = src.read(1, out_shape=(PX, PX), resampling=Resampling.average).astype(np.float32) * 1e-4
        tt = src.transform * src.transform.scale(src.width / PX, src.height / PX)
        tcrs = src.crs
    with rasterio.open(a["red"].href) as src:
        r = src.read(1, out_shape=(PX, PX), resampling=Resampling.average).astype(np.float32) * 1e-4
    with rasterio.open(a["rededge1"].href) as src:
        re = src.read(1, out_shape=(PX, PX), resampling=Resampling.average).astype(np.float32) * 1e-4
    with rasterio.open(a["scl"].href) as src:
        scl = src.read(1, out_shape=(PX, PX), resampling=Resampling.nearest)
    d = np.full((PX, PX), np.nan, np.float32)
    r0, r1, c0, c1, wt = grid_window(tt, tcrs, T, crs, depth.shape)
    if r1 <= r0 or c1 <= c0:
        return None, tt, tcrs, None
    reproject(np.ascontiguousarray(depth[r0:r1, c0:c1]), d, src_transform=wt, src_crs=crs, dst_transform=tt, dst_crs=tcrs,
              src_nodata=np.nan, dst_nodata=np.nan, resampling=Resampling.bilinear)
    cloud = np.isin(scl, [3, 8, 9, 10])
    bad = np.isin(scl, BAD_SCL) | ndimage.binary_dilation(cloud, iterations=2) | (scl == 4) | (g <= 0)
    sea = np.isfinite(d) & (d > 0)
    ok = sea & ~bad
    deep = ok & (d > 25)
    if deep.sum() < MIN_DEEP_PX:
        deep = ok & (d > 15)
    if deep.sum() < MIN_DEEP_PX:
        return None, tt, tcrs, None
    g_deep, r_deep = float(np.median(g[deep])), float(np.median(r[deep]))
    bloom = (re - r) > BLOOM
    valid = ok & ~bloom & (d <= MAX_DEPTH)
    dg, dr = g - g_deep, r - r_deep
    signal = (dg > SIGNAL * g_deep) & ((dg > SPECTRAL * dr) | (d < SHALLOW_M))
    flag = np.zeros((PX, PX), np.uint8)
    flag[valid] = 1
    flag[valid & signal] = 2
    return flag, tt, tcrs, g_deep


def year_counts(year, depth, shallow, T, crs, shp):
    """Per pixel: clear acquisitions and acquisitions with a seabed signal in August–September of one year."""
    cache = os.path.join(W, f"s2as_{year}.npz")
    meta_path = os.path.join(W, f"s2as_{year}.json")
    if os.path.exists(cache) and os.path.exists(meta_path):
        z = np.load(cache)
        return z["n_valid"], z["n_sig"], json.load(open(meta_path, encoding="utf-8"))
    scenes = pick_scenes(year, shallow, T, crs)
    print(year, "akwizycji (kafel x dzień)", len(scenes), time.strftime("%H:%M:%S"), flush=True)
    n_valid = np.zeros(shp, np.uint8)
    n_sig = np.zeros(shp, np.uint8)
    day_acc = np.zeros(shp, np.uint8)   # the tiles of one day, merged (tiles overlap by ~10 km)
    touched = []
    meta = []

    def flush():
        for r0, r1, c0, c1 in touched:
            v = day_acc[r0:r1, c0:c1]
            # a window may overlap another of the same day: count each pixel once, then clear it
            n_valid[r0:r1, c0:c1] += (v > 0) & (v < 3)
            n_sig[r0:r1, c0:c1] += v == 2
            v[v > 0] = 3
        for r0, r1, c0, c1 in touched:
            day_acc[r0:r1, c0:c1] = 0
        touched.clear()

    def work(it):
        for attempt in range(3):
            try:
                return it, scene_flag(it, depth, T, crs)
            except Exception as e:
                print("ponawiam", it.id, e, flush=True); time.sleep(5 * (attempt + 1))
        return it, (None, None, None, None)

    day = None
    with ThreadPoolExecutor(THREADS) as ex:
        for k, (it, (flag, tt, tcrs, g_deep)) in enumerate(ex.map(work, scenes)):
            d = it.properties["datetime"][:10]
            if d != day:
                flush()
                day = d
            meta.append(dict(id=it.id, date=d, cloud=round(it.properties.get("eo:cloud_cover", -1), 1),
                             g_deep=None if g_deep is None else round(g_deep, 4)))
            if flag is not None:
                r0, r1, c0, c1, wt = grid_window(tt, tcrs, T, crs, shp)
                dst = np.zeros((r1 - r0, c1 - c0), np.uint8)
                reproject(flag, dst, src_transform=tt, src_crs=tcrs, dst_transform=wt, dst_crs=crs, src_nodata=0,
                          dst_nodata=0, resampling=Resampling.nearest)
                np.maximum(day_acc[r0:r1, c0:c1], dst, out=day_acc[r0:r1, c0:c1])
                touched.append((r0, r1, c0, c1))
            if k % 50 == 0:
                print(year, k, "/", len(scenes), time.strftime("%H:%M:%S"), flush=True)
        flush()
    np.savez_compressed(cache, n_valid=n_valid, n_sig=n_sig)
    json.dump(meta, open(meta_path, "w", encoding="utf-8"))
    return n_valid, n_sig, meta


def main():
    os.makedirs(W, exist_ok=True)
    with rasterio.open(P("depth")) as ds:
        depth = ds.read(1).astype(np.float32); T, crs, shp, prof = ds.transform, ds.crs, ds.shape, ds.profile
    sb = gpd.read_file(P("subbasins_l2")).to_crs(crs)
    sb["sid"] = sb["HELCOM_ID"].str[-3:].astype(int)
    SUB = features.rasterize(((g, i) for g, i in zip(sb.geometry, sb["sid"])), out_shape=shp, transform=T, fill=0, dtype="uint8")
    depth[SUB == 0] = np.nan
    shallow = np.isfinite(depth) & (depth > 0) & (depth <= MAX_DEPTH)

    n_valid = np.zeros(shp, np.uint16); n_sig = np.zeros(shp, np.uint16)
    years_meta = {}
    for y in YEARS:
        v, sg, meta = year_counts(y, depth, shallow, T, crs, shp)
        n_valid += v; n_sig += sg
        years_meta[y] = dict(acquisitions=len(meta), days=len({m["date"] for m in meta}),
                             no_reference=sum(m["g_deep"] is None for m in meta))
        print(y, years_meta[y], flush=True)

    share = np.where(n_valid > 0, n_sig / np.maximum(n_valid, 1), 0)
    CLS = np.full(shp, 255, np.uint8)
    CLS[shallow & (n_valid > 0)] = 0
    CLS[shallow & (n_valid >= MIN_CLEAR) & (share >= SHARE)] = 1
    print("mediana czystych akwizycji na piksel płytkiego dna:", float(np.median(n_valid[shallow & (n_valid > 0)])), flush=True)
    prof.update(dtype="uint8", nodata=255, compress="deflate", count=1)
    tif = os.path.join(W, "s2_visible_3035.tif")
    with rasterio.open(tif, "w", **prof) as d:
        d.write(CLS, 1)

    lut = np.zeros((256, 4), np.uint8)
    for k, col in COLORS.items():
        lut[k] = col

    def render(a, z):
        v = np.nan_to_num(a, nan=255).astype(np.uint8)
        if not np.isin(v, list(COLORS)).any():
            return None
        return Image.fromarray(lut[v], "RGBA")
    n = write_pmtiles(os.path.join(OUT, "s2_visible.pmtiles"), tif, tuple(BBOX), range(4, 12), render, "png",
                      resampling=Resampling.nearest, nodata=255,
                      metadata={"name": "Sea Meadows — seabed visible in Sentinel-2 (August–September 2022–2026)",
                                "attribution": "Contains modified Copernicus Sentinel data 2022–2026"})

    # cross-check with the HELCOM HUB photic zone of baltic_model.py
    with rasterio.open(os.path.join(W, "potential_3035.tif")) as ds:
        POT = ds.read(1)
    photic = np.isin(POT, [1, 2, 3])
    vis = CLS == 1
    cell = 0.0625
    stats_path = os.path.join(OUT, "stats.json")
    stats = json.load(open(stats_path, encoding="utf-8"))
    for s in stats["subbasins"]:
        m = SUB == s["sid"]
        s["s2_visible_km2"] = round(float((vis & m).sum() * cell), 1)
        s["s2_visible_in_photic_km2"] = round(float((vis & m & photic).sum() * cell), 1)
        s["s2_observed_km2"] = round(float((shallow & (n_valid > 0) & m).sum() * cell), 1)
    stats["s2"] = dict(years=YEARS, months="08-09", share=SHARE, min_clear=MIN_CLEAR, max_cloud=MAX_CLOUD,
                       median_clear=float(np.median(n_valid[shallow & (n_valid > 0)])),
                       signal=SIGNAL, spectral=SPECTRAL, max_depth_m=MAX_DEPTH, bloom_threshold=BLOOM, per_year=years_meta,
                       visible_km2=round(float(vis.sum() * cell), 1),
                       visible_in_photic_km2=round(float((vis & photic).sum() * cell), 1),
                       photic_km2=round(float(photic.sum() * cell), 1),
                       photic_with_signal_km2=round(float((photic & vis).sum() * cell), 1), tiles=n)
    json.dump(stats, open(stats_path, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print("s2", {k: v for k, v in stats["s2"].items() if k != "per_year"}, file=sys.stderr)


if __name__ == "__main__":
    main()
