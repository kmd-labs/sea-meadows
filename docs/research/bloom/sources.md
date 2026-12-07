# Bloom, phytoplankton and turbidity context for the Sea Meadows frames: data sources

Research note, 2026-12-07. Purpose: find datasets that can stop cyanobacteria blooms, phytoplankton and turbidity being read as seagrass change in the ten 20 × 20 km Sentinel-2 frames (`tools/pipeline/sites.json`). Every access test below was run from this machine (Windows, Node.js, curl, no Python) **without an account or credentials**. A value is reported only if it was seen in a downloaded file, a service response or a document. Anything else is marked "not verified".

Test downloads: `data/work/bloom/` (git-ignored, about 30 MB in all). Helper scripts: `tools/research/bloom/` (own `package.json`; npm packages h5wasm, netcdfjs, numcodecs, geotiff, fflate, pdfjs-dist).

## 1. Summary table

| # | Dataset (producer) | Resolution | Time coverage | Key variables | Anonymous access tested |
|---|---|---|---|---|---|
| A1 | CMEMS `OCEANCOLOUR_BAL_BGC_L3_MY_009_133`, OLCI datasets (CNR) | 300 m, daily | 2016-04-26 → 2026-11-28 (STAC) | CHL, PFTs, **CYANOBLOOM**, QI_CHL, KD490, RRS 400–865, ADG/APH/BBP443 | **Yes**: STAC, native S3 listing, ARCO Zarr chunks, WMTS GetTile and GetFeatureInfo |
| A2 | Same product, multi-sensor datasets (CNR on ESA OC-CCI v6) | ~1 km, daily | 1997-09-04 → 2026-09-30 | CHL, PFTs, CYANOBLOOM, KD490, RRS412–665, POC/DOC | **Yes**: STAC, native S3 listing (file sizes seen). ARCO works the same way (same bucket family) |
| A3 | CMEMS `OCEANCOLOUR_BAL_BGC_L3_NRT_009_131` (CNR) | 300 m, daily | 2023-04-18 → present (plankton from 2024-11-14) | as A1 | STAC yes. Data not fetched; same S3/ARCO pattern |
| A4 | CMEMS `OCEANCOLOUR_BAL_BGC_L4_MY_009_134` (CNR) | 300 m (2016→) and 1 km (1997→), monthly | to 2026-10 (OLCI), 2026-08 (multi) | CHL, CHL_count, CHL_error; PP 4 km | STAC yes. Data not fetched |
| A5 | CMEMS `OCEANCOLOUR_BAL_BGC_L4_NRT_009_132` (CNR) | 300 m, monthly | dataset 2024-08 → 2026-11 | CHL, count, error | STAC yes |
| A6 | CMEMS **HR-OC** `OCEANCOLOUR_BAL_BGC_HR_L3_NRT_009_202` (Brockmann Consult, RBINS, VITO), **from Sentinel-2 MSI** | ~100 m (0.000926° × 0.001747°), daily, 20 km coastal strip | 2020-01-01 → present | TUR (FNU), SPM (g m⁻³), CHL; RRS/BBP mosaic only from 2025-10 | **Yes**: ARCO Zarr chunks read for Puck Bay 2022 and 2025 |
| A7 | CMEMS HR-OC `OCEANCOLOUR_BAL_BGC_HR_L4_NRT_009_208` | ~100 m, daily gap-filled and monthly | daily 2020-01-08 →; monthly mosaic from 2025-11 | TUR, SPM, CHL (+count, error) | STAC yes. Data not fetched |
| B | CMEMS `OMI_HEALTH_BLOOM_BALTIC_spatiotemporal_coverage` (CNR) | **none: one number per year for the whole Baltic** | 1998–2025 (release 202611) | SURFACE_, SUBSURFACE_, CONCURRENT_CYANOBLOOM (day·km²) | **Yes**: NetCDF-4 downloaded and read |
| C1 | SMHI algae open data (BAWS successor) | **PNG maps only**, no georeferencing | daily, 2002 → 2026 (summers) | daily bloom map, 7-day count map (0–7 days), English/Swedish text | **Yes**: API, PNG and text downloaded |
| C2 | SYKE `EO_SEASONAL_ALGAE` yearly composite | 0.00333° (~370 × 210 m) | 2003 → 2025 (time axis to 2026-01-01) | AlgaeIndex 1 No, 2 Potential, 3 Likely, 4 Evident (maximum Jun–Aug) | **Yes**: WCS 2.0.1 GetCoverage GeoTIFF for all ten frames |
| C3 | SYKE `EO_MR_OLCI_ALGAE` daily | 0.002695° (~300 m) | 2017-06-20 → 2026-10-01 (886 time steps) | algae_index | DescribeCoverage yes. Extent 13.52–28.85 E, 54.36–63.24 N: **misses Fehmarn, Horsens, Læsø, Øresund, Falsterbo** |
| C4 | SYKE `EO_HR_WQ_S2_ALGAE`, `_S2_TURB`, `_S2_SDT`, `_S2_CDOM` (Sentinel-2 at 60 m, EPSG:3067) | 60 m | S2_ALGAE 2017-07-23 → 2026-09-29 (417 dates); S2_TURB 2016-08-24 → 2026-11-02 (997 dates) | algae index, turbidity, Secchi (SDT), CDOM | DescribeCoverage yes. GetCoverage not tested. Extent Finnish waters (S2_ALGAE y ≥ 6 597 178 m, about 59.5 N or further north) |
| D | Sentinel-2 indicators from the L2A scenes (NDCI, MCI, FAI, Rrs thresholds, Nechad turbidity) | 10–60 m | per scene | derived | n/a (computed in the pipeline) |
| E1 | EMODnet Chemistry ERDDAP `EUT_BALTIC_PROFILES` / `_TIMESERIES` | stations | 1902-08-05 → 2024-08-24 | chlorophyll-a, nutrients, O₂, Secchi QV fields | **Yes**: tabledap CSV queried |
| E2 | SMHI SHARK (`shark.smhi.se/api`) | stations | 1902 → 2025 | Secchi (`secchi_depth_m`), chlorophyll (own data type from 1985) | **Yes**: `/api/options` and one dataset zip downloaded |
| E3 | ICES DOME / HELCOM COMBINE; CMEMS `INSITU_BAL_PHYBGCWAV_DISCRETE_MYNRT_013_032` | stations | — | — | Not tested (STAC metadata only for the CMEMS one) |

