# S2 compositing experiment (research only)

Compares Sentinel-2 seasonal windows and compositing methods (single best scene, best-pixel, per-pixel median)
for an annual shallow-water (Zostera) product, on the project's 20 × 20 km frames `puck` and `fehmarn`.
Nothing here is used by the app. The method, results and caveats are in `docs/research/s2-compositing/experiment.md`.

Requirements: Node.js ≥ 20 and network access (Earth Search STAC + public COGs on AWS, EMODnet WCS/WFS, GBIF API).
Python is not needed.

```bash
cd tools/research/s2_compositing
npm install
node 01_inventory.mjs  puck,fehmarn 2024,2025,2026   # STAC Jun 1 - Oct 31 (cloud < 80 %), SCL of every scene, bathymetry
node 02_fetch_bands.mjs puck,fehmarn 2024,2025,2026  # B02 B03 B04 B08 (20 m overview), B05 B06 B11 (native 20 m); ~3.5 GB
node 03_validation.mjs puck,fehmarn                  # HELCOM HUB (EMODnet WFS), HOLAS 3 cells (app layer), GBIF points
node 04_analyze.mjs puck,fehmarn 2024,2025,2026 --scenes-only   # per-scene indicator table (cached)
node --max-old-space-size=8192 04_analyze.mjs puck 2024,2025,2026      # composites + metrics (one site per process)
node --max-old-space-size=8192 04_analyze.mjs fehmarn 2024,2025,2026
node 05_outputs.mjs D P 2025                         # results.json/csv, matrix, GeoTIFF quality layers, PNG previews
```

- `lib.mjs`: STAC search/dedupe, COG reads (geotiff.js), bathymetry resampling, EDT, labelling, AUC, and the GeoTIFF/PNG writers.
- Caches and rasters go to `data/work/s2_compositing/` (git-ignored); GeoTIFF quality layers go to `data/work/s2_compositing/geotiff/`.
- Window E (Jul 20 – Aug 20) was chosen from the per-scene contrast pass (see experiment.md). Change `WINDOWS` in `04_analyze.mjs` to test others.
- Each 04 run holds one year of one site in memory (about 1.2 GB as Float32).
