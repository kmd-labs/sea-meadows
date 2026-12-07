# Sentinel-2 seasonal window and compositing: real-imagery experiment

Status: research note (2026-12-07). Nothing in the app was changed. Every number below was computed from the
imagery and reference data listed here. Scripts: `tools/research/s2_compositing/` (see its README). Full numbers:
`results.json`; tables: `summary_matrix.csv`, `results.csv`, `consistency.csv`, `scenes.csv`. The literature review is in `literature.md`
(written separately).

## 1. Question and design

Which acquisition window and which compositing method give the most reliable **annual** shallow-water product for
exploring Zostera habitats?

| Item | Choice |
|---|---|
| Sites | `puck` (Puck Bay, 34UCF) and `fehmarn` (Fehmarn – Kiel Bight, 32UPF): the project's 20 × 20 km frames (`tools/pipeline/sites.json`). No third site (time). |
| Years | 2024, 2025, 2026: 3 years, so 3 year-pairs per site (6 site-years, 6 pairs in total) |
| Data | Earth Search v1 `sentinel-2-l2a` (Sen2Cor L2A COGs, AWS), every item of the frame's MGRS tile from Jun 1 to Oct 31 with tile cloud < 80 % |
| Resolution | **20 m** for all statistics: B02/B03/B04/B08 from COG overview level 1, B05/B06/B11/SCL native. 1000 × 1000 px per frame |
| Bathymetry | EMODnet DTM `emodnet__mean` via WCS (the same source as `common.site_depth`), bilinear onto the 20 m grid (proj4). The PMTiles basemap was **not** used |
| Windows | A Jun 1–Jul 31 · B Jul 1–Aug 31 · C Aug 1–Sep 30 · D Jul 15–Sep 30 · E Jul 20–Aug 20 (narrow, chosen from data, §2.4) · P = the production cascade (Aug → Sep → Jul 15–31), method A only |
| Methods | A single best scene (current rule) · B best-pixel composite (quality score) · C per-pixel median |

### 1.1 Reflectance and BOA offset
Every item has processing baseline 05.10 or 05.11 and `earthsearch:boa_offset_applied = true`. Deep-water B11 DNs are
6–16, so the −1000 offset is already in the pixel values and reflectance = DN / 10000. The script would apply −1000 if
an item with baseline ≥ 04.00 had the flag set to false (no such item was found). **Caveat:** the same items still declare
`raster:bands offset = −0.1`. A STAC-aware reader that applies scale/offset automatically would subtract 0.1 a second time.

### 1.2 Deduplication: a finding about the current pipeline
`s2_fetch.py` keeps one item per **day**, choosing the highest `_N_` version. In 2025–2026, S2A (extended campaign), S2B and
S2C often image the same tile on the same day from two relative orbits. These are **distinct acquisitions**, not
reprocessed duplicates (e.g. Puck 2025-08-19: S2A 10:05 UTC, 100 % clear shallow zone; S2B 09:55 UTC, frame partly outside the swath).
The per-day rule kept S2B (`_1_`) and dropped the fully clear S2A scene. This experiment deduplicates per acquisition
(platform + sensing minute). Effect on counts: Puck 2025 has 50 items per day vs 60 per acquisition (Jun–Oct); Fehmarn 2025 has 61 per acquisition.
The per-day rule is still applied, unchanged, when reproducing the production pick (window P).

### 1.3 Masks
- **Valid observation** (all methods): SCL ∉ {0, 1, 3, 8, 9, 10, 11}, all composited bands > 0, and > 1 km from SCL 8/9
  components ≥ 1 ha (= `buffered_ok` of the pipeline, sizes converted to 20 m). As in the pipeline, persistent
  "false clouds" (SCL 8/9 in ≥ 30 % of nearly cloud-free scenes) are not used as a buffer source. These were derived here from
  scenes with < 10 % SCL 8/9 (Puck 606 px from 85 scenes, Fehmarn 252 px from 76 scenes), not from the app's chosen scenes.
