# Baltic Seagrass Observatory: implementation report

Status on 2026-12-07. This covers two pieces of work: the multi-source upgrade of the split map, and Phase 1 of the Observatory (landing page, dataset registry, distribution explorer, area profile, open data). Later phases are listed at the end as pending.

## What was built

| Module | Status | Where |
| :--- | :--- | :--- |
| Shared dataset registry | done | `src/app/core/registry/datasets.ts` |
| Distribution explorer (multi-source split map) | done | view "Compare data sources" (`history`), `features/explorer/` |
| Area profile (all evidence at a clicked place) | done | `features/explorer/area-profile.component.*` |
| "About this dataset" | done | `features/explorer/dataset-about.component.ts` |
| Observatory landing panel | done | view "Observatory" (the default view), `features/observatory/` |
| Open data (browse, filter, metadata, downloads, method, attribution) | done | view "Open data", `features/open-data/` |
| Change over time (separate measurement types, Sentinel-2) | partly: yearly Sentinel-2 analyses of ten sites exist; the module is Phase 2 | view "Yearly analyses" |
| Habitat potential explorer with four classes | partly: three-class potential map exists; Phase 2 | view "Baltic potential" |
| Data quality visualisation | Phase 2 | — |
| Blue carbon, ecosystem services, restoration planner, advanced exports, API | Phase 3; carbon and nutrient burial estimates exist in "Meadows in numbers" | — |

### The split map

- **Engine.** The existing divider (two canvases after the map canvas, clipped by CSS) is kept and generalised. `core/map/compare-overlay.ts` takes a renderer per side, and `core/explorer/renderers.ts` has three:
  - HELCOM 5 km squares, with faint squares where HOLAS 3 marks them doubtful;
  - clustered points, with grid clustering in world cells so clusters stay put while panning. They switch to single records at zoom ≥ 10.5. Points can be coloured by % cover in five classes, with 0% drawn hollow (for NOVANA, once loaded);
  - WMS images of the current view for EMODnet layers, requested 280 ms after the camera stops. The last image is moved and scaled while the camera moves, only the newest answer is kept, and the loading or error state is shown in the dock with a retry button.
- **Synchronisation.** There is one map, so both sides are always in sync. The Observatory uses the same overlay without a divider.
- **Explorer state.** `core/explorer/explorer.service.ts` holds the dataset on each side, the presets, the loading state per side, the sub-basin filter, lazy loading with a cache (each file is fetched once), hit tests and the area profile.
- **Presets.** A: records before 2000 (5 km) vs HOLAS 3. B: HOLAS II vs HOLAS 3. C: HOLAS 3 vs NOVANA. D: NOVANA vs EMODnet seagrass. E: custom.
- **Comparability.** `comparability(a, b)` in the registry gives a level and its reasons: same grid, compare with caution, or not directly comparable. "Not directly comparable" always applies when one side is a model.
- **The permanent note** ("These datasets represent different types of scientific evidence…") sits under the explorer, in the Observatory, in every area profile and "About" popup, and on the Open Data page.

## Sources

| Dataset | Category | Status | How it is used |
| :--- | :--- | :--- | :--- |
| GBIF Zostera marina before 2000, points (1,163 records, 35 datasets, 1818–1999) | occurrence records | integrated | local GeoJSON; `tools/pipeline/explorer_gbif_hist.mjs` |
| GBIF Zostera marina before 2000 on the HELCOM grid (471 squares) | occurrence records | integrated (existing) | `baltic/zostera_then.geojson` |
| HELCOM HOLAS II Zostera marina distribution (947 squares) | regional assessment | integrated | official zip traced back to 5 km squares; `tools/pipeline/explorer_holas2.mjs` |
| HELCOM HOLAS 3 Zostera marina 2016–2021 (1,256 squares) | regional assessment | integrated (existing) | `baltic/zostera_now.geojson` |
| NOVANA eelgrass transects (Denmark) | field observations | **pending** | Not public ("Data will be made available on request"; ODA needs a login). `tools/pipeline/novana_ingest.mjs` validates an export; nothing is simulated |
| EMODnet Seagrass EOV 2025 | seabed habitat mapping | integrated (live) | WMS image and WFS queries; not copied |
| EMODnet HELCOM HUB map DE005001, Zostera biotopes AA.H1B7 / AA.J1B7 | seabed habitat mapping | integrated (live) | WMS with a CQL filter; WFS in the profile |
| EUSeaMap 2025, HELCOM HUB classes | modelled habitat | integrated (live) | WMS (four scale-dependent layers); WFS in the profile |
| EUSeaMap 2025 confidence | modelled habitat | integrated (live) | WMS; GetFeatureInfo in the profile |
| GBIF Zostera noltei, Sentinel-2 site analyses, Sea Meadows potential model, HELCOM predictors | other | listed in Open Data | existing layers and views |