Licence for all CMEMS rows: Copernicus Marine Service Commitments and Licence (free, open, attribution needed). File attribute `credit = "E.U. Copernicus Marine Service Information"`. STAC licence field: "proprietary", linking to <https://marine.copernicus.eu/user-corner/service-commitments-and-licence>.

## 2. Key findings first

1. **CMEMS Baltic ocean-colour data can be read anonymously over plain HTTPS.** No toolbox or login is needed for the STAC catalogue, native NetCDF files on S3 (listing included), ARCO Zarr chunks or WMTS. Only the `copernicusmarine` toolbox (a standalone `copernicusmarine.exe`, 100 MB, v2.5.2 of 2026-11-25, exists) and the web subsetter ask for a free account. That was not tested. The old OPeNDAP/MOTU hosts (`my.cmems-du.eu`, `nrt.cmems-du.eu`) are **dead**: they now return a domain-parking page ("Domain Intercepted by 301Domains"). Do not use them.
2. **The CMEMS `CYANOBLOOM` flag is unusable inside the shallow parts of our frames.** It is a fixed threshold on Rrs(555) > 4.25·10⁻³ sr⁻¹ ("subsurface") and Rrs(670) > 1.22·10⁻³ sr⁻¹ ("surface") (Kahru et al. 2007, as cited in the CMEMS QUID). In Puck Bay, 1–12 June 2018 (before the cyanobacteria season), the 300 m OLCI flag was > 0 on almost 100% of observations along the inner side of the Hel peninsula, in the inner Puck Lagoon and along the western shore. Over the deeper central bay it was near 0. The flag follows the shallow sandy seabed (bright bottom) and land adjacency, not blooms. The same applies to CHL in those pixels. Use these products **only from optically deep pixels** (for example deeper than ~10 m or deeper than 2–3 × Secchi depth), as context for each frame.
3. **The HR-OC Sentinel-2 product (100 m TUR/SPM/CHL, 2020→) also reads bright shallow bottom as turbidity in older data.** On 2022-08-13 the Ryf Mew shoal in Puck Bay appears as a line of TUR up to ~70 FNU (frame median 2.4 FNU). In the 2025 data the same shoal and the Hel shallows are **masked** (no data). This is consistent with the "static bottom-reflection mask" described in the QUID (introduced in issue 2.0, June 2022). It means HR-OC gives **no values over the seagrass shallows themselves** in recent years, and possibly wrong values in older years. Its TUR has **no Baltic in-situ validation** (QUID: "ARC, BAL and BLK regions are not present in this TUR match up analysis due to the scarcity of suitable in situ records").
4. **The bloom OMI (B) is not a map.** It is 28 basin-wide annual totals, so it cannot give bloom cover per frame. For coverage per frame per year use either (a) the daily per-pixel `CYANOBLOOM` from A1/A2, aggregated over Jun–Sep for each frame's offshore water, or (b) SYKE `EO_SEASONAL_ALGAE` (C2). Both have coastal gaps or false positives near the coast.

## 3. Datasets in detail

### A. Copernicus Marine Baltic ocean colour

**Discovery (anonymous, worked):**
- Catalogue: `https://stac.marine.copernicus.eu/metadata/catalog.stac.json`
- Product: `https://stac.marine.copernicus.eu/metadata/{PRODUCT_ID}/product.stac.json`
- Dataset item, with all asset URLs, variables and chunk layout: `https://stac.marine.copernicus.eu/metadata/{PRODUCT_ID}/{DATASET_ID_VERSION}/dataset.stac.json`
- Script: `tools/research/bloom/stac_items.mjs`. Item JSONs are saved in `data/work/bloom/cmems_stac/items/`.

#### A1/A2. `OCEANCOLOUR_BAL_BGC_L3_MY_009_133` — DOI 10.48670/moi-00296