- **Water**: median NDWI(B03, B08) > 0.15 over clear observations, connected to water deeper than 5 m (as `site_analysis.py`).
- **Shallow zone** (coverage, spread, consistency): water, > 40 m from land, EMODnet depth 0.5–10 m. Puck has 411 520 px and Fehmarn 394 514 px (20 m).
- **Optically deep water** (glint, turbidity, per-scene indicators): depth < 15 m and > 500 m from EMODnet land. Puck has 310 181 px;
  Fehmarn has only 9 015 px (one channel), so Fehmarn deep-water statistics rest on a small area.
- **Scene selection / contrast sets** (bathymetry only, as `common.selection_masks`): bright sand = depth 0.5–3 m and > 300 m
  from land; deep = as above.

### 1.4 Methods
- **A, single best scene.** Rule of `s2_fetch.py` applied inside each window, using a per-acquisition pool with tile cloud < 60 %.
  Eligible scenes have ≥ 80 % clear shallow zone (buffered) and ≥ 50 clear px of both reference sets. Take the 6 clearest, keep those with contrast < 20 and deep
  green > 0.005, and pick the maximum contrast. If none qualify, fall back to ≥ 50 % clear and pick the clearest scene.
- **B, best-pixel.** For each valid observation *i* at pixel *p*:
  `S = min(1, d_cloud/3000 m) · exp(−max(0, ρB11(p) − 0.005)/0.01) · (C_i / C_max,window) · exp(−½((doy − doy_t)/30)²)`
  - `d_cloud` is the distance to the nearest buffered cloud (∞ if the frame has none). Observations within 1 km are already invalid.
  - The B11 term down-weights glint, haze and adjacency over water. Water absorbs strongly at 1.6 µm, so the bottom does not contribute.
  - `C_i` is the scene's bottom contrast (the project metric). If `C_i` is undefined, the window median is used.
  - `doy_t` is Aug 15, clipped to the window.
  - The pixel takes all bands from the observation with the highest S.
- **C, median.** Band-wise median of all valid observations. The bands are not a coherent spectrum.

### 1.5 Metrics
- **Contrast**: p95 green of bright sand / median green of deep water, from the composite (the `s2_fetch.py` metric). These values are
  not identical to the `contrast` in the app's `site.json`, which uses the `site_analysis.py` bright set (the brightest 5 % of multi-year medians) at 10 m.
- **Glint**: median B11 (and B08) over deep water. **Turbidity**: median B04 over deep water. A Nechad-type turbidity is also computed:
  T = A·ρ/(1 − ρ/C), with A = 282.95 FNU and C = 0.23 at 665 nm (Nechad, Ruddick & Neukermans 2009, Proc. SPIE 7473, 74730H, Table 2).
  It is applied to L2A BOA B04, so it is a **proxy**, not calibrated FNU.
- **Residue**: raw SCL 3/8/9/10 share in the zone for the chosen scene (A only; B and C exclude these classes by construction).
  - *Unmasked bright*: share of valid water pixels > 3 m deep and > 100 m from land with B08 > 0.03.
  - *Unmasked dark*: share of deep-water pixels with blue < median − max(4·1.4826·MAD, 0.005).
- **Spread**: per-pixel IQR of green and blue across the valid observations in the window (pixels with n ≥ 3). This is a property of the window pool,
  so it is identical for B and C. For A and B, the median |value − pool median| (green) is also given.
- **Year-to-year consistency**: Pearson r and median |Δ| of green and blue on shallow-zone pixels valid in both years, plus
  the median |ΔRn| where Rn = (G − deep)/(sand − deep) uses each year's own references, as in the app.
- **Separability**: depth-stratified AUC (1 m bins, 1–6 m, ≥ 20 px per class and bin; bins weighted by n_pos·n_neg;
  ≤ 20 000 px per class and bin, deterministic subsample). Score = −reflectance, so AUC > 0.5 means the reference-Zostera pixels are darker.
  - *Fehmarn*: HELCOM HUB Zostera (AA.J1B7 and AA.H1B7) vs. bare photic sand (AA.J3*): `zos_vs_sand`; and vs. every other shallow pixel: `zos_vs_rest`.
  - *Puck*: HOLAS 3 presence cells vs. the rest of the zone (`holas`); survey points vs. background > 100 m away (`points`).

