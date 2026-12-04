"""Coarse EMODnet DTM context around the HELCOM area (about 1 km), for the low-zoom basemap only.

The detailed mosaic (bathy_fetch.py) ends at a rectangle around the Baltic; without context the map shows a hard edge.
The WCS rejects requests over roughly 4x2 degrees of source data, so tiles are fetched with SCALEFACTOR=0.1
and split in half when the server refuses them. Output: data/raw/bathy/emodnet_context.tif (float32, EPSG:4326).
Licence: CC BY 4.0, EMODnet Bathymetry Consortium.
"""
import os
import sys
import time
import urllib.error
import urllib.request

import numpy as np
import rasterio
from rasterio.merge import merge

from common import RAW

WCS = ("https://ows.emodnet-bathymetry.eu/wcs?service=WCS&version=2.0.1&request=GetCoverage"
       "&coverageId=emodnet__mean&format=image/tiff&subset=Long({0},{1})&subset=Lat({2},{3})&SCALEFACTOR=0.1")
LON = (-16.0, 44.0)
LAT = (46.0, 74.0)
OUT = os.path.join(RAW, "bathy")
TILES = os.path.join(OUT, "ctx")


def fetch(lo0, lo1, la0, la1, depth=0):
    p = os.path.join(TILES, f"c_{lo0:g}_{lo1:g}_{la0:g}_{la1:g}.tif")
    if os.path.exists(p):
        return [p]
    for attempt in range(3):
        try:
            with urllib.request.urlopen(WCS.format(lo0, lo1, la0, la1), timeout=90) as r, open(p + ".part", "wb") as f:
                f.write(r.read())
            with open(p + ".part", "rb") as f:
                head = f.read(4)
            if head[:2] in (b"II", b"MM"):
                os.replace(p + ".part", p)
                return [p]
            break  # XML/HTML error body: area outside coverage or too large
        except urllib.error.HTTPError as e:
            if e.code == 500:
                break  # the server refuses the size; split below
            time.sleep(3 * (attempt + 1))
        except Exception:
            time.sleep(3 * (attempt + 1))
    if os.path.exists(p + ".part"):
        os.remove(p + ".part")
    if depth >= 2:
        print("brak", lo0, la0, file=sys.stderr)
        return []
    if lo1 - lo0 >= la1 - la0:
        m = (lo0 + lo1) / 2
        return fetch(lo0, m, la0, la1, depth + 1) + fetch(m, lo1, la0, la1, depth + 1)
    m = (la0 + la1) / 2
    return fetch(lo0, lo1, la0, m, depth + 1) + fetch(lo0, lo1, m, la1, depth + 1)


def main():
    os.makedirs(TILES, exist_ok=True)
    paths = []
    for lo in np.arange(LON[0], LON[1], 4.0):
        for la in np.arange(LAT[0], LAT[1], 2.0):
            paths += fetch(float(lo), float(lo + 4), float(la), float(la + 2))
        print("lon", lo, "kafli", len(paths), flush=True)
    srcs = [rasterio.open(p) for p in paths]
    res = max(abs(s.transform.a) for s in srcs)
    arr, tr = merge(srcs, bounds=(LON[0], LAT[0], LON[1], LAT[1]), res=res, nodata=np.nan)
    prof = srcs[0].profile
    prof.update(height=arr.shape[1], width=arr.shape[2], transform=tr, compress="deflate", predictor=3, tiled=True,
                blockxsize=512, blockysize=512, dtype="float32", nodata=np.nan, count=1)
    with rasterio.open(os.path.join(OUT, "emodnet_context.tif"), "w", **prof) as dst:
        dst.write(arr[:1].astype(np.float32))
    print("mozaika", arr.shape, round(res * 111.32, 2), "km", file=sys.stderr)


if __name__ == "__main__":
    main()