- Producer: CNR (Rome, Italy). Daily L3.
- Datasets (STAC item IDs, version suffix included):
  - `cmems_obs-oc_bal_bgc-plankton_my_l3-olci-300m_P1D-m_202506`: CHL, CRYPTO, CYANOBLOOM, DIATO, DINO, GREEN, MICRO, NANO, PICO, PROKAR, QI_CHL, SENSORMASK. 2016-04-26 → 2026-11-28. Grid step 0.005319° lon × 0.002695° lat.
  - `cmems_obs-oc_bal_bgc-plankton_my_l3-multi-1km_P1D_202411`: CHL, PFTs, CYANOBLOOM. 1997-09-04 → 2026-09-30. Grid step 0.01772° × 0.01099°.
  - `cmems_obs-oc_bal_bgc-transp_my_l3-olci-300m_P1D_202211`: KD490, QI_KD490, SENSORMASK. Also `…-transp_my_l3-multi-1km_P1D_202207`: KD490.
  - `cmems_obs-oc_bal_bgc-reflectance_my_l3-olci-300m_P1D_202211`: RRS400 … RRS865, with QI per band. Also `…-reflectance_my_l3-multi-1km_P1D_202207`: RRS412, 443, 490, 510, 560, 665.
  - `cmems_obs-oc_bal_bgc-optics_my_l3-olci-300m_P1D_202211`: ADG443, APH443, BBP443 (QAA).
  - `cmems_obs-oc_bal_bgc-car_my_l3-multi-1km_P1D-m_202611`: POC, DOC.
- Sensors:
  - "multi": SeaWiFS, MODIS, MERIS, VIIRS, OLCI-A, merged by PML with an OC-CCI v6 configuration at 1 km.
  - "olci": OLCI-A and OLCI-B, with **POLYMER v4.14** atmospheric correction. The QUID says the EUMETSAT standard OLCI Rrs performed poorly in the CDOM-dominated Baltic, and POLYMER was chosen because it "never retrieved negative reflectance values in the 400–490 nm spectral range".
- CHL algorithm: an ensemble of MLP neural networks trained on BiOMaP in-situ data (Brando et al. 2021). Rrs are band-shifted to SeaWiFS bands with a modified QAA. The newest version (CDF ensemble) weights the networks by Mahalanobis distance.
- CYANOBLOOM attribute in the Zarr: "Subsurface bloom=1; Surface bloom=2 … 0 (no summer bloom detected) and 3 (both …). Derived from RRS(550 nm and 670 nm) as in Brando et al., 2021".
- QI_CHL: `(log(Daily) − ClimatologyMedian)/ClimatologySD`, valid range −5 to 5.
- **Accuracy** (QUID 009-131to134, issue 3.0, 28 May 2026, Table 11; new CDF ensemble, statistics in log space):
  - OLCI: r² 0.324, RMSD 0.271, bias −0.071, APD 51.2%, N = 460.
  - Multi-sensor: r² 0.312, RMSD 0.375, APD 66.1%, N = 2070.
  - PFTs are weaker (r² 0.15–0.41, Table 12).
  - Rrs bias: OLCI shows a positive bias of 1–6·10⁻⁴ sr⁻¹ across the spectrum. OC-CCI shows 2–6·10⁻⁵ sr⁻¹ at 412–510 nm and ~6·10⁻⁵ sr⁻¹ at 560/665 nm.
  - KD490 algorithm and its validation: not found in the QUID text extracted. Not verified.
- Known limits:
  - CDOM-rich water. CHL is weakly constrained (r² ~0.3).
  - Coastal adjacency and bottom effects are not flagged; see the Puck Bay test below.
- **Native files.** Anonymous S3 listing works:
  `https://s3.waw3-1.cloudferro.com/mdl-native-15/?list-type=2&prefix=native/OCEANCOLOUR_BAL_BGC_L3_MY_009_133/cmems_obs-oc_bal_bgc-plankton_my_l3-olci-300m_P1D-m_202506/2021/&max-keys=20`
  - Files are named `native/…/YYYY/MM/YYYYMMDD_cmems_obs-oc_bal_bgc-plankton_my_l3-olci-300m_P1D.nc`.
  - Sizes seen: 2.3–36 MB per day (OLCI 300 m plankton); 3.3–4.7 MB (multi 1 km plankton); 11–13 MB (OLCI transparency).
  - Whole daily files were not downloaded. Zarr is cheaper.
- **ARCO Zarr (v2, Blosc-LZ4)**: anonymous, worked.
  - `.zmetadata`: `https://s3.waw3-1.cloudferro.com/mdl-arco-geo-052/arco/OCEANCOLOUR_BAL_BGC_L3_MY_009_133/cmems_obs-oc_bal_bgc-plankton_my_l3-olci-300m_P1D-m_202506/geoChunked.zarr/.zmetadata`
  - Chunks: `…/geoChunked.zarr/{VAR}/{t}.{y}.{x}`. Chunk shape [264 time, 64 lat, 64 lon]. Fill −999. Time is "seconds since 1981-01-01".
  - `zarr.json` returns 403 (Zarr v3 is not used).
  - A whole summer (122 days) of CYANOBLOOM over Puck Bay took **10 chunks, 1.66 MB**. CHL took 5.4 MB.
  - Script: `tools/research/bloom/zarr_subset.mjs` (fetch + numcodecs Blosc).