## 2. Results

### 2.1 Scene availability (inventory Jun 1 – Oct 31, tile cloud < 80 %, per acquisition)

| site | year | all | Jun (n/≥50 %/≥80 %) | Jul | Aug | Sep | Oct | primary Jul 15–Sep 30 n/≥50/≥80 |
|---|---|---|---|---|---|---|---|---|
| puck | 2024 | 44 | 9/3/0 | 9/2/0 | 9/5/1 | 9/6/2 | 8/4/2 | 24/12/3 |
| puck | 2025 | 60 | 12/6/2 | 12/3/1 | 15/5/3 | 12/6/2 | 9/2/1 | 36/14/6 |
| puck | 2026 | 56 | 12/7/3 | 8/0/0 | 13/5/2 | 10/3/0 | 13/5/2 | 28/8/2 |
| fehmarn | 2024 | 42 | 8/3/2 | 8/4/2 | 9/6/2 | 10/7/5 | 7/2/2 | 23/17/9 |
| fehmarn | 2025 | 61 | 12/7/4 | 11/7/4 | 15/6/2 | 16/5/3 | 7/1/1 | 37/17/9 |
| fehmarn | 2026 | 62 | 11/6/3 | 13/7/6 | 13/5/4 | 13/7/6 | 12/6/5 | 32/15/12 |

(≥ 50 % / ≥ 80 % = clear shallow zone after the 1 km cloud buffer.) Puck's primary window is thin: 2–6 scenes with ≥ 80 %
clear per year, and none in July 2026. June and October each add 0–5 such scenes per site-year. Note that in Puck one of the
two orbits covers only ~75 % of the frame (21–29 % SCL = 0), which caps those scenes at ~0.6 clear shallow zone.

### 2.2 Reproduction of the production rule (window P)
P picks exactly the scenes the app shows: Puck 2024-08-27, 2025-08-27 and 2026-08-27; Fehmarn 2024-08-06, 2025-08-31
and 2026-08-03. The baseline is therefore reproduced. Its contrast values here (Puck 3.10/3.36/4.20, Fehmarn 5.10/6.99/10.59) are
lower than `site.json` for Puck because of the different bright-sand set and resolution (§1.5). They are comparable across methods within this experiment.

### 2.3 Comparison matrix
Values are medians over the 6 site-years (contrast and AUC per site). Year-to-year r and MAD are means over the 6 year-pairs.
Coverage of the shallow zone was ≥ 0.98 for every combination; the composites reached 1.00, except B/C in window A for Puck 2024 (0.84).

