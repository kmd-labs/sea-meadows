"""Podkład mapy: batymetria EMODnet DTM jako kafle raster-dem (Terrarium) w jednym pliku PMTiles.

Kolory nadaje dopiero MapLibre (warstwa color-relief + hillshade), więc ten sam plik działa w motywie jasnym i ciemnym.
Ląd spłaszczony do +5 m (rzeźba lądu nie jest potrzebna, a stała wartość dobrze się kompresuje);
dno zaokrąglone do 0,5 m (do 20 m) i 2 m (głębiej).
Dwa pliki: kontekst ~1 km (EMODnet przez WCS ze skalowaniem, context_fetch.py) na zoomach 3–6 wokół obszaru HELCOM
i szczegół 1/16' dla Bałtyku na zoomach 7–10; MapLibre rysuje kontekst pod szczegółem, więc mapa nie kończy się
prostokątem. Piksele szczegółu poza jego zasięgiem są wypełniane kontekstem.
Wynik: src/assets/data/basemap.pmtiles, src/assets/data/basemap_context.pmtiles
"""
import os

import numpy as np
import rasterio
from PIL import Image
from rasterio.enums import Resampling

from common import PUB, RAW
from tiles import terrarium, write_pmtiles

SRC = os.path.join(RAW, "bathy", "emodnet_baltic.tif")
CTX = os.path.join(RAW, "bathy", "emodnet_context.tif")
BBOX = (9.0, 53.0, 31.0, 66.0)
CTX_BBOX = (-16.0, 46.0, 44.0, 74.0)


def render(a, z, skip_land=False):
    land = ~np.isfinite(a) | (a > 0)
    v = np.where(a > -20, np.round(a * 2) / 2, np.round(a / 2) * 2)
    v[land] = 5.0
    if land.all() and skip_land:
        return None  # kontekst: brak kafla = tło mapy w kolorze lądu
    return Image.fromarray(terrarium(v.astype(np.float32)))  # szczegół: kafel lądu przykrywa zgrubny kontekst


def main():
    meta = {"encoding": "terrarium", "attribution": "EMODnet Bathymetry Consortium: EMODnet Digital Bathymetry (DTM), CC BY 4.0"}
    out = os.path.join(PUB, "basemap_context.pmtiles")
    n = write_pmtiles(out, CTX, CTX_BBOX, range(3, 7), lambda a, z: render(a, z, True), "png", metadata={"name": "EMODnet DTM ~1 km (Terrarium)", **meta})
    print("kontekst: kafli", n, round(os.path.getsize(out) / 1e6, 1), "MB")
    out = os.path.join(PUB, "basemap.pmtiles")
    n = write_pmtiles(out, SRC, BBOX, range(7, 11), render, "png", fallback=CTX,
                      metadata={"name": "EMODnet DTM 1/16' (Terrarium)", **meta})
    print("szczegół: kafli", n, round(os.path.getsize(out) / 1e6, 1), "MB")


if __name__ == "__main__":
    main()
