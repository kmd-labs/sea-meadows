# Sea Meadows

Where could underwater meadows grow in the Baltic Sea, how have ten of them changed year by year, and what do they lock away?

The app has four views. The interface calls *Zostera marina* by its common name, seagrass (in Polish "łąki morskie"); the Latin names stay in the method and source texts.

- **Seagrass then and now** (the main view). A divider to drag: squares with seagrass records before 2000 (GBIF) on the left, HELCOM HOLAS 3 on the right, both on the HELCOM 5 km grid. Both sides are drawn once on two canvases over the map, and moving the divider only clips them, so it costs no redrawing. Dwarf eelgrass (*Zostera noltei*, GBIF) is a point layer on all maps.
- **Baltic potential.** A map of seabed conditions over the whole HELCOM area including the Kattegat, in HELCOM HUB definitions, as separate layers: conditions for seagrass (HUB …1B7: photic soft seabed, > 6 PSU, 1–8 m), conditions for charophytes and other rooted plants (the rest of the photic soft seabed, HUB …1B), and photic hard seabed. They are separate so that the Gulf of Bothnia, too fresh for seagrass, does not look like seagrass habitat. HELCOM HOLAS 3 observations of seagrass and charophytes are reference layers, and a Sentinel-2 layer shows where the seabed is visible from orbit in August and September.
- **Yearly analyses.** One August Sentinel-2 scene per year, 2017–2026, for ten 20×20 km frames: Horsens Fjord–Juelsminde (DK), Læsø (DK), Kiel Bight–Fehmarn (DE), Øresund–Ven (SE), Falsterbo–Höllviken (SE), Karlskrona archipelago (SE), St. Anna–Gryt archipelago (SE), Puck Bay (PL), Väinameri (EE) and Hanko–Tvärminne (FI). The last four added (Læsø, Øresund, Karlskrona, St. Anna–Gryt) were chosen where HELCOM HOLAS 3 confirms Zostera and the seabed is visible from orbit, one per sub-basin not yet covered. On the true-colour images land is transparent, so zoomed-in maps show the neutral basemap instead of fields and towns. The method is the one from the Puck Bay hand-off report: the seabed counts as vegetated where it is at least 40% darker than its own bright state. The app shows a map per year, change maps, a period comparison (2018–2020 against 2024–2026), a chart and a data table. Over the year slider a small line chart draws the frame's vegetated area year by year, each point above its year on the slider, with the 0.5–0.7 threshold band; weaker scenes (left out of the trend) are hollow, a missing year breaks the line, and a point shows its figures on hover and selects its year on click. **Years with meadow** shows how many of the frame's reliable years (those of the trend) each pixel was vegetated, on a ramp of its own from 1 to that number (light lime to deep blue; bare seabed in sand). Where clouds hid the seabed in some year the count is a lower bound. No pixel reaches every year, and that follows from the method: a pixel counts as vegetated when it is at least 40% darker than its own bright state over 2017–2026, so a place vegetated every year has no bright state to compare with, and a permanent dense meadow may not show at all. The layer shows where vegetation comes and goes.
- **Meadows in numbers.** A scrollable page over the map: per-site growth charts, burial of CO₂, nitrogen and phosphorus (detected vegetation and all seabed with conditions for Zostera), the validation table, and a clean-water scenario: how much seabed would have conditions for meadows if every sub-basin reached the HELCOM water clarity threshold.

