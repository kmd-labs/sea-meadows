"""Kafle mapy potencjału jako trzy osobne warstwy, by każdą klasę dało się włączyć osobno:

  * potential_seagrass.pmtiles: warunki dla łąk morskich (Zostera marina, HUB …1B7; klasa 1),
  * potential_rooted.pmtiles:   warunki dla ramienic i innych roślin zakorzenionych (HUB …1B; klasa 2),
  * potential_hard.pmtiles:     fotyczne dno twarde (klasa 3).

Rozdzielenie odpowiada na Zatokę Botnicką: woda jest tam za słodka dla łąk morskich, a zieleń warunków to ramienice.
Kolory jak w baltic_model.py (COLORS). Wejście: data/work/baltic/potential_3035.tif z baltic_model.py.

Użycie:  py tools/pipeline/potential_tiles.py [seagrass rooted hard]
Wynik:   src/assets/data/baltic/potential_{seagrass,rooted,hard}.pmtiles
"""
import os
import sys

import numpy as np
from PIL import Image
from rasterio.warp import Resampling

from baltic_model import COLORS
from tiles import write_pmtiles

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SRC = os.path.join(ROOT, "data", "work", "baltic", "potential_3035.tif")
OUT = os.path.join(ROOT, "src", "assets", "data", "baltic")
LAYERS = {"seagrass": 1, "rooted": 2, "hard": 3}
NAMES = {"seagrass": "conditions for seagrass (HUB …1B7)", "rooted": "conditions for charophytes and other rooted plants (HUB …1B)",
         "hard": "photic hard seabed"}


def main(names):
    """Zapisuje wskazane warstwy; zwraca łączną liczbę kafli."""
    total = 0
    for name in names:
        k = LAYERS[name]
        lut = np.zeros((256, 4), np.uint8)
        lut[k] = COLORS[k]

        def render(a, z):
            v = np.nan_to_num(a, nan=255).astype(np.uint8)
            if not (v == k).any():
                return None
            return Image.fromarray(lut[v], "RGBA")

        n = write_pmtiles(os.path.join(OUT, f"potential_{name}.pmtiles"), SRC, (9.0, 53.0, 31.0, 66.0), range(4, 12), render, "png",
                          resampling=Resampling.nearest, nodata=255,
                          metadata={"name": f"Sea Meadows — {NAMES[name]}", "attribution": "HELCOM (Protect Baltic predictors, sub-basins 2022)"})
        print(name, "tiles:", n, "| size:", os.path.getsize(os.path.join(OUT, f"potential_{name}.pmtiles")) // 1024, "kB", flush=True)
        total += n
    return total


if __name__ == "__main__":
    main(sys.argv[1:] or list(LAYERS))
