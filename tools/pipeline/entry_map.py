"""Lekka mapa do ekranu wejścia: zarys Bałtyku i środki kwadratów z łąkami morskimi.

Ekran wejścia (wybór trybu jasnego lub ciemnego, potem krótkie wprowadzenie) rysuje Bałtyk na dwóch płótnach,
zanim aplikacja wczyta właściwe dane. Wystarczy mu zarys morza (podakweny HELCOM 2022 złączone w jeden obszar
i uproszczone do ok. 1,5 km) oraz punkty: środki kwadratów 5 km z łąkami morskimi w HOLAS 3 (dziś, z flagą
"wątpliwe" dla wody zbyt słodkiej) i z rekordami GBIF sprzed 2000 r. (dawniej).
Karty wprowadzenia pokazują na tej mapie jeszcze trzy warstwy:
* "chara": środki komórek 10 km z ramienicami w HOLAS 3 (rzadziej niż reszta: jest ich bardzo dużo),
* "cond": środki kwadratów 5 km, w których model (baltic_model.py) ma co najmniej 1 km² dna z warunkami dla łąk
  morskich (HELCOM HUB AA.J1B7: fotyczne dno miękkie, 1–8 m, > 6 PSU),
* "fresh": Morze Botnickie, Kvarken i Zatoka Botnicka, gdzie model nie znajduje warunków dla łąk (woda za słodka),
* "sal": średnie zasolenie powierzchni (HELCOM, predyktory 250 m) jako mała siatka w rzucie Web Mercator: bajty =
  PSU × 8 (0 = brak danych), base64; tło karty o tym, dlaczego łąk nie ma na północy.
Ekran wyboru wyglądu ma jeszcze "coast": mocno uproszczone linie brzegowe otoczenia (Morze Północne, Skandynawia)
z kontekstowej batymetrii EMODnet (context_fetch.py), bez brzegów Bałtyku (te rysuje zarys morza).

Użycie:  py tools/pipeline/entry_map.py   (po baltic_model.py i holas_layers.py), potem node tools/pipeline/entry_sea.mjs:
         suma podakwenów zostawia cienkie szczeliny wzdłuż ich granic, które mapa rysowała jako linie w poprzek morza;
         entry_sea.mjs liczy zarys "sea" od nowa bez nich (kmd-labs/sea-meadows#4).
Wynik:   src/assets/data/entry_map.json  {"sea", "fresh": [pierścienie], "now", "doubt", "then", "chara", "cond": [[lon, lat]],
         "sal": {"w", "h", "box": [lon0, lat0, lon1, lat1], "k": 8, "d": base64}, "coast": [linie [[lon, lat]]]}
"""
import base64
import json
import os

import geopandas as gpd
import numpy as np
import rasterio
import shapely
from rasterio.warp import Resampling, reproject
from scipy import ndimage
from shapely.geometry import MultiPolygon

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DATA = os.path.join(ROOT, "src", "assets", "data")
SUB = os.path.join(DATA, "baltic", "subbasins.geojson")
NOW = os.path.join(DATA, "baltic", "zostera_now.geojson")
THEN = os.path.join(DATA, "baltic", "zostera_then.geojson")
CHARA = os.path.join(DATA, "baltic", "holas_charophytes.geojson")
POT = os.path.join(ROOT, "data", "work", "baltic", "potential_3035.tif")
SAL = os.path.join(ROOT, "data", "raw", "helcom", "surface_salinity_mean", "salinity_surface_mean_resample_250m.tif")
SAL_W = 420                      # szerokość siatki zasolenia (px); rysowana gładko, więc nie musi być gęsta
SAL_K = 8                        # bajt = PSU × 8 (do ok. 31,9 PSU)
CTX = os.path.join(ROOT, "data", "raw", "bathy", "emodnet_context.tif")
COAST_BBOX = (-8.0, 49.5, 40.0, 72.5)   # wycinek otoczenia
COAST_STEP = 5                          # co ile pikseli batymetrii (~5 km)
COAST_SIMPLIFY_M = 5000
COAST_MIN_ISLAND_KM2 = 600
COAST_MIN_LINE_KM = 60
COAST_OFF_SEA_M = 20000                 # brzegi bliżej Bałtyku pomijamy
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