Every field of the registry comes from the provider's metadata record as read on the retrieval date; a field the provider does not state is shown as "not stated". The full list with licences is in `SOURCES.md`.

## Findings that shaped the design

- **HOLAS II and HOLAS 3 are not independent.** HOLAS II is published as a 1 km raster, but its cells trace back to the HOLAS 3 5 km grid: 99.6% of the 1 km cells fall in a single square. 930 of the 947 HOLAS II squares are also in HOLAS 3, and 326 squares are only in HOLAS 3. HOLAS 3 reuses HOLAS II data, so the UI says that differences mix new data, new methods and real change, and that two assessments are not a time series.
- **HOLAS 3 has no earlier data than 2000.** Its observation period is 2000–2021, including the HOLAS II data and the HELCOM Biodiversity database.
- **The historical GBIF records are skewed.**
  - 64% come from the 1990s.
  - By country: 71% from Sweden, 164 records from Denmark, 132 from Finland, 26 from Åland, 9 from Germany, 1 from Estonia and none from Poland.
  - The Observatory's limits list and the source descriptions say this.
- **EMODnet's seagrass EOV has almost no data in the Baltic Proper.** In the region it covers the Kattegat and Danish and German waters, so empty areas are labelled as gaps.
- **Only one HELCOM HUB map has Zostera biotopes:** DE005001, the German coast (71 + 92 polygons). Its outline marks the area the map covers.
- **EUSeaMap is not seagrass-specific:** its classes are broad habitats such as "photic sand". It is labelled as a model that shows potential, not presence.

## Assumptions

- The area profile searches records within 5 km of the click (the size of a HELCOM square), and finds polygons and model classes within about 50 m.
- EMODnet records in the profile are capped at 200; more are shown as "200+".
- The sub-basin filter cuts the layers the app draws (square centres and record sub-basin codes against the HELCOM sub-basins 2022). EMODnet layers cannot be cut, and the UI says so.
- HOLAS 3 squares are drawn faint where the median bottom salinity is below 5 PSU (an existing flag, `holas_layers.py`).

## Limitations

- **NOVANA is pending**, so presets C and D show one side as "pending", with the reason given.
- **EMODnet layers depend on EMODnet's servers.** If a request fails, the dock shows an error and a retry button, and the profile says "could not be queried".
- **WMS images are drawn on a canvas.** The canvas becomes cross-origin, which only matters for reading its pixels back; the app never does.
- **HOLAS square coverage of Kaliningrad and the steep open coasts** is unchanged; the (?) on the map explains it.
- **CSV files contain** the GeoJSON attributes and the point or square-centre coordinates, not the square outlines (GeoJSON has those).

## Tests

- **Build:** `npx ng build` passes.
- **Headless Chrome on the built app**, at 1440 × 900 and 390 × 844, in Atlas and Midnight. Checked:
  - Observatory figures and the HOLAS 3 squares (green since 2026-12-07; the module cards and the clusters were removed at the user's request).
  - Explorer presets A, B and D: squares on both sides, the "pending" side, and the EMODnet WMS image (verified against the same GetMap request fetched directly).
  - Area profiles on land and at sea: sub-basin, squares, EMODnet records, EUSeaMap class and confidence.
  - The Open Data cards and filters.
- **Fixed during testing:** the basemap was not switched to Midnight when the look was chosen on the entry screen while the map was still loading (an older bug). The map now applies the theme once it has loaded.
- **Not covered:** automated unit tests. The project has none, and none were added.

## Pending modules

- **Phase 2:**
  - Change over time with separate measurement types: satellite-detected vegetation, field cover and assessment presence, never on one axis.
  - The Sentinel-2 annual product: its compositing method is under evaluation in `docs/research/s2-compositing/`, and bloom-aware processing is planned (`docs/research/bloom/`).
  - A four-class habitat potential explorer.
  - Data quality layers.
- **Phase 3:** blue carbon, ecosystem services, restoration planner, advanced exports (GeoTIFF of the app's rasters) and an API.
