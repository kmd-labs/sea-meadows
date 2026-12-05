"""
Warstwa mapy "Zostera obserwowana (HOLAS 3)" z oznaczeniem komórek wątpliwych.

HELCOM HOLAS 3 (EC_22) to nie mapa łąk 1 km: rekordy z lat 2000–2021 są uogólnione do kwadratów 5×5 km, a potem
przycięte do dna płytszego niż 10 m (metadane zbioru). Kwadrat oznacza więc obszar z rekordem, nie zasięg łąki.
Zostera marina nie rośnie przy zasoleniu poniżej ok. 5 PSU, więc komórki, w których nawet najwyższe zasolenie
przy dnie (predyktory HELCOM, 250 m) jest niższe niż 5 PSU, dostają właściwość doubtful = true. Komórki bez danych
o zasoleniu (fiordy, Limfjord, wody estońskie poza zasięgiem predyktorów) zostają bez oznaczenia.

Wynik: src/assets/data/baltic/holas_zostera.geojson (nadpisuje plik z baltic_model.py). Uruchamiać po kroku 5.
"""
import glob
import os

import geopandas as gpd
import numpy as np
import rasterio
from rasterio import features
from rasterio.warp import Resampling, reproject
from shapely.geometry import shape

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
RAW = os.path.join(ROOT, "data", "raw", "helcom")
OUT = os.path.join(ROOT, "src", "assets", "data", "baltic")
SAL_MIN = 5.0


def main():
    with rasterio.open(os.path.join(RAW, "zostera_holas3", "EC_22.tif")) as h:
        obs = h.read(1) == 1
        ht, hcrs, shp = h.transform, h.crs, h.shape
    sal_f = glob.glob(os.path.join(RAW, "bottom_salinity_mean", "*.tif"))[0]
    with rasterio.open(sal_f) as s:
        a = s.read(1).astype("float32")
        if s.nodata is not None:
            a[a == s.nodata] = np.nan
        smax = np.full(shp, np.nan, "float32")
        reproject(a, smax, src_transform=s.transform, src_crs=s.crs, dst_transform=ht, dst_crs=hcrs,
                  resampling=Resampling.max, src_nodata=np.nan, dst_nodata=np.nan)
    doubt = obs & (smax < SAL_MIN)
    lab = np.where(doubt, 2, np.where(obs, 1, 0)).astype(np.uint8)
    rows = [dict(geometry=shape(g), doubtful=bool(v == 2)) for g, v in features.shapes(lab, mask=lab > 0, transform=ht)]
    gdf = gpd.GeoDataFrame(rows, geometry="geometry", crs=hcrs).to_crs(4326)
    gdf["geometry"] = gdf.geometry.simplify(0.002)
    gdf.to_file(os.path.join(OUT, "holas_zostera.geojson"), driver="GeoJSON", COORDINATE_PRECISION=4)
    print(f"HOLAS 3 Zostera: {int(obs.sum())} cells, {int(doubt.sum())} at bottom salinity < {SAL_MIN} PSU "
          f"({100 * doubt.sum() / obs.sum():.1f}%), {int((obs & np.isnan(smax)).sum())} without salinity data", flush=True)


if __name__ == "__main__":
    main()
