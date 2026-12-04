"""Wspólne ścieżki i konfiguracja pipeline'u."""
import json
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
RAW = os.path.join(ROOT, "data", "raw")                 # poza gitem
WORK = os.path.join(ROOT, "data", "work")               # poza gitem: produkty pośrednie
PUB = os.path.join(ROOT, "src", "assets", "data")       # publikowane przez aplikację
SITES = json.load(open(os.path.join(os.path.dirname(__file__), "sites.json"), encoding="utf-8"))["sites"]
SITE = {s["id"]: s for s in SITES}
YEARS = list(range(2017, 2027))

GDAL_ENV = {"GDAL_DISABLE_READDIR_ON_OPEN": "EMPTY_DIR", "AWS_NO_SIGN_REQUEST": "YES",
            "GDAL_HTTP_MAX_RETRY": "8", "GDAL_HTTP_RETRY_DELAY": "3",
            "CPL_VSIL_CURL_ALLOWED_EXTENSIONS": ".tif,.TIF,.tiff", "VSI_CACHE": "TRUE",
            "GDAL_HTTP_MULTIRANGE": "YES", "GDAL_HTTP_MERGE_CONSECUTIVE_RANGES": "YES"}
for k, v in GDAL_ENV.items():
    os.environ.setdefault(k, v)

STAC = "https://earth-search.aws.element84.com/v1"
COLL = "sentinel-2-l2a"
# klasy SCL traktowane jako brak danych: brak danych, wadliwe, cień chmur, chmury (średnie, wysokie), cirrus, śnieg
BAD_SCL = [0, 1, 3, 8, 9, 10, 11]


def site_bounds(s):
    return (s["x0"], s["y0"], s["x0"] + s["size_m"], s["y0"] + s["size_m"])


def site_shape(s):
    n = s["size_m"] // s["res_m"]
    return (n, n)


def site_transform(s):
    from rasterio.transform import from_origin
    return from_origin(s["x0"], s["y0"] + s["size_m"], s["res_m"], s["res_m"])


EMODNET_WCS = ("https://ows.emodnet-bathymetry.eu/wcs?service=WCS&version=2.0.1&request=GetCoverage"
               "&coverageId=emodnet__mean&format=image/tiff&subset=Long({0},{1})&subset=Lat({2},{3})")


def site_depth(s):
    """Batymetria EMODnet DTM (1/16') przeliczona dwuliniowo na siatkę 10 m ramki. Dno < 0 m."""
    import urllib.request
    import numpy as np
    import rasterio
    from rasterio.warp import reproject, Resampling
    cache = os.path.join(WORK, s["id"], "depth.npy")
    if os.path.exists(cache):
        return np.load(cache)
    os.makedirs(os.path.dirname(cache), exist_ok=True)
    tif = os.path.join(RAW, "bathy", f"site_{s['id']}.tif")
    os.makedirs(os.path.dirname(tif), exist_ok=True)
    if not os.path.exists(tif):
        b, pad = s["bbox_wgs84"], 0.05
        urllib.request.urlretrieve(EMODNET_WCS.format(b[0] - pad, b[2] + pad, b[1] - pad, b[3] + pad), tif)
    with rasterio.open(tif) as src:
        dst = np.full(site_shape(s), np.nan, np.float32)
        reproject(src.read(1).astype(np.float32), dst, src_transform=src.transform, src_crs=src.crs,
                  dst_transform=site_transform(s), dst_crs=f"EPSG:{s['epsg']}", resampling=Resampling.bilinear)
    np.save(cache, dst)
    return dst


def selection_masks(depth):
    """Przybliżone zbiory odniesienia z samej batymetrii (do wyboru sceny, zanim istnieje maska wody z obrazów).
    DEEP: najgłębsza woda >= 500 m od lądu; BRIGHT: płycizna 0,5–3 m >= 300 m od lądu; SHALLOW: dno 0,5–10 m."""
    import numpy as np
    from scipy import ndimage
    sea = depth < 0
    dist = ndimage.distance_transform_edt(sea)            # w pikselach 10 m
    deep = np.zeros_like(sea)
    for d in (-15, -12, -10, -8, -6):
        deep = sea & (depth < d) & (dist > 50)
        if deep.sum() >= 5000:
            break
    bright = sea & (depth > -3) & (depth < -0.5) & (dist > 30)
    shallow = sea & (depth > -10) & (depth < -0.5)
    return deep, bright, shallow