- **WMTS**: anonymous, worked.
  - GetCapabilities: `https://wmts.marine.copernicus.eu/teroWmts/OCEANCOLOUR_BAL_BGC_L3_MY_009_133/cmems_obs-oc_bal_bgc-plankton_my_l3-olci-300m_P1D-m_202506?service=WMTS&request=GetCapabilities` (KVP only; EPSG:3857 and 4326; time `2016-04-26/2026-11-28/P1D`).
  - Tile (PNG, 36 KB, shows the Hel peninsula): `https://wmts.marine.copernicus.eu/teroWmts?SERVICE=WMTS&VERSION=1.0.0&REQUEST=GetTile&LAYER=OCEANCOLOUR_BAL_BGC_L3_MY_009_133/cmems_obs-oc_bal_bgc-plankton_my_l3-olci-300m_P1D-m_202506/CHL&STYLE=cmap:algae,logScale&TILEMATRIXSET=EPSG:3857&TILEMATRIX=9&TILEROW=162&TILECOL=282&FORMAT=image/png&TIME=2018-07-24T00:00:00Z`
  - GetFeatureInfo (JSON): `…&REQUEST=GetFeatureInfo&LAYER=…/CYANOBLOOM&STYLE=&TILEMATRIXSET=EPSG:3857&TILEMATRIX=9&TILEROW=162&TILECOL=282&I=150&J=90&INFOFORMAT=application/json&TIME=2018-07-24T00:00:00Z`
  - Values returned:
    - 54.8358 N, 18.6941 E (open sea north of Hel): CHL 2.127 mg m⁻³, CYANOBLOOM 3.
    - 54.6741 N, 18.5824 E (Puck Bay): CHL 3.168, CYANOBLOOM 0.
    - Note: the GeoJSON `coordinates` are given as [lat, lon].
- **Puck Bay test, 2018** (`data/work/bloom/arco_plankton_olci/puck_*_2018.json`):
  - 84 of 122 days (Jun–Sep) had valid pixels.
  - On 2018-07-24, 2124 of 2962 valid pixels were class 3 (the big 2018 bloom).
  - Already on 2018-06-01, 393 pixels were class 3 and 515 were class 1, located along the shallow shores (ASCII map from `ascii_freq.mjs`).
  - Daily median CHL in the frame was 1.8–7.2 mg m⁻³, with maxima up to 70 mg m⁻³ at the coast.

#### A3–A5. NRT and L4

- `OCEANCOLOUR_BAL_BGC_L3_NRT_009_131` (DOI 10.48670/moi-00294): OLCI 300 m daily, the same variable families as A1 plus optics. Datasets start in 2023-04 (plankton from 2024-11-14).
- `OCEANCOLOUR_BAL_BGC_L4_MY_009_134` (DOI 10.48670/moi-00308): monthly CHL with CHL_count and CHL_error.
  - `…plankton_my_l4-olci-300m_P1M-m_202506`: 2016-04 → 2026-10.
  - `…plankton_my_l4-multi-1km_P1M_202411`: 1997-09 → 2026-08.
  - PP at 4 km, daily and monthly.
- `OCEANCOLOUR_BAL_BGC_L4_NRT_009_132` (DOI 10.48670/moi-00295): monthly OLCI CHL.
- No monthly KD490 product was found for the Baltic. Monthly turbidity context must come from the daily L3 KD490 (averaged by us) or from HR-OC L4.

#### A6/A7. HR-OC, Sentinel-2 based — DOI 10.48670/moi-00079 (L3), 10.48670/moi-00080 (L4)

- Producers: Brockmann Consult, RBINS, VITO. History attribute: "Calvalus 2.21 mosaic generation; Acolite 20210203; C2RCC 8.0cv; Idepix 8.0cv".
- Coverage: a 20 km coastal strip (plus 2 km inland).
- Daily mosaic `cmems_obs_oc_bal_bgc_tur-spm-chl_nrt_l3-hr-mosaic_P1D-m_202107`: TUR, SPM, CHL, 2020-01-01 → present.
  - Zarr: `https://s3.waw3-1.cloudferro.com/mdl-arco-geo-042/arco/OCEANCOLOUR_BAL_BGC_HR_L3_NRT_009_202/cmems_obs_oc_bal_bgc_tur-spm-chl_nrt_l3-hr-mosaic_P1D-m_202107/geoChunked.zarr`
  - Chunks [244, 64, 64]; fill NaN; time is "seconds since 2000-01-01".
- Older non-mosaic datasets (`…_geophy_nrt_l3-hr_P1D-m_202105` etc.) carry no ARCO assets, only a `native` link.
- **Algorithms** (QUID 009-201to212, issue 4.0, May 2025):
  - SPM and TUR: Nechad et al. (2010), `X = A·ρw / (1 − ρw/C)` with ρw = π·Rrs and B = 0, using Novoa et al. (2017) switching between 665 and 865 nm.
  - S2A/S2B coefficients: SPM 665 nm A = 355.85, C = 0.1725; SPM 865 nm A = 2971.93, C = 0.2115; TUR 665 nm A = 610.94, C = 0.2324; TUR 865 nm A = 3030.32, C = 0.2115.
  - CHL: OC3 blended with Gons (Lavigne et al. 2021). Quality rules: do not use Gons if ρ(665) < 0.00355 or Gons CHL < 5. Do not use OC3 if ρ(560) > 0.31·(ρ560/ρ492) − 1.69. "in waters with a turbidity level of approximately 10 FNU or higher, no CHL < 5 μg/L can be detected".
  - Bottom-reflection mask: static, from a blue/green ratio plus VNIR thresholds, applied only in clear-water regions.
