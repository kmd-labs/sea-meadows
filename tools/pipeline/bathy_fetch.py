"""Pobiera batymetrię EMODnet DTM (pokrycie WCS `emodnet__mean`, 1/16') dla obszaru HELCOM z Kattegatem.

Kafle 2x2 stopnie przez WCS 2.0.1, potem mozaika do data/raw/bathy/emodnet_baltic.tif (float32, EPSG:4326).
Wartości: wysokość względem poziomu morza w m (dno ujemne; na lądzie EMODnet podaje topografię).
Licencja: CC BY 4.0, atrybucja w SOURCES.md (`emodnet_dtm`).
"""
import os
import sys
import time
import urllib.request

import numpy as np
import rasterio
from rasterio.merge import merge

from common import RAW

WCS = ("https://ows.emodnet-bathymetry.eu/wcs?service=WCS&version=2.0.1&request=GetCoverage"
       "&coverageId=emodnet__mean&format=image/tiff&subset=Long({0},{1})&subset=Lat({2},{3})")
LON = (9.0, 31.0)
LAT = (53.0, 66.0)
STEP = 2.0
OUT = os.path.join(RAW, "bathy")


def main():
    os.makedirs(os.path.join(OUT, "tiles"), exist_ok=True)
    paths = []
    for lo in np.arange(LON[0], LON[1], STEP):
        for la in np.arange(LAT[0], LAT[1], STEP):
            p = os.path.join(OUT, "tiles", f"t_{lo:.0f}_{la:.0f}.tif")
            if not os.path.exists(p):
                url = WCS.format(lo, min(lo + STEP, LON[1]), la, min(la + STEP, LAT[1]))
                for attempt in range(5):
                    try:
                        urllib.request.urlretrieve(url, p + ".part")
                        os.replace(p + ".part", p)
                        break
                    except Exception as e:
                        print("retry", p, e, flush=True); time.sleep(5 * (attempt + 1))
            paths.append(p)
            print("ok", p, flush=True)
    srcs = [rasterio.open(p) for p in paths]
    arr, tr = merge(srcs)
    prof = srcs[0].profile
    prof.update(height=arr.shape[1], width=arr.shape[2], transform=tr, compress="deflate", predictor=3,
                tiled=True, blockxsize=512, blockysize=512, dtype="float32", nodata=np.nan, BIGTIFF="IF_SAFER")
    with rasterio.open(os.path.join(OUT, "emodnet_baltic.tif"), "w", **prof) as dst:
        dst.write(arr.astype(np.float32))
    print("mozaika", arr.shape, file=sys.stderr)


if __name__ == "__main__":
    main()
