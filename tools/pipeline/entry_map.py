"""Lekka mapa do ekranu wejścia: zarys Bałtyku i środki kwadratów z łąkami morskimi.

Ekran wejścia (wybór trybu jasnego lub ciemnego, potem krótkie wprowadzenie) rysuje Bałtyk na dwóch płótnach,
zanim aplikacja wczyta właściwe dane. Wystarczy mu zarys morza (podakweny HELCOM 2022 złączone w jeden obszar
i uproszczone do ok. 1,5 km) oraz punkty: środki kwadratów 5 km z łąkami morskimi w HOLAS 3 (dziś, z flagą
"wątpliwe" dla wody zbyt słodkiej) i z rekordami GBIF sprzed 2000 r. (dawniej).
Karty wprowadzenia pokazują na tej mapie jeszcze trzy warstwy:
* "chara": środki komórek 10 km z ramienicami w HOLAS 3 (rzadziej niż reszta: jest ich bardzo dużo),
* "cond": środki kwadratów 5 km, w których model (baltic_model.py) ma co najmniej 1 km² dna z warunkami dla łąk
  morskich (HELCOM HUB AA.J1B7: fotyczne dno miękkie, 1–8 m, > 6 PSU),
* "fresh": Morze Botnickie, Kvarken i Zatoka Botnicka, gdzie model nie znajduje warunków dla łąk (woda za słodka).

Użycie:  py tools/pipeline/entry_map.py   (po baltic_model.py i holas_layers.py)
Wynik:   src/assets/data/entry_map.json  {"sea", "fresh": [pierścienie], "now", "doubt", "then", "chara", "cond": [[lon, lat]]}
"""
import json
import os

import geopandas as gpd
import numpy as np
import rasterio
import shapely
from shapely.geometry import MultiPolygon

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DATA = os.path.join(ROOT, "src", "assets", "data")
SUB = os.path.join(DATA, "baltic", "subbasins.geojson")
NOW = os.path.join(DATA, "baltic", "zostera_now.geojson")
THEN = os.path.join(DATA, "baltic", "zostera_then.geojson")
CHARA = os.path.join(DATA, "baltic", "holas_charophytes.geojson")
POT = os.path.join(ROOT, "data", "work", "baltic", "potential_3035.tif")
FRESH = ("Bothnian Sea", "The Quark", "Bothnian Bay")
CELL = 5000
CHARA_CELL = 10000
MIN_COND_PX = 16                 # 16 × (250 m)² = 1 km²
OUT = os.path.join(DATA, "entry_map.json")
SIMPLIFY_M = 1500
MIN_AREA_KM2 = 4


def rings(geom):
    parts = list(geom.geoms) if isinstance(geom, MultiPolygon) else [geom]
    out = []
    for p in parts:
        for ring in [p.exterior, *p.interiors]:
            out.append([[round(x, 3), round(y, 3)] for x, y in ring.coords])
    return out


def centres(path):
    """Środki kwadratów (w EPSG:3035, potem w stopniach) i ich właściwości."""
    g = gpd.read_file(path).to_crs(3035)
    pts = g.geometry.centroid.to_crs(4326)
    return [([round(p.x, 3), round(p.y, 3)], props) for p, (_, props) in zip(pts, g.drop(columns="geometry").iterrows())]


def to_lonlat(xs, ys):
    pts = gpd.GeoSeries(gpd.points_from_xy(xs, ys), crs=3035).to_crs(4326)
    return [[round(p.x, 3), round(p.y, 3)] for p in pts]


def chara_cells():
    """Środki komórek 10 km (EPSG:3035), które przecinają kwadraty ramienic HOLAS 3 (nie tylko ich obrys)."""
    g = gpd.read_file(CHARA).to_crs(3035).explode(index_parts=False)
    cells = set()
    for geom in g.geometry:
        x0, y0, x1, y1 = geom.bounds
        cx = np.arange(int(x0 // CHARA_CELL), int(np.ceil(x1 / CHARA_CELL)))
        cy = np.arange(int(y0 // CHARA_CELL), int(np.ceil(y1 / CHARA_CELL)))
        gx, gy = [a.ravel() for a in np.meshgrid(cx, cy)]
        boxes = shapely.box(gx * CHARA_CELL, gy * CHARA_CELL, (gx + 1) * CHARA_CELL, (gy + 1) * CHARA_CELL)
        hit = shapely.intersects(boxes, geom)
        cells.update(zip(gx[hit].tolist(), gy[hit].tolist()))
    cells = sorted(cells)
    return to_lonlat([(cx + 0.5) * CHARA_CELL for cx, _ in cells], [(cy + 0.5) * CHARA_CELL for _, cy in cells])


def cond_cells():
    """Środki komórek 5 km z co najmniej 1 km² dna z warunkami dla łąk morskich (klasa 1 modelu)."""
    with rasterio.open(POT) as ds:
        a = ds.read(1) == 1
        T = ds.transform
    k = int(CELL / T.a)
    h, w = (a.shape[0] // k) * k, (a.shape[1] // k) * k
    n = a[:h, :w].reshape(h // k, k, w // k, k).sum(axis=(1, 3))
    r, c = np.where(n >= MIN_COND_PX)
    return to_lonlat(T.c + (c + 0.5) * k * T.a, T.f + (r + 0.5) * k * T.e)


def main():
    sea = gpd.read_file(SUB).to_crs(3035).union_all().simplify(SIMPLIFY_M)
    parts = list(sea.geoms) if isinstance(sea, MultiPolygon) else [sea]
    sea = MultiPolygon([p for p in parts if p.area > MIN_AREA_KM2 * 1e6])
    sea = gpd.GeoSeries([sea], crs=3035).to_crs(4326).iloc[0]
    sb = gpd.read_file(SUB)
    fresh = sb[sb["name"].isin(FRESH)].to_crs(3035).union_all().buffer(300).simplify(SIMPLIFY_M)
    fresh = gpd.GeoSeries([fresh], crs=3035).to_crs(4326).iloc[0]
    now = centres(NOW)
    data = {
        "sea": rings(sea),
        "fresh": rings(fresh),
        "chara": chara_cells(),
        "cond": cond_cells(),
        "now": [xy for xy, p in now if not p.get("doubtful")],
        "doubt": [xy for xy, p in now if p.get("doubtful")],
        "then": [xy for xy, _ in centres(THEN)],
    }
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, separators=(",", ":"))
    print("rings", len(data["sea"]), "points", sum(len(r) for r in data["sea"]),
          "| now", len(data["now"]), "doubt", len(data["doubt"]), "then", len(data["then"]),
          "chara", len(data["chara"]), "cond", len(data["cond"]), "fresh rings", len(data["fresh"]),
          "|", os.path.getsize(OUT) // 1024, "kB")


if __name__ == "__main__":
    main()