- **Validation in the Baltic**:
  - CHL: r² 0.24, N = 193 (Table of matchups, "CHL TGC BAL WQ").
  - TUR and SPM: none in the Baltic.
  - Known artefacts: glint striping and a "chlorophyll-a concentration occasionally increases towards the eastern part of tiles … (i.e., in BAL)".
- **Puck Bay tests**:
  - 2022 Jun–Sep: 29 chunks, 7.0 MB. Many days with 20 000–29 800 of 35 502 pixels valid. Daily median TUR 0.5–2.8 FNU; maxima 50–960 FNU at shoals and coast.
  - 2025 Jul–Aug: 17 chunks, 3.7 MB. Maxima only 18–24 FNU. The shoals were masked (8 599 null pixels on 2025-08-17).
- These are the **same Sentinel-2 overpasses** as our scenes. That makes HR-OC the best match for scene-date water-clarity context over the deeper water of each frame, from 2020 on. Pre-2020 years are not covered.

### B. `OMI_HEALTH_BLOOM_BALTIC_spatiotemporal_coverage` — DOI 10.48670/mds-00366

- Producer: CNR (OC-CNR-ROMA-IT), not SYKE or SMHI. Format NetCDF-4/HDF5. Updated yearly.
- Method (QUID, Brando, Nov 2025):
  - Daily multi-sensor 1 km CYANOBLOOM pixels, flagged with Rrs(555) > 4.25·10⁻³ sr⁻¹ (subsurface) and Rrs(670) > 1.22·10⁻³ sr⁻¹ (surface), "as defined in Kahru et al (2007)".
  - Aggregated over days 161–270 (June–September) and summed over the basin in day·km².
  - "validation statistics for the spatiotemporal coverage … cannot be provided".
- Download (anonymous, worked, 23 004 bytes): `https://s3.waw3-1.cloudferro.com/mdl-native-14/native/OMI_HEALTH_BLOOM_BALTIC_spatiotemporal_coverage/omi_health_bloom_baltic_spatiotemporal_coverage_202611/omi_health_bloom_baltic_spatiotemporal_coverage.nc`
  - An ARCO copy exists: `…/mdl-arco-time-045/…/omi.zarr`.
- Content, read with h5wasm (`tools/research/bloom/h5dump.mjs`):
  - Dimension `time`: 28 values, 1998–2025 ("days since 1950-01-01").
  - Variables `SUBSURFACE_CYANOBLOOM`, `SURFACE_CYANOBLOOM`, `CONCURRENT_CYANOBLOOM` (int32). Source attribute: "CYANOBLOOM flag band in cmems_obs-oc_bal_bgc-plankton_my_l3-multi-1km_P1D".
  - Example, 2018: subsurface 849 530, surface 382 484, concurrent 1 251 711.
  - The unit attribute reads "day·km2·10e6". The QUID figure, however, shows a 2018 stacked total of ~2.5 on a "day·km²·10⁶" axis, which matches the sum 2.48·10⁶. So the stored numbers are **plain day·km²** and the unit attribute is misleading.
- Use for us: a basin-level "bloom year" index only (for example to label 2018 and 2019 as strong bloom years). **It holds no spatial information.**

### C. Cyanobacteria indicators from Sentinel-3 and others

#### C1. SMHI algae situation (BAWS lineage)

- API: `https://opendata-download-algae.smhi.se/api/version/latest/year/{Y}/month/{M}/day/{D}.json`
  - Years 2002–2026 listed.
  - For each day: `Baltic_algae_map_YYYYMMDD.png` (daily bloom map), `Baltic_algae_COMP7_YYYYMMDD.png` (number of bloom days in the past 7 days, classes 1–7), and Swedish/English texts on situation and drift.
  - 2017 days have the map and COMP7 PNGs.
- Tested anonymously:
  - `…/year/2023/month/7/day/20/data/Baltic_algae_COMP7_20230720.png` (600 KB)
  - `…/Baltic_algae_map_20230720.png` (454 KB)
  - `…/Baltic_algae_COMP7_eng_20230720.txt`, which reads: "accumulations of cyanobacteria have been observed several times in the Southwestern Baltic, in the Southern Baltic…".
- Format: rendered Baltic-wide PNG (1400 × 1400) with coastline and legend. **No georeferenced raster** is offered by this API. It would have to be georeferenced by hand and colour-decoded. The PNG resolution is too coarse for 20 km frames.
- Content: surface accumulations only, as interpreted by an analyst. Sensors are not given per map (not verified).
- Licence: SMHI open data, CC BY 4.0 ("Creative Commons Erkännande 4.0 SE"). Credit SMHI as the source and say whether the material was modified.

#### C2–C4. SYKE (Finnish Environment Institute) EO GeoServer — CC BY 4.0

