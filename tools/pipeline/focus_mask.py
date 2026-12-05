"""Morza poza Bałtykiem według HELCOM, przygaszone na mapie, i granica Bałtyku w Skagerraku.

Na szerokim ekranie mapa pokazuje więcej niż Bałtyk (Skagerrak, Morze Północne, Atlantyk). Morze poza obszarem HELCOM
dostaje kolor lądu z dużą nieprzezroczystością, więc odróżnia się od niego tylko lekko, a Bałtyk zostaje jedynym
morzem w kolorze. Ląd nie jest przygaszany (ma ten sam kolor, a jego cieniowanie zostaje).

* "outside": morze (EMODnet, ok. 1 km, głębokość < 0) poza obszarem HELCOM. Wody bliżej niż 5 km od obszaru HELCOM
  zostają bez maski, żeby uogólnione wybrzeża poligonów HELCOM nie zostawiały szarych pasków wzdłuż brzegów Bałtyku;
  ten wyjątek nie obowiązuje za granicą w Skagerraku, więc tam maska zaczyna się dokładnie na niej. Poligon jest
  powiększony o 1,5 km, żeby zachodził na brzeg (mapa bazowa ma dokładniejszy brzeg niż siatka 1 km).
* "limit": granica obszaru HELCOM na otwartym morzu, czyli północny brzeg podakwenu Kattegat od cypla Skagen do brzegu
  Szwecji (Konwencja Helsińska: Bałtyk z Kattegatem, do równoleżnika Skagen). To jedyne miejsce, gdzie Bałtyk według
  HELCOM graniczy z innym morzem.

Użycie:  py tools/pipeline/focus_mask.py
Wynik:   src/assets/data/baltic/focus_mask.geojson (cecha "kind" = "outside" | "limit")
Licencje: HELCOM (podakweny 2022, "can be used freely given that the source (HELCOM) is cited"), EMODnet (CC BY 4.0).
"""
import json
import os

import geopandas as gpd
import numpy as np
import rasterio
from rasterio import features
from scipy import ndimage
from shapely.geometry import LineString, MultiPolygon, box, mapping, shape
from shapely.ops import unary_union

from common import PUB, RAW

H = os.path.join(RAW, "helcom")
CAT = json.load(open(os.path.join(H, "catalog.json"), encoding="utf-8"))
DEM = os.path.join(RAW, "bathy", "emodnet_context.tif")
OUT = os.path.join(PUB, "baltic", "focus_mask.geojson")
REGION = (-16.0, 46.0, 44.0, 74.0)     # the whole low-zoom basemap (emodnet_context.tif); wide screens see far west
NEAR_KM = 5.0
OVERLAP_KM = 1.5
# the ends of the HELCOM limit: the tip of Skagen and the Swedish coast where the Kattegat polygon's north edge ends
SKAGEN = (10.64, 57.741)
SWEDEN = (11.495, 57.855)


def limit_line(kattegat):
    """The Kattegat polygon's edge from the vertex nearest Skagen to the vertex nearest the Swedish end (EPSG:4326)."""
    parts = kattegat.geoms if isinstance(kattegat, MultiPolygon) else [kattegat]
    ring = np.array(max(parts, key=lambda p: p.area).exterior.coords)[:, :2]
    i = int(np.argmin(np.hypot(ring[:, 0] - SKAGEN[0], ring[:, 1] - SKAGEN[1])))
    j = int(np.argmin(np.hypot(ring[:, 0] - SWEDEN[0], ring[:, 1] - SWEDEN[1])))
    seg = ring[min(i, j):max(i, j) + 1]
    return LineString(seg).simplify(0.0005)


def main():
    sb = gpd.read_file(os.path.join(H, "subbasins_l2", CAT["subbasins_l2"]["data_files"][0])).to_crs(4326)
    sb["geometry"] = sb.geometry.force_2d()
    line = limit_line(sb[sb["level_2"] == "Kattegat"].geometry.iloc[0])
    print("granica:", len(line.coords), "wierzchołków,", np.round(line.coords[0], 3), "->", np.round(line.coords[-1], 3))

    with rasterio.open(DEM) as ds:
        win = ds.window(*REGION).round_offsets().round_lengths()
        dem = ds.read(1, window=win)
        T = ds.window_transform(win)
    sea = np.isfinite(dem) & (dem < 0)
    helcom = features.rasterize(((g, 1) for g in sb.geometry), out_shape=dem.shape, transform=T, fill=0,
                                all_touched=True, dtype="uint8").astype(bool)
    # pixels of ~1 km: 5 km is about 5 px north–south and 9 px east–west at 57°N, so dilate by 5 (cheap, generous)
    near = ndimage.binary_dilation(helcom, iterations=int(round(NEAR_KM)))

    # beyond the limit: north of the line Skagen–Sweden (extended west over the North Sea), west of Sweden
    rows, cols = np.indices(dem.shape)
    lon = T.c + (cols + 0.5) * T.a
    lat = T.f + (rows + 0.5) * T.e
    (x0, y0), (x1, y1) = SKAGEN, SWEDEN
    side = (x1 - x0) * (lat - y0) - (y1 - y0) * (lon - x0)      # > 0 left of Skagen -> Sweden, i.e. north
    beyond = (side > 0) & (lon < 12.6) & (lat < 61.0) | (lon < 10.5) & (lat > 57.0)

    outside = sea & ~helcom & ~(near & ~beyond)
    outside = ndimage.binary_opening(outside)  # no single-pixel specks
    polys = [shape(g) for g, v in features.shapes(outside.astype(np.uint8), mask=outside, transform=T) if v == 1]
    deg = OVERLAP_KM / 111.0
    geom = unary_union(polys).buffer(deg * 1.6, join_style="mitre")
    # finer near the Baltic (zoomed in there), coarse far away (only seen zoomed out, under a near-opaque mask)
    near_baltic = box(5.0, 52.0, 33.0, 67.0)
    geom = unary_union([geom.intersection(near_baltic).simplify(0.006), geom.difference(near_baltic).simplify(0.03)])
    # holes under 30 km² (small islands) are dropped: the land colour covers them anyway
    parts = geom.geoms if isinstance(geom, MultiPolygon) else [geom]
    keep = []
    for p in parts:
        if p.area < 0.002:
            continue
        holes = [h for h in p.interiors if abs(gpd.GeoSeries([type(p)(h)], crs=4326).to_crs(3035).area.iloc[0]) > 30e6]
        keep.append(type(p)(p.exterior, holes))
    geom = MultiPolygon(keep).intersection(box(*REGION))

    fc = {"type": "FeatureCollection", "features": [
        {"type": "Feature", "properties": {"kind": "outside"}, "geometry": mapping(geom)},
        {"type": "Feature", "properties": {"kind": "limit"}, "geometry": mapping(line)},
    ]}
    s = json.dumps(fc, separators=(",", ":"))
    fc = json.loads(s, parse_float=lambda x: round(float(x), 4))
    json.dump(fc, open(OUT, "w"), separators=(",", ":"))
    print("rozmiar:", os.path.getsize(OUT) // 1024, "kB")


if __name__ == "__main__":
    main()