| win | method | scenes (≥50/≥80) | glint B11 | turb B04 | Nechad T | contrast puck | contrast fehm | IQR G | r G | MAD G | r B | MAD B | MAD Rn | AUC zos/sand (fehm) | AUC zos/rest (fehm) | AUC HOLAS (puck) | AUC points (puck) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| P | A (prod.) | – | .0049 | .0095 | 2.82 | 3.36 | 6.99 | – | 0.69 | .0055 | 0.58 | .0077 | 0.053 | 0.69 | 0.58 | 0.54 | 0.47 |
| A Jun–Jul | A | 21.5 (8/3.5) | .0020 | .0038 | 1.09 | 4.09 | 7.68 | .0103 | 0.86 | .0106 | 0.83 | .0095 | 0.052 | 0.68 | 0.53 | 0.77 | 0.52 |
| A | B | | .0020 | .0038 | 1.09 | 3.70 | 4.79 | .0103 | 0.82 | .0078 | 0.68 | .0071 | 0.072 | 0.68 | 0.53 | 0.62 | 0.56 |
| A | C | | .0084 | .0150 | 4.54 | 2.95 | 3.18 | .0103 | 0.88 | .0078 | 0.79 | .0078 | 0.066 | 0.61 | 0.51 | 0.64 | 0.52 |
| B Jul–Aug | A | 23.5 (9/4) | .0019 | .0054 | 1.55 | 3.95 | 7.68 | .0077 | 0.86 | .0047 | 0.77 | .0072 | 0.048 | 0.68 | 0.53 | 0.54 | 0.49 |
| B | B | | .0027 | .0072 | 2.10 | 3.78 | 3.05 | .0077 | 0.81 | .0044 | 0.62 | .0057 | 0.103 | 0.66 | 0.50 | 0.43 | 0.48 |
| B | C | | .0053 | .0118 | 3.54 | 2.92 | 3.54 | .0077 | 0.87 | .0032 | 0.78 | .0028 | 0.072 | 0.60 | 0.53 | 0.71 | 0.47 |
| C Aug–Sep | A | 24.5 (11/5) | .0024 | .0077 | 2.24 | 4.20 | 7.28 | .0076 | 0.74 | .0043 | 0.68 | .0072 | 0.046 | 0.65 | 0.58 | 0.80 | 0.47 |
| C | B | | .0027 | .0075 | 2.18 | 3.78 | 3.04 | .0076 | 0.79 | .0048 | 0.61 | .0065 | 0.089 | 0.67 | 0.50 | 0.43 | 0.48 |
| C | C | | .0046 | .0114 | 3.39 | 3.15 | 3.14 | .0076 | 0.87 | .0029 | 0.81 | .0028 | 0.061 | 0.65 | 0.50 | 0.75 | 0.46 |
| **D Jul 15–Sep** | A | 30 (14.5/7.5) | .0024 | .0071 | 2.07 | 4.20 | 7.68 | .0081 | 0.74 | .0041 | 0.68 | .0061 | 0.047 | 0.68 | 0.53 | 0.80 | 0.47 |
| **D** | B | | .0027 | .0072 | 2.10 | 3.78 | 3.04 | .0081 | 0.82 | .0043 | 0.64 | .0055 | 0.103 | 0.66 | 0.50 | 0.43 | 0.48 |
| **D** | **C** | | .0048 | .0113 | 3.36 | 2.99 | 3.23 | .0081 | **0.88** | **.0029** | **0.82** | **.0026** | 0.065 | 0.65 | 0.49 | 0.74 | 0.47 |
| E Jul 20–Aug 20 | A | 13 (6.5/2.5) | .0043 | .0079 | 2.33 | 3.95 | 5.18 | .0065 | 0.75 | .0059 | 0.67 | .0062 | 0.072 | 0.62 | 0.57 | 0.45 | 0.48 |
| E | B | | .0034 | .0076 | 2.24 | 4.06 | 3.39 | .0065 | 0.80 | .0050 | 0.66 | .0054 | 0.103 | 0.58 | 0.55 | 0.43 | 0.48 |
| E | C | | .0062 | .0120 | 3.58 | 3.04 | 2.84 | .0065 | 0.84 | .0039 | 0.76 | .0031 | 0.103 | 0.61 | 0.56 | 0.62 | 0.47 |

The remaining columns are in `summary_matrix.csv`:
- **Unmasked bright residue** is ≤ 0.0003 everywhere and **unmasked dark residue** is ≤ 0.0004. Neither discriminates between methods.
- **Raw SCL 3/8/9/10** in the zone of the chosen scene is ≤ 0.007 (A).
- **|best − pool median|** (green) is 0.004–0.012.
- **Zostera/sand green ratio** (Fehmarn) is 1.07–1.17. Single scenes give the largest ratio (1.11–1.17); medians give 1.05–1.08.

Year-to-year consistency per site for window D (green r / MAD; pairs 24–25, 24–26, 25–26):
- Puck: A 0.88/0.80/0.85; **C 0.87/0.88/0.81** (MAD 0.0022–0.0044); B 0.82/0.86/0.78.
- Fehmarn: A 0.55/0.49/0.87; **C 0.91/0.90/0.89** (MAD 0.0018–0.0026); B 0.83/0.75/0.86.
- Production P, Fehmarn: 0.46/0.59/0.60.