- Credit line from the SYKE metadata page: "Syke data, contains modified Copernicus and USGS/NASA Landsat program -data (year)".
- Endpoints:
  - WMS: `https://geoserver2.ymparisto.fi/geoserver/eo/wms`
  - WCS: `https://geoserver2.ymparisto.fi/geoserver/eo/ows?service=WCS&version=2.0.1&request=GetCapabilities` (both anonymous; capabilities 714–752 KB)
- **C2 `eo__EO_SEASONAL_ALGAE`**
  - Yearly maximum class, June–August. Classes from the legend JSON: 1 No, 2 Potential, 3 Likely, 4 Evident; 0 = no data.
  - Sensors: OLCI throughout; S2 added from 2020 and Landsat 8/9 from 2022 (metadata page).
  - Grid 0.00333°, extent 7.49–30.81 E, 53.50–66.31 N.
  - Request that worked:
    `https://geoserver2.ymparisto.fi/geoserver/eo/ows?service=WCS&version=2.0.1&request=GetCoverage&coverageId=eo__EO_SEASONAL_ALGAE&subset=Lat(54.618,54.804)&subset=Long(18.395,18.716)&subset=time(%222023-01-01T00:00:00.000Z%22)&format=image/tiff`
    The quotes must be URL-encoded; raw quotes give HTTP 400.
  - Results per frame (pixel counts by class; 0 = no data):

| Frame | Results by year |
|---|---|
| puck | 2017: 1 px class 1. 2018: 161 × 3, 184 × 4. 2019: 318 × 3, 371 × 4 **and 2 117 × class 5 (undocumented)**. 2020: 749 × 3. 2021: 169 × 3, 496 × 4. 2022 and 2025: all 0 |
| hanko | 2018: 1925 × 4. 2022: all classes. 2025: 2094 × 4 |
| gryt | 2022 and 2025: classes 2–4 |
| karlskrona | small counts |
| falsterbo | 2022 and 2025: classes 2–3 |
| fehmarn | 2022, 2024, 2025: 26 px only (2022 and 2025 files byte-identical, suspicious) |
| horsens, laeso, oresund, vainameri | all 0 |
| western frames (fehmarn etc.) | 2017–2021: "Unable to read a coverage" |

  - So C2 has **large coastal no-data areas** and no western coverage before ~2022. It cannot give bloom cover for every frame and year.
- **C3 `eo__EO_MR_OLCI_ALGAE`**: daily OLCI algae index from 2017-06-20, ~300 m. Does not reach the Danish, German or Øresund frames. GetCoverage not tested.
- **C4 SYKE Sentinel-2 60 m products** (S2_ALGAE, S2_TURB, S2_SDT, S2_CDOM; plus yearly S2 turbidity p50 2015–2020): EPSG:3067, Finnish waters. Hanko is likely covered and Gryt/Väinameri possibly for TURB (not verified per frame). GetCoverage not tested.
- Also listed in the WCS: `EO_SEASONAL_GEOMEAN_CHLA`, `EO_SEASONAL_TURBIDITY`, MERIS/MODIS algae composites 2003–2016. Not tested.

#### Surface accumulation vs subsurface bloom

- CMEMS and the OMI separate "subsurface" (Rrs555 threshold) from "surface" (Rrs670 threshold), following Kahru et al. (2007) and Hansson & Håkansson (2007).
- SMHI and SYKE products describe **surface** accumulations only.
- No product found flags subsurface blooms in shallow coastal water reliably. The CMEMS "subsurface" class is exactly the one that bright sand triggers (Puck Bay test).

### D. Sentinel-2 indicators for flagging affected observations

The literature subagent planned for this section failed (rate limit). This section is therefore limited to what was verified in documents opened in this session, plus the standard band definitions. **Published thresholds not listed here were not verified.**

| Indicator | S2 L2A form (ρ = BOA reflectance, ≈ π·Rrs over water) | Verified threshold / coefficients | Status |
|---|---|---|---|
| Kahru/BAWS-style Rrs thresholds | B03 (560) and B04 (665) | Rrs(555) > 4.25·10⁻³ sr⁻¹ → ρ(B03) > 0.0134 ("subsurface"). Rrs(670) > 1.22·10⁻³ sr⁻¹ → ρ(B04) > 0.0038 ("surface") (CMEMS QUID, citing Kahru et al. 2007; calibrated for SeaWiFS/MODIS-era open Baltic) | Verified. **Not valid over optically shallow water**: sand bottom exceeds both, as shown above |
| Nechad turbidity (HR-OC) | TUR = A·ρ/(1 − ρ/C) | 665 nm (B04): A = 610.94, C = 0.2324. 865 nm (B8A): A = 3030.32, C = 0.2115. SPM 665: A = 355.85, C = 0.1725 (CMEMS HR-OC QUID Table 2) | Verified. No Baltic TUR validation. Bottom-affected in shallow water |
| Gons CHL usability | ρ(B04) | Gons not applied if ρ(665) < 0.00355 or CHL < 5 mg m⁻³. OC3 not applied if ρ(560) > 0.31·(ρ560/ρ492) − 1.69 (HR-OC QUID Table 3, after Lavigne et al. 2021) | Verified as an algorithm switch, **not** as a bloom threshold |
| NDCI (Mishra & Mishra 2012) | (B05 − B04)/(B05 + B04) | — | Formula standard; thresholds not verified |
| MCI (Gower et al. 2005) | B05 − B04 − (B06 − B04)·(705 − 665)/(740 − 665) (approximate centres) | — | Not verified |
| FAI/AFAI (Hu 2009; Wang & Hu 2016) | B8A − [B04 + (B11 − B04)·(865 − 665)/(1610 − 665)] | — | Not verified |

