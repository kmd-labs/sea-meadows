# Quality-screened annual Sentinel-2 mosaic

Status on 2026-12-07. This is the annual satellite product recommended by the compositing evaluation in `docs/research/s2-compositing/` (`literature.md`, `experiment.md`). It is built by `tools/pipeline/s2_mosaic.mjs` and shown in the yearly analyses as three layers: **Mosaic**, **Observation quality** and **Observation dates**.

Coverage: Puck Bay 2017–2026 and Fehmarn 2024–2026; the app shows only these two sites for now. In 2017 Puck Bay had only 8 usable scenes, none of them good, and in 2021 only one good one; the quality layer shows this as limited visibility or insufficient optical evidence. The test below was run on 2024–2026, before the earlier years were added; adding them changed the persistent false-cloud and water masks slightly. The vegetation, change and meadow-occurrence layers still come from that single-scene analysis (`site_analysis.py`) at every site.

## Method

1. **Scenes.** All Sentinel-2 L2A scenes of the site's MGRS tile from 1 June to 31 October with tile cloud below 80% (Earth Search v1). Duplicate processing versions are removed, but a second acquisition of the same day from the other orbit is kept. Bands are read at 20 m.
2. **Clouds and shadows.** The pipeline's existing rule: SCL classes 0, 1, 3, 8, 9, 10 and 11 are invalid, plus a 1 km buffer around cloud patches of at least 1 ha. Persistent bright objects misread as cloud are excepted.
3. **Screening of every scene.** The indicators are measured over clear, optically deep water (deeper than 3 m and more than 100 m from land). They are compared with the site's own seasonal baseline, the median of the primary-window scenes clear enough to judge.

   | Indicator | Limited from | Unsuitable from | Why |
   | :--- | :--- | :--- | :--- |
   | Clear shallow seabed (0.5–10 m, after the cloud buffer) | < 60% | < 30% | not enough seabed seen |
   | Sun glint or haze, median B11 | ≥ 0.008 | ≥ 0.015 | the experiment: scenes with no visible bottom had B11 ≥ 0.015 |
   | Turbidity or bloom water, median B04 relative to the seasonal median | ≥ 1.5× | ≥ 2.5× | the experiment: low bottom contrast went with deep B04 at 2–6× normal (Spearman −0.87 / −0.89) |
   | Suspect atmospheric correction, deep water darker than | < 0.5× | – | over-corrected scenes win a contrast rule and separate seagrass poorly (experiment) |
   | Chlorophyll proxy, NDCI = (B05 − B04) / (B05 + B04) | outside median ± 2 MAD | – | high: bloom; low: correction suspect |
   | Surface scum, glint or haze: share of deep pixels with B08 > B04 | ≥ 50% | – | – |
   | Clear deep-water pixels | – | < 200 | the water cannot be judged |

   **These thresholds are provisional.** They rest on the experiment's measurements at two sites and three years, not on independent validation. L2A (Sen2Cor) is not a water-specific atmospheric correction, so the indicators are proxies, not concentrations.
4. **Mosaic.**
   - Per pixel, the median of blue, green and red over the good observations of the primary window, 15 July – 30 September.
   - Where a pixel has fewer than three good observations, the median is taken again over its good and limited observations together.
   - Where it still has none, good scenes from June or October fill in. These are marked, and the readout says so.
   - Unsuitable scenes are never used.
5. **Per-pixel layers.**
   - **Observation quality:**
     - *reliable observation*: at least three good observations in the primary window;
     - *limited seabed visibility*: fewer good ones, or limited or out-of-window ones;
     - *insufficient optical evidence*: no usable observation.

     The last class never means absence of seagrass.
   - **Observation dates:** the median date of the observations used, on a ramp from June to October.
   - **Number of observations:** in the pipeline's arrays.
   - `site.json` → `mosaic.years[y]` keeps every scene with its class, the reasons, the indicators and whether it was used.

## Test (2 sites × 3 years, against the plain median of all clear observations of the same window)

| | Screened mosaic | Plain median |
| :--- | :--- | :--- |
| Separability, Fehmarn: HUB Zostera vs bare sand (depth-stratified AUC), 2024 / 2025 / 2026 | 0.66 / 0.69 / 0.62 | 0.65 / 0.66 / 0.60 |
| Separability, Puck: HOLAS 3 presence cells, 2024 / 2025 / 2026 | 0.80 / 0.49 / 0.71 | 0.80 / 0.50 / 0.74 |
| Separability, Fehmarn: HOLAS 3 presence cells | 0.74 / 0.63 / 0.69 | 0.74 / 0.67 / 0.67 |
| Year-to-year r, shallow green (Puck; Fehmarn), 3 pairs | 0.81–0.88; 0.89–0.91 | 0.81–0.88; 0.89–0.92 |
| Year-to-year median absolute difference (Puck) | 0.0023–0.0039 | 0.0022–0.0044 |

Reading the results:
- **No measurable gain in accuracy.** The screened mosaic is as good as the plain median, within the noise of a sample this small. It does better against the German HUB polygons and slightly worse against the coarse HOLAS 3 cells at Puck. It does not claim better classification accuracy.
- **What screening adds is provenance.** Every pixel says how many observations it rests on, when they were taken and how good they were. Scenes with glint, turbid water or an over-corrected atmosphere are left out, so they cannot replace better ones.
- **An earlier version without the over-correction rule** did better at Puck and worse at Fehmarn, so the thresholds remain to be tuned.
- **Raw results:** `docs/research/s2-compositing/mosaic_test_puck.json` and `mosaic_test_fehmarn.json`.

## Limits and next steps

- **No validation against independent field data.** The references are coarse (HOLAS 3, 5 km) or partly modelled (HUB DE005001). NOVANA is not public.
- **20 m resolution:** the mosaic is coarser than the 10 m single-scene images.
- **Remaining sites and years:** run with `cd tools/pipeline && npm install`, then `node --max-old-space-size=8192 s2_mosaic.mjs <site> 2024,2025,2026`. Each site-year downloads about 0.4 GB into `data/work/s2_compositing/`, which is git-ignored.
- **Contextual water-quality data** (Copernicus Marine OLCI chlorophyll, Kd490 and the cyanobacteria flag; see `docs/research/bloom/sources.md`) are not used yet. Their bloom flag also fires on bright shallow seabed, so they can only describe deep water around the frames.