### 2.4 Narrow window E
Per-scene contrast, normalised by each site-year's median (scenes ≥ 50 % clear), plateaus from mid-July to mid-August.
The best 31-day window starts Jul 13–Jul 24 (median 1.06–1.07, against 0.85 in early June). E (Jul 20–Aug 20) was chosen from the same
data, so its scores are optimistic. Even so, it did **not** come out better than the long windows. It has half as many scenes (median 13),
lower year-to-year consistency, and lower separability.

### 2.5 Quality layers and previews
GeoTIFFs for window D and method B, both sites, all 3 years (30 files) are in `data/work/s2_compositing/geotiff/`, 20 m, UTM EPSG 32634/32632, deflate:
- `obs_count`;
- `best_doy`;
- `cloud_dist_m` (65535 = no cloud ≥ 1 ha in the frame);
- `confidence` = min(n,5)/5 · 1/(1 + (IQR_green/0.01)²), with the spread term set to 0.5 when n < 3;
- `valid_obs_fraction` = valid / observations with data.

The geotiff.js 2.x `writeArrayBuffer` casts values to 8 bit, so a small writer in `lib.mjs` was used. The check
(`geotiff_check.json`): `puck_2024_D_obs_count.tif` reopens with origin (332560, 6075380), 20 m pixels, EPSG 32634, and 0 pixels differing from the source.
Composite reflectances for every window and method are cached in `data/work/s2_compositing/<site>/composites/`.

Previews (`preview_<site>_2025_<window>_<method>.png`, 40 m, stretch (ρ/0.085)^0.6 identical for all, land grey,
magenta = inland water not composited) are provided for windows D, A and P. Visually:
- **best-pixel** shows seams and patchwork between source scenes (e.g. Fehmarn SE corner);
- **median** is seamless but slightly hazier and lower in contrast;
- **single scenes** are the crispest.

## 3. Per-scene water-quality and bloom indicators (all proxies)

`scenes.csv` and `results.json → sites.<site>.per_scene` hold one row for each of the 267 scenes with bands read
(Jun–Sep with ≥ 5 % buffered-clear sea, plus October scenes with ≥ 30 % clear water). Each row has the date, sun zenith and tile cloud, and the following, separately for deep water and the shallow zone:
- SCL shares (3, 8/9, 10);
- medians of B02–B11;
- B11 and B08 glint proxies;
- B04 and Nechad-T turbidity proxies;
- NDCI = (B05 − B04)/(B05 + B04) (Mishra & Mishra 2012);
- MCI-type peak height B05 − [B04 + (B06 − B04)·(705 − 665)/(740 − 665)];
- surface-accumulation flags: share of B08 > B04, and share of FAI-like B08 − [B04 + (B11 − B04)·(842 − 665)/(1610 − 665)] > 0;
- bottom contrast;
- per-scene separability AUCs.

Sen2Cor is not a water-specific atmospheric correction, so none of these are calibrated concentrations.

**Do the indicators line up with low contrast?** Yes, strongly. This uses Spearman ρ across scenes with ≥ 50 % clear shallow zone (Puck n = 62, Fehmarn n = 77), Puck / Fehmarn:
- deep B04: −0.87 / −0.89;
- deep B08: −0.79 / −0.85;
- deep B11: −0.65 / −0.70;
- NDCI: −0.67 / −0.55;
- MCI: −0.58 / −0.37;
- scum flags: −0.04 to −0.18;
- sun zenith: +0.29 / +0.42 (later season = higher contrast);
- day of year: +0.26 / +0.44.

Grouped by contrast (< 0.8×, 0.8–1.2×, ≥ 1.2× site median), median deep B04 is 0.023 / 0.011 / 0.006 (Puck) and 0.021 / 0.013 / 0.006 (Fehmarn).
The matching B11 values are 0.013 / 0.003 / 0.002 and 0.014 / 0.007 / 0.002. NDCI rises from about −0.13 to about 0.0. Part of the B04 link is built in, because the contrast denominator is deep-water
green, which co-varies with deep red.