**Conclusion for D: no validated Sentinel-2 threshold exists in what we checked that separates bloom or turbid observations from bright or vegetated bottom in water shallower than the Secchi depth.**

Recommended practice, not a literature claim:
- (a) Compute NDCI, the B04/B05 red-edge peak, FAI/AFAI, and the Nechad TUR (coefficients above) **over a deep-water reference mask** in each frame (for example depth > 10 m from the EMODnet DTM already in the pipeline).
- (b) Flag a scene when deep-water medians depart from that frame's own clear-season distribution (for example above its 90th percentile). Cross-check with CMEMS OLCI CHL/KD490 and CYANOBLOOM of the same day, taken from deep pixels only.
- (c) A surface scum shows as a positive FAI/NIR signal at the surface even over deep water. Use it as a hard per-pixel mask only where FAI > 0 over pixels known to be deep.

Sen2Cor is a land-oriented atmospheric correction. HR-OC uses ACOLITE/C2RCC and CMEMS uses POLYMER, so absolute thresholds taken from those products will not transfer one-to-one to Sen2Cor reflectance.

Points that are physically sound but need a literature citation (not verified this session):
- High CHL does not hide the bottom by itself: bottom visibility depends on Kd and bottom albedo over the actual depth.
- Lack of a surface scum does not mean clear water: subsurface cyanobacteria, CDOM and resuspension can still be present.

### E. In-situ match-ups

- **EMODnet Chemistry ERDDAP** (anonymous, worked).
  - Datasets `EUT_BALTIC_PROFILES` and `EUT_BALTIC_TIMESERIES`. Time 1902-08-05 → 2024-08-24. Variables include `Water_body_chlorophyll_a` (mg m⁻³) and nutrients.
  - Licence attribute: "Usage is subject to mandatory citation: 'This resource was generated in the framework of EMODnet Chemistry…'".
  - Example (2 309 rows, chlorophyll since 2017 off south-east Sweden):
    `https://erddap.emodnet-chemistry.eu/erddap/tabledap/EUT_BALTIC_PROFILES.csv?time,longitude,latitude,Water_body_chlorophyll_a&longitude%3E=15.4&longitude%3C=17.2&latitude%3E=56&latitude%3C=58.6&time%3E=2017-01-01&Water_body_chlorophyll_a%3E0`
    The `<` and `>` signs must be encoded.
  - Inside the Puck frame (2017→) there are no chlorophyll rows. The nearest stations are in Gdańsk Bay (P104 at 18.79 E, ZN4).
- **SMHI SHARK** (anonymous, worked).
  - `https://shark.smhi.se/api/options` lists 1 372 dataset zips (648 physical-chemical), stations, years 1902–2025, and chlorophyll from 1985.
  - Zip download: `https://shark.smhi.se/api/dataset/download/SHARK_PhysicalChemical_2024_YSB_AMK_version_2024-09-28.zip` (5.9 KB). It contains `shark_data.txt` with a `secchi_depth_m` column (empty in the first rows of that small set).
  - Other endpoints (from the Swagger spec): `/api/sample/table`, `/api/sample/download`, `/api/visit/…`. Not tested.
  - Licence: not verified for SHARK specifically. SMHI open data in general is CC BY 4.0.
  - The `sharkdata.smhi.se` host no longer resolves.
- **ICES DOME / HELCOM COMBINE**, Finnish open data (Vesla) and the CMEMS in-situ product `INSITU_BAL_PHYBGCWAV_DISCRETE_MYNRT_013_032`: not tested. SYKE's WMS lists `VESLA_VHS2_chla_2000-2017_mnths6-9` and `VESLA_VHS2_turb_…` layers (not tested).
- Overall: in-situ match-ups will be sparse inside the 20 km frames. Expect monthly ship visits at a few stations per frame at best (Swedish and Danish frames better served than Puck).

## 4. Recommended route for each frame and year (2017–2026)

**(a) Summer bloom coverage**

- Primary source: the CMEMS daily `CYANOBLOOM` via ARCO Zarr (`zarr_subset.mjs`).
  - OLCI 300 m for 2017–2026 (MY to 2026-11; NRT plankton for recent days).
  - Multi 1 km as a check for consistency.
- Aggregate June–September per frame, **counting only optically deep pixels** (EMODnet depth > 10 m or > 2.5 × HELCOM Secchi), each pixel reported as bloom days / observed days.
- Secondary source: SYKE `EO_SEASONAL_ALGAE` (WCS GeoTIFF) for frames and years where it has data (eastern frames; western ones from ~2022 on).
- The OMI gives one basin-wide index per year.
- SMHI PNGs: visual sanity check only.

**(b) Water-clarity context at scene dates**

