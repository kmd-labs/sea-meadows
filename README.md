# Sea Meadows

Where could underwater meadows grow in the Baltic Sea, and how have three of them changed year by year?

The app has two views:

- **Baltic potential.** A map of seabed conditions for meadows over the whole HELCOM area including the Kattegat, in HELCOM HUB definitions. It shows the photic zone (2.5 × Secchi depth), the substrate, and the salinity and depth window for *Zostera marina* (HUB biotopes …1B7: > 6 PSU, 1–8 m). HELCOM HOLAS 3 observations of Zostera and charophytes are shown as reference layers, and a Sentinel-2 layer shows where the seabed is visible from orbit in August.
- **Yearly analyses.** One August Sentinel-2 scene per year, 2017–2026, for three 20×20 km frames: Puck Bay (PL), Kiel Bight–Fehmarn (DE) and Väinameri (EE). The method is the one from the Puck Bay hand-off report: the seabed counts as vegetated where it is at least 40% darker than its own bright state. The app shows a map per year, change maps, a period comparison (2018–2020 against 2024–2026), a chart and a data table.

Built with Angular 21 and MapLibre GL 6 on the [KMD design system](https://github.com/kmd-labs/design-system). It needs no tile servers: the basemap and the potential layer are PMTiles files under `src/assets/data/`.

## Run

```bash
git submodule update --init
npm install
npm start          # http://localhost:4200
npm run build      # dist/sea-meadows
```

The static data in `src/assets/data/` is committed, so the app runs without the pipeline.

## Data pipeline (`tools/pipeline/`)

Python 3 with numpy, scipy, rasterio, geopandas, Pillow, pystac-client and pmtiles. Raw downloads go to `data/raw/`, intermediate arrays to `data/work/` (both git-ignored), and published files to `src/assets/data/`.

Run the scripts in this order:

| Step | Script | Output |
| :--- | :--- | :--- |
| 1 | `bathy_fetch.py` | EMODnet DTM mosaic of the Baltic (WCS, 2° tiles) |
| 2 | `context_fetch.py` | Coarse (~1 km) EMODnet context around the HELCOM area |
| 3 | `basemap.py` | `basemap.pmtiles` (zooms 7–10) and `basemap_context.pmtiles` (zooms 3–6), Terrarium raster-dem |
| 4 | `helcom_fetch.py` | HELCOM MADS layers with their metadata and licence text (`data/raw/helcom/catalog.json`) |
| 5 | `baltic_model.py` | `baltic/potential.pmtiles`, HOLAS 3 layers and `baltic/stats.json` |
| 5a | `subbasins_vectors.py` | `baltic/subbasins.geojson` (polygons for clicking) and `baltic/subbasin_borders.geojson` (sea borders) |
| 6 | `s2_fetch.py <site>` | One Sentinel-2 L2A scene per year from Earth Search (August first; September or late July only as a fallback) |
| 7 | `site_analysis.py <site>` | `sites/<site>/site.json` and the yearly images |
| 8 | `s2_baltic.py` | `baltic/s2_visible.pmtiles` (seabed visible from orbit) and the `s2` figures in `baltic/stats.json`; run after step 5 |

Sites are defined in `tools/pipeline/sites.json` (MGRS tile, UTM origin, 20 km frame).

### Method notes

- **Photic zone.** Depth ≤ 2.5 × mean Secchi depth, as the HUB fact sheet for AA advises.
- **Substrate.** The dominant class among the HELCOM substrate predictions: sand (J), soft (H), coarse (I) or hard (A).
- **Zostera conditions.** Photic soft seabed with bottom salinity > 6 PSU and depth 1–8 m, from the AA.J1B7 sheet.
- **Rooted-plant conditions.** The rest of the photic soft seabed (HUB …1B).
- **Sentinel-2 index.** Rn = (G − G_deep)/(G_sand − G_deep). The references are picked automatically from EMODnet depth: deep water is seabed below 15 m; sand is the brightest 5% of the 0–3 m shallows. M = Rn / p90 of Rn across good scenes, and M < 0.6 counts as vegetated. Thresholds 0.5–0.7 give the band.
- **Scene quality.**
  - "Turbid": seabed contrast below 0.8 × the site median.
  - "Atypical": the median normalised brightness of the whole seabed departs from the other years by more than 2 robust deviations, meaning the normalisation failed.
  - Turbid and atypical scenes are left out of the bright state, the trend and the period comparison.
- **Seabed visible from orbit.** One August scene per MGRS tile per year 2022–2026, read at 160 m. A pixel carries a seabed signal when its green reflectance is more than 30% above optically deep water (> 25 m) in the same scene, and the green rise is more than twice the red rise; seabed down to 30 m. Blooms (red-edge above red) and clouds are masked. The pixel counts as "visible" when it carries the signal in at least half of the years with data.
- **Low-contrast sites.** A site whose median seabed contrast is below 3 is marked as indicative only. Väinameri is such a site.

## Licences

The data keeps the licences of its sources: see [SOURCES.md](SOURCES.md). The design system submodule is Apache-2.0.
