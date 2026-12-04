"""HELCOM sub-basins 2022 (level 2) for the map, kept small.

* subbasins.geojson: one simplified polygon per sub-basin without islands (holes), only for clicking;
* subbasin_borders.geojson: only the sea borders shared by two sub-basins, for drawing (no lines along coasts).
Licence: "Data can be used freely given that the source (HELCOM) is cited."
"""
import json
import os

import geopandas as gpd
from shapely.geometry import MultiPolygon, Polygon, mapping
from shapely.ops import linemerge, unary_union

from common import PUB, RAW

H = os.path.join(RAW, "helcom")
CAT = json.load(open(os.path.join(H, "catalog.json"), encoding="utf-8"))
OUT = os.path.join(PUB, "baltic")
MIN_PART_KM2 = 5.0


def no_holes(geom):
    parts = geom.geoms if isinstance(geom, MultiPolygon) else [geom]
    return MultiPolygon([Polygon(p.exterior) for p in parts if p.area >= MIN_PART_KM2 * 1e6])


def main():
    g = gpd.read_file(os.path.join(H, "subbasins_l2", CAT["subbasins_l2"]["data_files"][0]))
    g = g[["level_2", "HELCOM_ID", "geometry"]].rename(columns={"level_2": "name"}).to_crs(3035)
    g["sid"] = g["HELCOM_ID"].str[-3:].astype(int)
    g["geometry"] = g.geometry.force_2d().buffer(0)

    g["geometry"] = g.geometry.apply(no_holes)  # islands do not touch a neighbour, so borders stay the same
    fill = g.copy()
    fill["geometry"] = fill.geometry.simplify(1500)
    fill.to_crs(4326).to_file(os.path.join(OUT, "subbasins.geojson"), driver="GeoJSON", COORDINATE_PRECISION=3)

    # shared borders: boundary of each polygon intersected with its neighbours (a small buffer absorbs slivers)
    lines = []
    geoms = list(g.geometry.simplify(100))
    for i in range(len(geoms)):
        for j in range(i + 1, len(geoms)):
            if not geoms[i].buffer(50).intersects(geoms[j]):
                continue
            shared = geoms[i].boundary.intersection(geoms[j].buffer(50))
            if not shared.is_empty and shared.length > 1000:
                lines.append(shared)
    borders = linemerge(unary_union(lines)).simplify(500)
    feats = [{"type": "Feature", "properties": {}, "geometry": mapping(borders)}]
    gb = gpd.GeoDataFrame.from_features(feats, crs=3035).to_crs(4326)
    gb.to_file(os.path.join(OUT, "subbasin_borders.geojson"), driver="GeoJSON", COORDINATE_PRECISION=3)
    for f in ("subbasins.geojson", "subbasin_borders.geojson"):
        print(f, round(os.path.getsize(os.path.join(OUT, f)) / 1e3), "kB")


if __name__ == "__main__":
    main()