def coast(sea):
    """Linie brzegowe wokół Bałtyku (ląd = wysokość > 0 w batymetrii), uproszczone tak, by dało się tylko rozpoznać okolicę."""
    from rasterio.features import shapes
    from rasterio.windows import from_bounds as window_of
    with rasterio.open(CTX) as ds:
        win = window_of(*COAST_BBOX, ds.transform).round_offsets().round_lengths()
        h, w = int(win.height) // COAST_STEP, int(win.width) // COAST_STEP
        a = ds.read(1, window=win, out_shape=(h, w), resampling=Resampling.average)
        T = ds.window_transform(win) * rasterio.Affine.scale(win.width / w, win.height / h)
    land = (np.isfinite(a) & (a > 0)).astype("uint8")
    polys = [shapely.geometry.shape(g) for g, v in shapes(land, mask=land == 1, transform=T)]
    # zagęszczone w stopniach: długie proste (krawędzie wycinka) nie mogą po przeliczeniu odskoczyć od krawędzi
    g = gpd.GeoSeries(shapely.segmentize(polys, 0.2), crs=4326).to_crs(3035)
    g = g[g.area > COAST_MIN_ISLAND_KM2 * 1e6].simplify(COAST_SIMPLIFY_M)
    lines = g.boundary.union_all()
    # bez krawędzi wycinka (to nie brzegi) i bez brzegów Bałtyku
    inner = gpd.GeoSeries([shapely.segmentize(shapely.box(*COAST_BBOX).buffer(-0.6), 0.5)], crs=4326).to_crs(3035).iloc[0]
    baltic = gpd.GeoSeries([sea], crs=4326).to_crs(3035).buffer(COAST_OFF_SEA_M).iloc[0]
    lines = shapely.line_merge(lines.intersection(inner).difference(baltic))
    parts = [p for p in getattr(lines, "geoms", [lines]) if p.length > COAST_MIN_LINE_KM * 1000]
    parts = gpd.GeoSeries(parts, crs=3035).to_crs(4326)
    return [[[round(x, 2), round(y, 2)] for x, y in p.coords] for p in parts]


def salinity(sea):
    """Zasolenie powierzchni na siatce Web Mercator pokrywającej zarys morza; braki przy brzegu uzupełnia najbliższa wartość
    (rysunek i tak jest przycięty do zarysu)."""
    from rasterio.transform import from_bounds
    x0, y0, x1, y1 = gpd.GeoSeries([sea], crs=4326).to_crs(3857).total_bounds
    h = round(SAL_W * (y1 - y0) / (x1 - x0))
    dst = np.full((h, SAL_W), np.nan, dtype="float32")
    with rasterio.open(SAL) as ds:
        reproject(rasterio.band(ds, 1), dst, dst_transform=from_bounds(x0, y0, x1, y1, SAL_W, h), dst_crs="EPSG:3857",
                  resampling=Resampling.average, src_nodata=np.nan, dst_nodata=np.nan)
    bad = ~np.isfinite(dst)
    idx = ndimage.distance_transform_edt(bad, return_distances=False, return_indices=True)
    dst = dst[tuple(idx)]
    q = np.clip(np.round(dst * SAL_K), 1, 255).astype("uint8")
    lon0, lat0, lon1, lat1 = gpd.GeoSeries(shapely.box(x0, y0, x1, y1), crs=3857).to_crs(4326).total_bounds
    return {"w": SAL_W, "h": h, "box": [round(lon0, 4), round(lat0, 4), round(lon1, 4), round(lat1, 4)], "k": SAL_K,
            "d": base64.b64encode(q.tobytes()).decode("ascii")}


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
        "sal": salinity(sea),
        "coast": coast(sea),
    }
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, separators=(",", ":"))
    print("rings", len(data["sea"]), "points", sum(len(r) for r in data["sea"]),
          "| now", len(data["now"]), "doubt", len(data["doubt"]), "then", len(data["then"]),
          "chara", len(data["chara"]), "cond", len(data["cond"]), "fresh rings", len(data["fresh"]),
          "|", os.path.getsize(OUT) // 1024, "kB")


if __name__ == "__main__":
    main()