- 2020–2026: HR-OC daily TUR/SPM/CHL (100 m, the same S2 overpass) over deep pixels. Mind the bottom mask and missing Baltic TUR validation.
- 2017–2026: CMEMS OLCI L3 daily KD490 and CHL (300 m) on the scene date ±1 day, deep pixels only.
- Monthly: CMEMS L4 monthly CHL (300 m/1 km). Monthly KD490 would be our own average of the daily L3.
- Cost: about 1–7 MB per frame per summer per variable.

## 5. What failed or was not done

- The literature subagent for section D was stopped by a rate limit, so the NDCI/MCI/FAI thresholds were not verified.
- The old CMEMS OPeNDAP/MOTU hosts are dead (parked domain).
- The toolbox and subsetter (login) were not tried, since no credentials were used.
- SYKE WCS returned "Unable to read a coverage" for the western frames in 2017–2021. Puck and Fehmarn had suspicious all-0 or identical years. Class 5 in Puck 2019 is undocumented.
- `sharkdata.smhi.se` does not resolve.
- The EMODnet Puck-frame chlorophyll query returned no rows.
- Not tested: ICES DOME, HELCOM, SatBałtyk (account needed per SOURCES.md), SYKE GetCoverage for the S2 60 m and daily OLCI layers, PDF extraction of the CMEMS PUM.
- WebFetch could not render PDFs page by page (no poppler). Text was extracted with pdfjs-dist (`tools/research/bloom/pdftext.mjs`).

## 6. References

- Brando V.E. et al. (2021) Phytoplankton bloom dynamics in the Baltic Sea using a consistently reprocessed time series of multi-sensor reflectance and novel chlorophyll-a retrievals. *Remote Sensing* 13(16):3071. doi:10.3390/rs13163071
- CMEMS QUID OC Baltic 009-131to134, issue 3.0 (2026): <https://documentation.marine.copernicus.eu/QUID/CMEMS-OC-QUID-009-131to134.pdf>
- CMEMS QUID HR-OC 009-201to212, issue 4.0 (2025): <https://documentation.marine.copernicus.eu/QUID/CMEMS-OC-QUID-009-201to212.pdf>
- CMEMS QUID OMI Bloom Baltic, issue 1.0 (2025): <https://documentation.marine.copernicus.eu/QUID/CMEMS-OC-QUID-HEALTH-BLOOM-baltic.pdf>
- Product DOIs: 10.48670/moi-00296 (L3 MY), 10.48670/moi-00294 (L3 NRT), 10.48670/moi-00308 (L4 MY), 10.48670/moi-00295 (L4 NRT), 10.48670/moi-00079 (HR L3), 10.48670/moi-00080 (HR L4), 10.48670/mds-00366 (OMI bloom)
- Hansson M., Håkansson B. (2007) The Baltic Algae Watch System. *J. Appl. Remote Sens.* 1:011507. doi:10.1117/1.2834769
- Kahru M., Savchuk O., Elmgren R. (2007) Satellite measurements of cyanobacterial bloom frequency in the Baltic Sea. *Mar. Ecol. Prog. Ser.* 343:15–23. doi:10.3354/meps06943
- Kahru M., Elmgren R. (2014) Multidecadal time series of satellite-detected accumulations of cyanobacteria in the Baltic Sea. *Biogeosciences* 11:3619–3633. doi:10.5194/bg-11-3619-2014
- Nechad B., Ruddick K., Park Y. (2010) Calibration and validation of a generic multisensor algorithm for mapping of total suspended matter in turbid waters. *Remote Sens. Environ.* 114:854–866. doi:10.1016/j.rse.2009.11.022
- Novoa S. et al. (2017) Atmospheric corrections and multi-conditional algorithm for multi-sensor remote sensing of suspended particulate matter in low-to-high turbidity levels coastal waters. *Remote Sensing* 9(1):61. doi:10.3390/rs9010061 (DOI not re-checked this session)
- Lavigne H. et al. (2021) Monitoring of high biomass Phaeocystis globosa blooms in the Southern North Sea by in situ and future spaceborne hyperspectral radiometry. *Remote Sens. Environ.* 254:112237. doi:10.1016/j.rse.2020.112237 (DOI not re-checked this session)
- Mishra S., Mishra D.R. (2012) Normalized difference chlorophyll index. *Remote Sens. Environ.* 117:394–406. doi:10.1016/j.rse.2011.10.016 (cited for the formula only)
- Copernicus Marine STAC: <https://stac.marine.copernicus.eu/metadata/catalog.stac.json>. Licence: <https://marine.copernicus.eu/user-corner/service-commitments-and-licence>
- SMHI algae open data: <https://opendata-download-algae.smhi.se/api>. Licence page: <https://www.smhi.se/data/oppna-data/villkor-for-anvandning-1.30622>
- SYKE yearly algae composites: <https://luontotieto.syke.fi/en/aineisto/itameren-vuosittainen-levakooste-sentinel-3-sentinel-2-landsat-8-9-2017-yearly-algae-composites-of-the-baltic-sea-sentinel-3-sentinel-2-landsat-8-9-2017-2/>. GeoServer: <https://geoserver2.ymparisto.fi/geoserver/eo/ows>
- EMODnet Chemistry ERDDAP: <https://erddap.emodnet-chemistry.eu/erddap/>
- SMHI SHARK API: <https://shark.smhi.se/api/docs/>
