"""Wspólny kafelkownik: raster (EPSG dowolny) -> kafle WebMercator 256 px -> jeden plik PMTiles."""
import io
import math

import numpy as np
import rasterio
from PIL import Image
from pmtiles.tile import Compression, TileType, zxy_to_tileid
from pmtiles.writer import Writer
from rasterio.enums import Resampling

R = 6378137.0
ORIGIN = math.pi * R


def tile_bounds(z, x, y):
    size = 2 * ORIGIN / 2 ** z
    return (-ORIGIN + x * size, ORIGIN - (y + 1) * size, -ORIGIN + (x + 1) * size, ORIGIN - y * size)


def lonlat_to_tile(lon, lat, z):
    n = 2 ** z
    x = int((lon + 180) / 360 * n)
    y = int((1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n)
    return x, y


def terrarium(elev):
    v = np.clip(elev + 32768.0, 0, 65535.996)
    r = np.floor(v / 256); g = np.floor(v - r * 256); b = np.floor((v - np.floor(v)) * 256)
    return np.dstack([r, g, b]).astype(np.uint8)


def _read_tile(src, b, fill, nodata, resampling):
    from rasterio.transform import from_bounds as tfb
    from rasterio.warp import reproject, transform_bounds
    from rasterio.windows import Window, from_bounds
    sb = transform_bounds("EPSG:3857", src.crs, *b, densify_pts=8)
    win = from_bounds(*sb, transform=src.transform).round_offsets().round_lengths()
    win = Window(win.col_off - 2, win.row_off - 2, win.width + 4, win.height + 4)
    if win.col_off + win.width < 0 or win.row_off + win.height < 0 or win.col_off > src.width or win.row_off > src.height:
        return None
    sub = src.read(1, window=win, boundless=True, fill_value=src.nodata if src.nodata is not None else fill)
    a = np.full((256, 256), fill, np.float32)
    reproject(sub, a, src_transform=src.window_transform(win), src_crs=src.crs,
              src_nodata=src.nodata if src.nodata is not None else nodata,
              dst_transform=tfb(*b, 256, 256), dst_crs="EPSG:3857", dst_nodata=fill, resampling=resampling)
    return a


def write_pmtiles(path, src_path, bbox, zooms, render, tile_type="png", resampling=Resampling.bilinear,
                  metadata=None, nodata=None, ovr_resampling=None, fallback=None):
    """render(array_256x256, z) -> PIL.Image albo None (kafel pominięty). Źródło dostaje podglądy (overviews),
    a każdy zoom czyta z poziomu podglądu najbliższego rozdzielczości kafla.
    fallback: ścieżka rastra, którym wypełnia się piksele bez danych w źródle (np. poza jego zasięgiem)."""
    tt = {"png": TileType.PNG, "webp": TileType.WEBP}[tile_type]
    with rasterio.open(src_path, "r+") as ds:
        if not ds.overviews(1):
            ds.build_overviews([2, 4, 8, 16, 32, 64], ovr_resampling or (Resampling.nearest if resampling == Resampling.nearest else Resampling.average))
        src_res = abs(ds.transform.a) * (111320 if ds.crs.is_geographic else 1)
        n_ovr = len(ds.overviews(1))
    fill = np.nan if nodata is None else nodata
    fb = rasterio.open(fallback) if fallback else None
    n = 0
    with open(path, "wb") as f:
        w = Writer(f)
        for z in zooms:
            tile_res = 2 * ORIGIN / 2 ** z / 256 * math.cos(math.radians((bbox[1] + bbox[3]) / 2))
            lvl = -1
            for k in range(n_ovr):
                if src_res * 2 ** (k + 1) <= tile_res:
                    lvl = k
            kw = {} if lvl < 0 else {"overview_level": lvl}
            with rasterio.open(src_path, **kw) as src:
                x0, y0 = lonlat_to_tile(bbox[0], bbox[3], z); x1, y1 = lonlat_to_tile(bbox[2], bbox[1], z)
                for x in range(x0, x1 + 1):
                    for y in range(y0, y1 + 1):
                        b = tile_bounds(z, x, y)
                        a = _read_tile(src, b, fill, nodata, resampling)
                        if a is None:
                            continue
                        if fb is not None:
                            gap = ~np.isfinite(a) if np.isnan(fill) else (a == fill)
                            if gap.any():
                                f2 = _read_tile(fb, b, fill, nodata, resampling)
                                if f2 is not None:
                                    a[gap] = f2[gap]
                        im = render(a, z)
                        if im is None:
                            continue
                        buf = io.BytesIO()
                        if tile_type == "png":
                            im.save(buf, "PNG", optimize=True)
                        else:
                            im.save(buf, "WEBP", lossless=True)
                        w.write_tile(zxy_to_tileid(z, x, y), buf.getvalue()); n += 1
            print("zoom", z, "kafli łącznie", n, flush=True)
        w.finalize({"tile_type": tt, "tile_compression": Compression.NONE, "min_zoom": min(zooms), "max_zoom": max(zooms),
                    "min_lon_e7": int(bbox[0] * 1e7), "min_lat_e7": int(bbox[1] * 1e7),
                    "max_lon_e7": int(bbox[2] * 1e7), "max_lat_e7": int(bbox[3] * 1e7),
                    "center_zoom": min(zooms) + 1, "center_lon_e7": int((bbox[0] + bbox[2]) / 2 * 1e7),
                    "center_lat_e7": int((bbox[1] + bbox[3]) / 2 * 1e7)}, metadata or {})
    return n