**Why does a clear-sky scene still show no bottom?** The ≥ 80 %-clear scenes with contrast < 0.8× median fall into two groups:
1. **Turbid or bright water column**: deep B04 0.016–0.046 (2–6× the clear-water level) with modest B11. Examples: Fehmarn 2024-09-07, -20, -22; Puck 2025-07-20, 2025-09-08.
   This is the commonest cause. NDCI near 0 in several of these (Puck 2025-06-13/20, Fehmarn 2025-06-12/16, 2026-06-24) is consistent with phytoplankton, but NDCI cannot separate it from mineral particles here.
2. **Surface or atmosphere**: elevated B11 (≥ 0.015) together with B08 ≈ B04 over most of the deep water. Examples: Puck 2024-06-30 (B11 0.043, 56 % NIR > red); Fehmarn 2025-06-09 (two scenes, B11 0.019–0.028, 88–90 % NIR > red).
   Elevated B11 means glint, thin haze or adjacency rather than surface scum. With B11 raised, the "scum" flags do not indicate cyanobacterial accumulation; they are not specific.

**Do the indicators line up with poor separability?** Hardly. |ρ| ≤ 0.30 for every indicator against the HOLAS AUC
(both sites), the HUB zos_vs_sand AUC (Fehmarn, |ρ| ≤ 0.16) and the point AUC (Puck, |ρ| ≤ 0.19). High-contrast scenes can separate
badly. Examples:
- Fehmarn 2026-09-22 (contrast 8.7 / 10.1, AUC zos/sand 0.49–0.50);
- Fehmarn 2026-07-14 S2B: contrast **14.2**, deep B04 0.0006 and NDCI +0.30. A near-zero deep red is an atmospheric over-correction signature. Its high contrast is an artefact of a too-dark deep reference, yet the max-contrast rule picks this scene for windows A and B in 2026.

**Conclusion for a bloom-aware score:** deep-water B04 (or Nechad T) and B11 are good *scene screens*. They predict which
scenes hide the bottom. They do not predict which scenes separate Zostera from sand. A score should reject turbid and hazy
scenes, and it must also reject implausibly dark deep water (e.g. deep B04 < 0.002, or NDCI > 0.2 with B04 ≈ 0), rather than reward contrast without limit.

## 4. Validation data: what they can and cannot show

- **Fehmarn, HELCOM HUB (EMODnet WFS `helcomhub_maps_full`).** All 129 polygons in the frame come from map DE005001 (IOW, det_date 2023-12-21), with
  `det_mthd = "NA"` and `sum_conf = 0`. The attributes do not say which polygons were surveyed and which were modelled. In the zone there are 74 808
  Zostera px (58 451 at 1–6 m) but only 5 983 AA.J3 bare-sand px at 1–6 m. `seagrass_eov_poly_2025` re-publishes exactly the same 24 DE005001 Zostera
  polygons (100 % pixel overlap), so it is **not independent**; `seagrass_eov_points_2025` has no points here.
- **Puck, HOLAS 3 cells** (app layer `zostera_now.geojson`). Presence covers 86 % of the shallow zone (353 027 vs 58 493 px), at 1 km cell
  scale. The AUC mostly measures whether the uncovered outer and deeper strips are brighter. It cannot validate meadow outlines.
- **Puck, GBIF.** With the project's licence filter (CC0 / CC BY), the 127 records all fall in **one 20 m pixel** (DOME/ICES and
  Polish monitoring stations share one coordinate). That is why `validation.json` lists all of them as "in_deep". A research-only check
  adds the CC BY-NC "MIR-PIB … Zostera project 2010–2014" records: 335 records in 207 pixels, 171 shallow-zone pixels at 1–6 m. Only aggregate AUCs are reported and the points are not redistributed.
  These are presence-only records, 10–16 years older than the imagery, with no stated uncertainty. AUC ≈ 0.47–0.56 for every method, i.e. no separation.
- **Denmark, NOVANA** transects: not publicly available (verified earlier). Not simulated.
- Per-pixel AUCs treat 20 m pixels as independent, which they are not. Differences of a few hundredths are within noise.

