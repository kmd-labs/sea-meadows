"""Miękka winieta wokół obszaru HELCOM na mapie Bałtyku.

Na szerokim ekranie mapa pokazuje więcej niż Bałtyk (Morze Północne, Atlantyk). Zamiast twardej ramki morze
poza obszarem HELCOM blednie stopniowo: kilka pierścieni "świat minus bufor obszaru HELCOM" (bufory rosnące od 20 do
280 km), każdy rysowany w kolorze lądu z małą przezroczystością, więc im dalej od Bałtyku, tym bledniej. Ląd ma ten
sam kolor co winieta, więc zmienia się tylko kolor dalekich mórz.

Użycie:  py tools/pipeline/focus_mask.py
Wynik:   src/assets/data/baltic/focus_mask.geojson (cecha "level" = numer pierścienia)
"""
import json
import os

import geopandas as gpd
from shapely.geometry import MultiPolygon, Polygon, mapping

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SUB = os.path.join(ROOT, "src", "assets", "data", "baltic", "subbasins.geojson")
OUT = os.path.join(ROOT, "src", "assets", "data", "baltic", "focus_mask.geojson")
BUFFERS_KM = [20, 50, 90, 140, 200, 280]
WORLD = [(-180, -85), (180, -85), (180, 85), (-180, 85), (-180, -85)]


def main():
    area = gpd.read_file(SUB).to_crs(3035).union_all()
    feats = []
    for i, km in enumerate(BUFFERS_KM, start=1):
        buf = area.buffer(km * 1000, resolution=8).simplify(km * 40)
        g = gpd.GeoSeries([buf], crs=3035).to_crs(4326).iloc[0]
        parts = list(g.geoms) if isinstance(g, MultiPolygon) else [g]
        holes = [list(p.exterior.coords)[::-1] if p.exterior.is_ccw else list(p.exterior.coords) for p in parts]
        poly = Polygon(WORLD, holes)
        feats.append(dict(type="Feature", properties=dict(level=i, km=km), geometry=mapping(poly)))
    fc = dict(type="FeatureCollection", features=feats)
    s = json.dumps(fc, separators=(",", ":"))
    # four decimals (~10 m) are plenty for a vignette
    fc = json.loads(s, parse_float=lambda x: round(float(x), 4))
    json.dump(fc, open(OUT, "w"), separators=(",", ":"))
    print("rings:", len(feats), "| size:", os.path.getsize(OUT) // 1024, "kB")


if __name__ == "__main__":
    main()
