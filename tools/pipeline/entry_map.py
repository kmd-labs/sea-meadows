"""Lekka mapa do ekranu wejścia: zarys Bałtyku i środki kwadratów z łąkami morskimi.

Ekran wejścia (wybór trybu jasnego lub ciemnego, potem krótkie wprowadzenie) rysuje Bałtyk na dwóch płótnach,
zanim aplikacja wczyta właściwe dane. Wystarczy mu zarys morza (podakweny HELCOM 2022 złączone w jeden obszar
i uproszczone do ok. 1,5 km) oraz punkty: środki kwadratów 5 km z łąkami morskimi w HOLAS 3 (dziś, z flagą
"wątpliwe" dla wody zbyt słodkiej) i z rekordami GBIF sprzed 2000 r. (dawniej).

Użycie:  py tools/pipeline/entry_map.py
Wynik:   src/assets/data/entry_map.json  {"sea": [pierścienie], "now": [[lon, lat]], "doubt": [...], "then": [...]}
"""
import json
import os

import geopandas as gpd
from shapely.geometry import MultiPolygon

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DATA = os.path.join(ROOT, "src", "assets", "data")
SUB = os.path.join(DATA, "baltic", "subbasins.geojson")
NOW = os.path.join(DATA, "baltic", "zostera_now.geojson")
THEN = os.path.join(DATA, "baltic", "zostera_then.geojson")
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


def main():
    sea = gpd.read_file(SUB).to_crs(3035).union_all().simplify(SIMPLIFY_M)
    parts = list(sea.geoms) if isinstance(sea, MultiPolygon) else [sea]
    sea = MultiPolygon([p for p in parts if p.area > MIN_AREA_KM2 * 1e6])
    sea = gpd.GeoSeries([sea], crs=3035).to_crs(4326).iloc[0]
    now = centres(NOW)
    data = {
        "sea": rings(sea),
        "now": [xy for xy, p in now if not p.get("doubtful")],
        "doubt": [xy for xy, p in now if p.get("doubtful")],
        "then": [xy for xy, _ in centres(THEN)],
    }
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, separators=(",", ":"))
    print("rings", len(data["sea"]), "points", sum(len(r) for r in data["sea"]),
          "| now", len(data["now"]), "doubt", len(data["doubt"]), "then", len(data["then"]),
          "|", os.path.getsize(OUT) // 1024, "kB")


if __name__ == "__main__":
    main()