The buttons of each map view sit next to the view switcher. **Key numbers** opens the headline figures of the view in a popup (the dock keeps only layers and legend) and links to the full figures page; a small (i) next to a layer, legend entry, divider tag or figure holds its longer description. Site names on the overview maps take the first side of their frame where they overlap nothing and stay on screen; a name with no room is hidden and shows on hover or focus. Polish figures follow Polish typography: no space in four-digit numbers (1256), a space from five digits up (13 791). The map is limited to the Baltic region: it cannot be zoomed out or panned beyond it. The Baltic as HELCOM defines it (with the Kattegat) is the only sea in colour; the seas beyond take almost the land colour, and the limit in the Skagerrak (the Kattegat polygon's edge from Skagen to the Swedish coast) is a labelled line. A (?) by the Kaliningrad Oblast explains its odd HOLAS 3 squares: no Russian data in HOLAS 3, a 10 km lattice of older records in the lagoons, which are too fresh for seagrass, and slivers left by the 10 m depth cut on the steep open coast. The yearly analyses open on the change from the year before.

Every visit starts with an entry screen, as in [watershed](https://kmd-labs.github.io/watershed/). First the look: one map of the Baltic and its seagrass, split down the middle into **Atlas** (the light theme, ink on paper) and **Midnight** (the dark theme, meadows glowing in neon); each half is a button, and the divider leans towards the half under the pointer. Faint coastlines of the North Sea and Scandinavia behind the map say where we are. Then the form of the introduction (the screen says it only chooses the form, not the content), each shown by a small animated preview: **Story** (one scrolling page, as in a story map; offered first, recommended and the default) or **Cards** (a carousel). The choice is saved under `sea-meadows.intro` and marked on the next visit; a button in the top bar goes back to it. Then, in the chosen look and form, a short story about seagrass meadows in nine parts: what they are, charophytes, what a meadow needs, why there are none in the north, why they matter, how they were lost, the pressures ("protected on paper"), how they come back. After them the user chooses: read on (four curiosities: the eelgrass roofs of Læsø, the plant that returned to the sea, the pregnant pipefish, the odd Kaliningrad Oblast) or go straight to a quick guide to the map; both end at the guide, which lists the four views and how to read the layers, the then-and-now divider, the yearly analyses and the (?) by the Kaliningrad Oblast. The story is in the view menu ("The story of seagrass meadows"), and so is the guide ("How to use the map"), which opens the introduction on its last part. Each part has its own scene on the map beside it (seagrass today and before 2000, charophytes, seabed with the conditions for seagrass, the too fresh north with two lines of latitude, Puck Bay, Læsø) with a small legend. The cards turn with the buttons, the progress dots, the arrow keys or a swipe. The story opens on a full-screen photo; as it scrolls, the part crossing the middle of the screen (lower down on upright tablets and phones, where the map stands above the text) sets the map's scene, and a thin bar at the top shows how far it has been read. "Skip the introduction" goes straight to the map.

On the map of the too fresh north the ground is the mean surface salinity of HELCOM's predictors, with a small scale beside the map that marks the about 6 PSU seagrass needs (on phones the scale alone), and one line marks the northernmost meadow of HOLAS 3 (the Rauma archipelago, 61.04° N, at 5.6 PSU). The text says that this meadow lies a little beyond the model's limit (above 6 PSU, about 60° N), because the plant stands slightly fresher water than the HELCOM threshold.

Six parts open with a photo and four carry a small chart drawn from the figures they cite: two seabed cross-sections (in clear water, Secchi depth 6 m, a meadow reaches about 8 m, where about 11% of the light is left; in murky water, 3 m, about 4 m; light attenuation from Secchi depth after Poole & Atkins, Kd = 1.7 / Secchi), median bottom salinity down to 10 m in ten HELCOM sub-basins with the 5–6 PSU band where seagrass stops, the depth limit on Denmark's open coasts then and now (7 m in 1880–1930, 4.3–5.4 m today; Boström et al. 2014) and the meadows of inner Puck Bay (about 100 km² before the 1950s, 16 km² in 1987, about 48 km² in 2009; Węsławski et al. 2013), with a fourth, hatched bar set apart: this site's Sentinel-2 estimate for 2024–2026 (mean 11.8 km² of submerged vegetation in the Puck Bay frame, 7.6–16.5 km² between years), which counts all vegetation on about 30 km² of visible shallow seabed by another method and is labelled as not comparable with the surveys. None of the photos is from the Baltic Sea itself, and each caption says where it was taken. They come from Wikimedia Commons and are used under their licences:

| Part | Photo | Author | Licence |
| --- | --- | --- | --- |
| Cover | [Posidonia oceanica meadow and school of Salema porgy, Calanque de Sormiou (Mediterranean)](https://commons.wikimedia.org/wiki/File:Posidonia_oceanica_meadow_and_school_of_Salema_porgy_-_Exploration_and_observation_-_Calanque_de_Sormiou_-_June_2022.jpg) | Karim Saari | CC BY 4.0 |
| What a meadow is | [Zostera marina, Dzharylhach Bay (Black Sea)](https://commons.wikimedia.org/wiki/File:Seagrass_Zostera_marina_(Dzharylhach_island).jpg) | Sofia Sadogurska | CC BY 4.0 |
| Charophytes | [Chara tomentosa, a lake in Lithuania](https://commons.wikimedia.org/wiki/File:Chara_tomentosa_42779057.jpg) | Tomas Pocius | CC0 |
| Why they matter | [Broad-nosed pipefish (Syngnathus typhle), Rab (Croatia)](https://commons.wikimedia.org/wiki/File:Syngnathus_typhle_Rab.JPG) | Roberto Pillon | CC BY 3.0 |
| Curiosity: roofs | [A house with an eelgrass roof, Læsø (Denmark)](https://commons.wikimedia.org/wiki/File:Tangtag_paa_Laesoe_2011_ubt-032.JPG) | Tomasz Sienicki | CC BY 3.0 |
| Pressures | [Phytoplankton bloom in the Baltic, 20 July 2025 (Landsat 9)](https://commons.wikimedia.org/wiki/File:Brilliant_Bloom_in_the_Baltic_Sea_(154581_-_bloom_zoom_oli2_20250720_lrg).jpg) | NASA Earth Observatory (Michala Garrison) | public domain |

The photos are resized to at most 1200 px (the cover also at 1920 px, for the story's full-screen photo) and saved as WebP in `src/assets/img/intro/`. Each card cites its sources, and the last one lists them in full with DOIs. The topics follow WWF's story map [Restoring Baltic seagrass meadows](https://storymaps.arcgis.com/stories/7124721ae76c44ee9ad54db82f3eb60b), linked as further reading; it carries no licence, so the text is our own and the figures come from the primary sources. The look is saved under `sea-meadows.theme` and applied before the first paint; it can also be changed in the settings. The view switcher opens the story again. While the entry is open the app behind it is inert.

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
| 5 | `baltic_model.py` | HOLAS 3 layers and `baltic/stats.json`; calls `potential_tiles.py` for `baltic/potential_seagrass.pmtiles`, `potential_rooted.pmtiles` and `potential_hard.pmtiles` (one layer per class) |
| 5a | `subbasins_vectors.py` | `baltic/subbasins.geojson` (polygons for clicking) and `baltic/subbasin_borders.geojson` (sea borders) |
| 6 | `s2_fetch.py <site>` | One Sentinel-2 L2A scene per year from Earth Search (August first; September or late July only as a fallback) |
| 7 | `site_analysis.py <site>` | `sites/<site>/site.json` and the yearly images |
| 8 | `s2_baltic.py` | `baltic/s2_visible.pmtiles` (seabed visible from orbit) and the `s2` figures in `baltic/stats.json`; run after step 5 |
| 9 | `clarity_scenario.py` | `baltic/clarity_gain.pmtiles` and the `clarity` section of `baltic/stats.json`: classes recomputed with Secchi depth × (HELCOM threshold / 2016–2021 average) per sub-basin |
| 10 | `gbif_fetch.py` | GBIF records of *Zostera marina* (CC0 and CC BY 4.0 only, 2010 onwards) and their datasets, in `data/raw/gbif/` |
| 11 | `validate.py` | `validation.json`: each frame against HOLAS 3 and GBIF, plus the potential map against GBIF; run after steps 5, 7 and 10 |
| 12 | `holas_layers.py` | `baltic/holas_zostera.geojson` again, with HOLAS 3 squares at bottom salinity below 5 PSU marked `doubtful`; run after step 5 |
| 13 | `noltei_fetch.py` | `baltic/zostera_noltei.geojson`: GBIF records of Zostera noltei since 2000 in the HELCOM area |
| 14 | `then_now.py` | `baltic/zostera_then.geojson`, `baltic/zostera_now.geojson` and the `then_now` section of `baltic/stats.json` |
| – | `potential_tiles.py [seagrass rooted hard]` | The three potential layers again from `data/work/baltic/potential_3035.tif`, without rerunning the model |
| – | `entry_map.py` | `entry_map.json`: the small map of the entry screen (sea outline; centres of the then-and-now squares, of 10 km cells with charophytes and of 5 km cells with at least 1 km² of seabed fit for seagrass; the outline of the fresh northern basins; a small grid of mean surface salinity; rough surrounding coastlines from the context bathymetry); run after step 14 |
| – | `site_years.py [site …]` | `sites/<site>/years.png` and `years_seen` in `site.json`: how many reliable years each pixel was vegetated; `site_analysis.py` calls it, so run it alone only to redo the layer from `data/work/<site>/` |
| – | `focus_mask.py` | `baltic/focus_mask.geojson`: the seas outside the HELCOM area (greyed on the map) and the HELCOM limit of the Baltic in the Skagerrak |
| – | `land_mask.py [site …]` | Makes land transparent in the true-colour images; `site_analysis.py` calls it, so run it alone only for frames analysed before |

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
- **Seabed visible from orbit.** Every August and September image per MGRS tile 2022–2026 with less than half of the tile under cloud, read at 160 m; tiles of the same day are merged first, so each day counts once. A pixel carries a seabed signal when its green reflectance is more than 30% above optically deep water (> 25 m) in the same image, and the green rise is more than twice the red rise (waived above 2 m); seabed down to 30 m. Blooms (red-edge above red) and clouds are masked. The pixel counts as "visible" when it carries the signal in at least 25% of the images in which it was clear, of at least four. One class: the earlier split by year ("in at least half of the Augusts" / "in some") is gone.
- **Low-contrast sites.** A site whose median seabed contrast is below 3 is marked as indicative only. Väinameri is such a site.
- **Validation.**
  - HOLAS 3 Zostera cells (1 km) with and without observations are compared by the share of vegetated pixels: AUC (Mann–Whitney), where 0.5 means no separation.
  - A GBIF record counts as a hit when vegetation is found within 10 m in at least half of the reliable years; the hit rate is compared with the chance rate of a random point in the zone.
  - Also reported: always-dark shallow seabed (0.5–6 m, bright state below 0.2), which the method cannot classify; the share of the zone deeper than 8 m; hard and coarse substrate; and the spread between years.
  - Verdict: good, partial, weak or unverified, from AUC, GBIF lift, year-to-year spread and low contrast.
  - Main finding: the method follows changing vegetation on sand (Puck Bay, AUC 0.81) but misses meadows that are dense every year, because they never have a bright state.
- **Burial.** Carbon from Röhr et al. (2016), Table 2: Danish rates for SEA-001 to SEA-005, Finnish rates further east. Nitrogen and phosphorus use the sediment N:C and P:C of Kindeberg et al. (2018). Burial is storage in the seabed, not a cut in the loads reaching the sea.
- **HOLAS 3 is coarse.** HELCOM generalises the Zostera records of 2000–2021 to 5×5 km squares (EPSG:3035 grid, y origin offset by 2 km) and cuts them to depths under 10 m; for Estonia it adds modelled eelgrass. A square marks an area with records, not the meadow. Squares where even the saltiest part of the 1 km cell has bottom salinity below 5 PSU (Curonian, Vistula and Szczecin lagoons, eastern Gulf of Finland, Rügen lagoons; 4.5% of cells) are drawn dashed as doubtful.
- **Then and now.** Records before 2000 are put on the same 5 km grid and cut to the area HOLAS 3 assesses, so both sides of the divider are alike. Records show presence only, and old surveys covered other places, so the comparison shows where Zostera was recorded, not a balance of losses.
- **Estonia in then and now.** The two sides cannot be compared there. Of the 165 GBIF records of *Zostera marina* from Estonia before 2000, 150 are licensed CC BY-NC (Estonian Naturalists' Society, Estonian University of Life Sciences herbarium) and are not used, and 14 of the other 15 are located only to within about 7 km, above the 5 km limit. HOLAS 3, on the other side, includes HELCOM's model of eelgrass in Estonian waters. Estonia looks empty before 2000 and full today for reasons of data, not of the seabed.
- **Gulf of Bothnia.** Bottom salinity there stays below 6 PSU, so the model finds no Zostera conditions in the Bothnian Sea, the Quark or the Bothnian Bay; the green there is conditions for charophytes, pondweeds and other rooted plants. HOLAS 3 records charophytes in 51,825 1 km cells across these three sub-basins, and 90% of them fall inside that green. That is why the charophyte layer is on by default. The model leaves out sea ice, which scours shallow exposed shores every winter, so there it overstates the conditions.
- **Clean-water scenario.** In the model, Zostera grows at 1–8 m. Wherever salinity allows it, light already reaches 8 m, so clearer water adds seabed for charophytes and other rooted plants, not for Zostera.

## Licences

The data keeps the licences of its sources: see [SOURCES.md](SOURCES.md). The design system submodule is Apache-2.0.