## 5. Interpretation (separate from the measurements)

1. **Window.** Long windows (D Jul 15–Sep 30, or C Aug–Sep) beat short ones. They give the most clear scenes
   (D: median 7.5 with ≥ 80 % clear shallow zone, vs 2.5 in E), the best year-to-year consistency, and equal or better separability.
   June–July (A) has the clearest water (lowest B04 and B11) and high single-scene contrast, but more spread
   (IQR 0.010) and the highest year-to-year MAD. It also falls before peak Zostera biomass (see literature.md). The narrow,
   contrast-optimised window E did not pay off. Recommendation: **window D**, with June and October counted only as fallbacks.
2. **Method.**
   - **Per-pixel median** (C) is the most *reproducible* annual product. In window D, green r is 0.88 and blue r 0.82, with MAD about 0.003. That is roughly twice as stable as the single scene, and Fehmarn improves from r ≈ 0.5–0.6 to ≈ 0.9.
   - It separates the HUB Zostera polygons about as well as the best single scenes (0.65 vs 0.68 at Fehmarn), and HOLAS cells about as well (0.74 vs 0.80 at Puck).
   - Its cost is lower bottom contrast (≈ 3 vs 4–8) and higher deep-water B04 and B11, because hazy and turbid observations contribute.
3. **Single best scene** (A, current) gives the crispest picture and the highest contrast, partly by construction: it is selected on
   that metric. It is the least stable from year to year, and it is vulnerable to over-correction artefacts (Fehmarn 2026-07-14).
   The production pick P had the weakest consistency of all (r G 0.69, r B 0.58) and only middling separability.
4. **Best-pixel** (B, as defined) is **not recommended**. Its Fehmarn Zostera/sand AUC is on a par with the others (0.66–0.68; it is the highest in window C,
   0.67 vs 0.65). But it gave the lowest Puck HOLAS AUC (0.43), the lowest blue consistency and the largest |ΔRn|, and it shows seams. Mixing dates per pixel breaks the scene-wise normalisation the app relies on (Rn).
5. A visually clearer image is not a better map. Contrast correlates strongly with water-column proxies, but almost not
   at all with separability. A quality-screened median, which drops scenes with high deep B04/B11 or implausibly dark deep water before taking the median, is the natural next test.
   It was not run here.

## 6. Failures, limits and caveats

- **Sample size is very small**: 2 sites × 3 years (6 composites per cell; 6 year-pairs). The AUCs rest on one
  partly-modelled reference map (Fehmarn) and one coarse layer (Puck). No significance tests were run, and the AUC differences between A and C are small.
- **Not computed:**
  - Zostera-vs-sand AUC and the sand contrast for Puck (no polygon reference);
  - point-based AUC for Fehmarn (0 usable GBIF points);
  - a third site;
  - 10 m statistics (previews only at 40 m, from 20 m data).
- The 10 m bands were read from the producer's COG overviews, whose resampling method is not documented in the items.
- Deep-water statistics at Fehmarn come from only 9 015 px.
- The false-cloud mask and the scene pool differ slightly from the app (per-acquisition dedupe, all-scene false clouds), yet the production picks still matched.
- Window E and the best-pixel score parameters were set by hand, and E with knowledge of the data.
- Turbidity, NDCI, MCI, FAI and the scum flags are computed on Sen2Cor BOA reflectance, which keeps sky glint over water: they are proxies only.

## 7. Files

- Scripts: `tools/research/s2_compositing/{lib,01_inventory,02_fetch_bands,03_validation,04_analyze,05_outputs}.mjs`, `README.md`, `package.json`
- Results: `docs/research/s2-compositing/`:
  - `results.json`: everything, with the exact item IDs and dates of every composite and the inventory;
  - `results.csv`, `summary_matrix.csv`, `consistency.csv`, `scenes.csv`, `geotiff_check.json`;
  - 14 preview PNGs.
- Caches and rasters: `data/work/s2_compositing/` (git-ignored). This holds band and SCL caches, composites, and `geotiff/` (30 quality-layer GeoTIFFs).
