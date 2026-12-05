"""
Neutralny ląd na zbliżeniach: w zdjęciach RGB ramek (rgb_<rok>.webp) ląd staje się przezroczysty, więc spod spodu
widać neutralny podkład mapy (jasny lub ciemny, zależnie od motywu) zamiast pól i zabudowy.

Maska wody to ta sama, której używa analiza: mediana NDWI ze wszystkich lat > 0,15 (data/work/<site>/water.npy),
poszerzona o 2 piksele obrazu (~25 m), by nie ucinać linii brzegu. Piksele bez danych (czarne) też są przezroczyste.

Użycie: land_mask.py [site ...]   (bez argumentów: wszystkie lokalizacje z sites.json)
"""
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PUB = os.path.join(ROOT, "src", "assets", "data", "sites")
WORK = os.path.join(ROOT, "data", "work")


def water_alpha(water, size):
    """Maska wody (True = woda) w rozmiarze obrazu, poszerzona o 2 piksele."""
    w = np.array(Image.fromarray(water.astype(np.uint8) * 255).resize((size, size), Image.NEAREST)) > 0
    return ndimage.binary_dilation(w, iterations=2)


def mask_rgb(rgb, water):
    """RGB (H, W, 3) uint8 -> RGBA z przezroczystym lądem i brakiem danych."""
    alpha = water_alpha(water, rgb.shape[0]) & (rgb.max(axis=2) > 0)
    out = np.dstack([rgb, np.where(alpha, 255, 0).astype(np.uint8)])
    out[~alpha, :3] = 0
    return out


def main(ids):
    for sid in ids:
        water = np.load(os.path.join(WORK, sid, "water.npy"))
        meta = json.load(open(os.path.join(PUB, sid, "site.json"), encoding="utf-8"))
        for y, name in meta["assets"]["rgb"].items():
            p = os.path.join(PUB, sid, name)
            rgb = np.array(Image.open(p).convert("RGB"))
            Image.fromarray(mask_rgb(rgb, water), "RGBA").save(p, quality=78, method=6)
        print(sid, "rgb images masked:", len(meta["assets"]["rgb"]), flush=True)


if __name__ == "__main__":
    sites = sys.argv[1:] or [s["id"] for s in json.load(open(os.path.join(ROOT, "tools", "pipeline", "sites.json"), encoding="utf-8"))["sites"]]
    main(sites)
