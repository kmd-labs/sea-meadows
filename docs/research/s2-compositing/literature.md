# Sentinel-2 annual product for Baltic seagrass: literature evidence

Scope: the literature and documentation behind the choice of a new annual Sentinel-2 product for the ten 20×20 km frames. The real-imagery experiment runs separately. Researched 2026-12-06/07.

Evidence labels used throughout:

- **S** = supported. The cited source was opened, as full text unless noted.
- **S-abs** = supported by an abstract or metadata only.
- **H** = hypothesis / needs validation.

The current method is in `tools/pipeline/s2_fetch.py` and `site_analysis.py`:

- one Sentinel-2 L2A scene (Sen2Cor) per year;
- searched in the window Aug 1–31, then Sep 1–30, then Jul 15–31;
- a scene qualifies if at least 80% of the 0.5–10 m shallows stays clear after the SCL cloud mask plus a 1 km buffer;
- among qualifying scenes, the one with the highest green-band contrast (bright-sand p95 / deep-water median) wins.

---

## 1. Kuhwald et al. (2022): what they did and what they recommend

**Citation.** Kuhwald, K., Schneider von Deimling, J., Schubert, P., Oppelt, N. (2022). How can Sentinel-2 contribute to seagrass mapping in shallow, turbid Baltic Sea waters? *Remote Sensing in Ecology and Conservation* 8(3): 328–346. https://doi.org/10.1002/rse2.246.

- Received 18 Aug 2021, accepted 22 Nov 2021, © 2021, so the paper is cited as 2021 (early view) or 2022 (issue).
- Open access, CC BY-NC.
- Code and result GeoTIFFs are on Zenodo, https://doi.org/10.5281/zenodo.5212256 (CC BY 4.0 per the Zenodo record).
- (S, full text read.)

### What they did (S)

| Item | Detail |
| :--- | :--- |
| Area | About 240 km of the Schleswig-Holstein Baltic coast (Flensburg Fjord to Kiel Fjord / Heidkate), Western Baltic. Offshore summer Secchi depth is about 5–6 m. A near-shore turbid zone extends 100 m to 2 km from the coast. Tidal range is negligible. |
| Imagery | **One** Sentinel-2B L1C scene: tile 32UNF, relative orbit 108, processing baseline 02.05, **23 Aug 2017**. They describe it as "acquired during seagrass peak growth" and "mostly cloud-free", chosen as the date closest to a LiDAR bathymetry flight on 1 Sep 2017. The Fig. 1 caption says 23 Aug *2018*; the text and all other captions say 2017. |
| Atmospheric correction | ACOLITE v20210114.0, dark spectrum fitting (DSF), with the optional SWIR sun-glint correction (Harmel et al.). Output is Rrs at 10 m. Thin clouds were masked **manually** "due to insufficient automatic cloud removal". A 3×3 mean filter was applied, and bands B1–B5 (442–704 nm) were used. |
| Water-column correction | Modified Traganos & Reinartz (2017) image-based approach (Maritorena model). R_deep came from a 6.8×3.9 km deep-water polygon. Kd came from a sandy area (805 pixels, 0.8–4.2 m depth) regressed against LiDAR depth. Depth came from a scene-specific single-band (B4) empirical model: R² = 0.75 on calibration; validation R² = 0.87 and RMSE = 0.20 m; it underestimates depths beyond 3.5 m. |
| Reference data | State agency (LLUR) / GEOMAR towed-video transects, summers 2018–2020, along the 4 m contour plus perpendicular lines (1–14 m), giving coverage 0–100%. These were upscaled with 0.2 m summer-2016 orthophotos (LVermGeo SH) into homogeneous polygons of at least 30×30 m. Local experts judged change between 2016 and 2019 negligible. |
| Classifier | Random forest (sklearn) with 5 classes: dense seagrass (>90%), seagrass dominated, sand dominated, bare sand, and mixed substrate with red/brown algae. About 23,000 pixels were split 70/30 into training and validation. |
| Accuracy | Balanced overall accuracy was about 0.92 for both atmospheric correction alone (AC) and AC plus water-column correction (ACWC), on 6,942 independent points. McNemar p = 0.09, so the water-column correction made no significant difference. Per-class and overall balanced accuracy stayed above 0.82 at 0–4 m and fell below 0.8 approaching the optically deep border (about 5 m). Bare sand scored best (F1 close to 1). |
| Known confusion | Stone habitats with *Fucus* or red algae were classified as dense seagrass at the exposed Schönhagen cliff. The authors write "the classes dense seagrass and seagrass dominated may include stone habitats". Optically deep water is "hardly separable from dense seagrass spectra". |
| Mapped area | Dense seagrass about 25 km², seagrass dominated about 7 km², sand dominated about 16 km², bare sand about 25 km², mixed substrate about 3.5 km². |

### Recommendations, quoted (S)

- Image selection: "we recommend selecting a scene with good acquisition conditions (relatively clear and calm water, cloud-free) close to the seasonal peak growth during late summer to capture the maximum seagrass habitat area during one year."
- Multi-temporal use: "To follow-up, AC and ACWC approaches need to be analysed using multiple satellite data, for example of consecutive years." They add that water-column correction of dynamic sand bars "may require timely bathymetric data (at least from the same season)."
- Limits of the result: "Our finding, however, should be restricted to single image analyses based on optimal water conditions (calm surface, lowest turbidity)."
- Depth: "we suggest concentrating on water depths <5 m for Sentinel-2 based benthic habitat classifications in the Western Baltic Sea." They also note that "episodic resuspension or algal blooms in nearshore areas may reduce the detection limit locally, while the opposite is true for upwelling events … or clear water phases between algal blooms."
- Transferability: data-driven random-forest models "are hardly transferable to other image acquisitions with different conditions". Rrs compensates for the atmosphere and partly for glint, but "varying water column conditions, such as suspended matter or chlorophyll-a concentrations, remain unaddressed." The conclusion names "transferring the image-based approaches temporally" as "the next challenge."
- Change detection: rhizome spread is about 10 cm per year, so gradual change is "hardly possible to capture … annually with Sentinel-2". Sudden losses of large meadows "could be probably detected."

### Implications for Sea Meadows

- The current rule (one clear, calm, late-summer scene per year) is what Kuhwald recommends, and is supported for a *single-scene* product (S).
- The paper gives **no** evidence for or against multi-date composites. It explicitly leaves multi-temporal use open.
- Kuhwald used ACOLITE DSF with glint correction on L1C. Sea Meadows uses Sen2Cor L2A. No direct comparison over Baltic shallows was found (see §4).

---

## 2. Seasonal window: phenology, water clarity, drift algae

### 2.1 Zostera marina peak timing

| Region | Peak growth / extent | Source | Evidence type | Confidence |
| :--- | :--- | :--- | :--- | :--- |
| Baltic-wide / Nordic | Studies were sampled "during the period of seasonal biomass maxima (July–September)". The authors state August represents the highest biomass in all regions (Kattegat/Belt, S Baltic, Baltic Proper, NE Baltic). Median above-ground biomass is 281.6 g dw m⁻² in the Kattegat/Belt Sea vs 37.0–72.7 in the central and inner Baltic. | Boström et al. 2014 | Review | High for "late summer" (S); the August claim is asserted, not tested |
| Denmark, official (NOVANA) | Field season 1 Jun–30 Sep. Quote: "ålegræsset når sin maksimale årlige udbredelse i august/september" (eelgrass reaches its maximal annual extent in August/September). | Krause-Jensen et al., TA M18 v4 (Aarhus Univ.) | Official monitoring guideline | High (S) |
| Danish fjord (Isefjord, Vellerup Vig) | Single biomass peak in **August**, maximum 443 g dw m⁻², sampled Mar–Oct 1974. | Sand-Jensen 1975 | Field | Moderate (S-abs) |
| Øresund, Danish coast | Biomass rises from 170 g dw m⁻² in spring to 622 g dw m⁻² in "autumn"; leaf growth peaks in June; large leaf and shoot losses in autumn. | Wium-Andersen & Borum 1984 | Field | Moderate (S-abs) |
| Kiel Bight (DE) | Growth Mar–Oct, peak biomass late Aug / early Sep; autumn and winter storms reduce biomass. Secondary citation of Gründel 1982, an unpublished Kiel thesis. | Munkes et al. 2015 | Secondary citation of field data | Moderate–low (S, secondary) |
| Greifswalder Bodden (DE, S Baltic) | Above-ground biomass maximum Jul–Aug (42–48 g DM m⁻²), minimum in March; in 2003 growth was delayed under macroalgal mats. | Munkes 2005 (PhD thesis) | Field, 2001–2003 | Moderate (S) |
| Puck Bay (PL) | Shoot density, leaf length and biomass highest in **July** (about 202 shoots m⁻²), lowest in March (about 55). August and September were **not sampled** (Oct 2010; Mar, Jun, Jul, Oct 2011). | Jankowska et al. 2014; Włodarska-Kowalczuk et al. 2014 | Field, one year, 2 sites | Moderate. A July–Aug peak is S; Aug–Sep is unknown (H) |
| Finland, Archipelago Sea | Sampled May–Oct 1998. Möller et al. 2014 cite it for a July–Aug Baltic maximum. | Boström, Roos & Rönnberg 2004 | Field | Low–moderate (secondary only) |
| Estonia (W-Estonian Archipelago incl. Väinameri area; Gulf of Finland) | Biomass rose from May to **September**. Quote: "in the Estonian coastal sea a significant growth of eelgrass occurred also in September." Depth 1.8–6 m, mostly 2–4 m. | Möller, Kotta & Martin 2014 | Field, one year (2005) | Moderate (S) |
| Swedish east coast, official | Sampled once a year in late summer (Aug–Sep), when eelgrass and pondweeds "har sin maximala förekomst" (are at their maximum occurrence). | HaV 2016, method "Vegetationsklädda bottnar, ostkust" | Official guideline | High as guidance (S). No east-coast field phenology study found. |
| Across latitudes | Peak timing and season start and end depend on temperature and latitude; seasonality is advanced in warm, low-latitude sites. | Clausen et al. 2014 | Meta-analysis | S-abs. A later peak in the NE Baltic is H. |
| Estonia, Gulf of Riga (all SAV) | Sentinel-2 time series 2016–2022: "The peak of the growing period (July/August) showed greater stability in the areal extent of the %cover classes" than May. | Vahtmäe et al. 2024 | Remote sensing plus 2021 field data | S (all SAV, not Zostera alone) |

**Synthesis.**

- An August-first window, with September as the first fallback, is consistent with every regional source (S).
- The July 15–31 fallback is the weakest choice (H). It may precede the peak in Kiel Bight, Estonia and Finland, and it overlaps the cyanobacteria maximum (§2.2).
- October and later should be avoided, because autumn leaf loss and storm loss are documented in the Øresund and Kiel Bight (S).
- No phenology study was found for Horsens Fjord, Læsø, Karlskrona, Gryt or Hanko specifically.

### 2.2 Water clarity and blooms

- **Spring bloom (S).**
  - Peaks shift from mid-March in the Bay of Mecklenburg to mid-April in the Gulf of Finland.
  - Duration is about 43 days (about 36 in Mecklenburg Bay) (Groetsch et al. 2016).
  - The bloom does not overlap a July–September window.
- **Cyanobacteria surface accumulations (S).**
  - They "typically occur from the end of June to the end of August". In many years July exceeds August.
  - In the Bothnian Sea they come about 20 days later than in the northern Baltic Proper.
  - Onset has moved earlier by about 20 days over 1979–2013 (Kahru & Elmgren 2014).
  - Coastal pixels shallower than 30 m were excluded from that analysis, so the effect over 0–10 m frames is H.
  - No basin-scale timing was found for the Kattegat or Belt Sea.
- **Longer turbid season (S).** The annual chlorophyll maximum moved from the May diatom bloom to the July cyanobacteria bloom. The period with Kd490 > 0.4 m⁻¹ grew from about 60 days (1998) to about 240 days (2013) (Kahru, Elmgren & Savchuk 2016).
- **Spectral (S).** "The kd minimum in the Baltic Sea is almost exclusively in the 560 nm band" (Kahru et al. 2022). This supports the project's use of the green band for bottom contrast.
- **HELCOM water-clarity indicator (S).** It uses mean Secchi depth over June–September (HELCOM 2017). The report gives no reason for choosing those months.
- **Autumn storms.** Storm loss of eelgrass is documented in Kiel Bight. Storm-driven *turbidity* timing in the frame regions was not found (H).

### 2.3 Drift algae and epiphytes (detection confounders)

- **Estonia (S, field; Paalme et al. 2004).**
  - Ihasalu Bay: *Pilayella littoralis* mats appear in early June at 1.5–2 m and are gone by mid-July.
  - Kõiguste Bay: mats appear in late May, with July biomass of 330 ± 154 g dw m⁻², and have almost decomposed by early August.
  - Möller et al. 2014 found drift algae present in eelgrass all season, with peak cover in May.
- **Greifswalder Bodden 2003 (S; Munkes 2005).** The macroalgal canopy lasted May–June, disappeared by mid-July, and intercepted 76–93% of light while present.
- **Puck Bay (S).** In July, *P. littoralis* made up 30–80% of the macrophyte biomass growing with eelgrass (Włodarska-Kowalczuk et al. 2014). No monthly drift-mat series was found.
- **Danish beds (S-abs).** Drift-algae cover changes strongly even day to day (Rasmussen et al. 2013). This is a direct risk for any single-scene comparison.
- **Archipelago Sea, Finland (S-abs).** Mats build from thin cover to "mattress" over the season (Vahteri et al. 2000). A claim that mats peak "in late summer and autumn" was **not** verified.
- **Danish orthophotos (S, report).** *Ulva* was confused with eelgrass in the orthophoto test (Boderskov et al. 2022, DCE TR235).

**Implication (H).** Where data exist (Estonia, Greifswald), dark drift mats peak in late May to July, which favours August over July. Dark mats and stone/*Fucus* habitats are spectrally confusable with dense seagrass (Kuhwald 2022, S). A per-pixel "darker than bright state" index cannot tell them apart.

---

## 3. Compositing for benthic and seagrass mapping

| Study | Approach | Key evidence | Status |
| :--- | :--- | :--- | :--- |
| Traganos et al. 2018, Aegean/Ionian *Posidonia*, GEE | L1C TOA with QA60 cloud mask. Composite = **first quartile (Q1)** of the per-pixel stack over **1 Sep–1 Oct 2017** (1,045 tile images). Then dark-pixel subtraction, Hedley-type NIR deglint and a Lyzenga b2–b3 depth-invariant index; SVM classifier. | Overall accuracy 72%; 0–40 m depth. Q1 rather than median because it "yields less noisy image composites because it filters higher reflectances (=clouds and sunglint)". The window was set to "the season of maximum growth … especially for change detection studies". Warning: "an image composition spanning a large period of time can amplify the artificiality of the produced pseudo-composite", which defeats glint correction. Future work proposes a **best-available-pixel** composite (citing White et al. 2014). Detector striping from S2 odd/even viewing angles "could severely impact classification output." | S |
| Traganos et al. 2022, whole Mediterranean | 279,186 S2 tiles, Jun 2015–Dec 2019, composite = **25th percentile** per pixel after masking land, cloud and deep water; turbid regions masked by hand. | Multi-temporal reduction removes "natural optical interferences" that "impede the traditional off-the-shelf single-image approaches". A multi-year stack "would not detect any potential change". | S |
| Li et al. 2021, Allen Coral Atlas bathymetry (GEE) | S2 L2A; QA60 + SCL mask; pixel thresholds for turbidity, glint and wave breaks (green > 0.01, B5 < 0.1, NIR < 0.03, 0.005 < B9 < 0.03), NDWI > 0; **median** over 3, 6 or 12 months. | The 12-month mosaic had the fewest gaps and best bathymetry; going from 6 to 12 months improved results markedly. Tropical, clear water. | S |
| Allen Coral Atlas methods page | Planet base mosaics use "best scene on top" (whole scenes), "instead of select pixels"; S2 bathymetry and turbidity use 12-month medians. | No per-pixel date or observation-count layers are described. | S |
| Caballero & Stumpf 2020, turbid US coast | ACOLITE Rrs; per-pixel **maximum pseudo-depth** across many scenes (turbidity causes false shoaling, so the maximum picks the clearest observation). Also outputs a Rrs704 turbidity proxy composite. | Against the best single (clearest) scene, compositing "reduced the mean error by 50% and the IQR from 1.6 m to 0.9 m". Key caveat: "Inconsistencies or errors in ACOLITE (or any other atmospheric correction) would force manual intervention and make compositing impractical." | S |
| Huber et al. 2022, Swedish national SAV map | Sen2Cor L2A, mostly spring–summer 2019 scenes chosen for cloud, haze and transparency; per-region LightGBM. Feasibility and bathymetry layers came from "best available" 2018–2020 imagery. | Field total accuracy 49% (NW coast), 60% (Kalmar Sound), 63% (Bothnian Bay); much SAV missed in deeper water. | S |
| Vahtmäe et al. 2024, Pärnu Bay (EE) | One "best" scene per season per year (L1C, deep-water calibration AC, physics-based inversion). | A single optically-deep mask from one date was reused for all dates. The authors warn that transparency differences make that mask inappropriate on some dates. | S |
| Baltic / North Sea benthic composites | — | No study comparing composites with single scenes for Baltic or North Sea seagrass was found. | Gap |

**Risks of mixing observations.** For each risk: what it is, where the evidence comes from, and its status.

1. **Turbidity differences between dates.**
   - The same bottom appears darker in a turbid scene, which mimics vegetation. In SDB it causes false shoaling (Caballero & Stumpf 2020).
   - A median of 3–5 summer scenes can still mix turbid and clear dates.
   - A per-pixel "clearest observation" rule (maximum depth / maximum bottom contrast / minimum turbidity) is the approach with published evidence in turbid water (S).
   - That it transfers to Baltic seagrass is H.
2. **Glint.**
   - Low-percentile composites (Q1 / p25) suppress glint and cloud (Traganos 2018, 2022; S).
   - A low percentile is also biased *dark*, toward vegetation-like values. For a "dark = seagrass" index this is a systematic bias toward false positives (H; not tested in the literature).
3. **Atmospheric-correction consistency.**
   - Compositing assumes reflectance is comparable between dates (Caballero & Stumpf 2020; S).
   - Sen2Cor over water falls back to a default aerosol optical thickness when land pixels are absent (Warren et al. 2019; §4). This adds date-to-date offsets that a per-scene normalisation (the project's sand/deep-water Rn) partly absorbs (H).
4. **Sun and view geometry.**
   - S2 odd/even detector viewing differences cause striping (Traganos 2018; S).
   - The August-to-September drop in sun elevation at 54–60°N lowers bottom signal (physically expected; not quantified in the sources read, H).
5. **Water level.** Tide is negligible in the Western Baltic (Kuhwald 2022; S). Wind-driven Baltic sea-level variation was not addressed by any source read (H).
6. **Phenology and drift algae.**
   - A season-long composite mixes canopy states and transient drift mats (Rasmussen et al. 2013; S-abs).
   - Short windows near the peak are recommended (Traganos 2018; S).

**What the literature does and does not settle.**

- Multi-temporal composites outperform single scenes in *clear-water* and *bathymetry* studies, and in one turbid-water SDB study (S).
- No published Baltic seagrass study compares composite and single-scene products.
- Kuhwald's single-scene recommendation remains the only Baltic seagrass precedent.
- The choice therefore needs the project's own experiment (H).

---

## 4. Atmospheric correction over coastal water

### Intercomparisons

**Warren et al. 2019 (S).**

- Setup:
  - six processors on S2A: Acolite **v20170718** (the pre-DSF exponential method), C2RCC, iCOR, l2gen, Polymer, **Sen2Cor v2.4.0**, all with default settings;
  - in situ data from the Baltic Sea and the Western Channel.
  - The Baltic match-ups were ship-based, 18–37 km from land, so they are open water, not shallows.
- Results:
  - Polymer and C2RCC performed best overall.
  - In the Baltic, Acolite fell between the best cluster (Polymer, C2RCC) and the worst (Sen2Cor, l2gen, iCOR).
  - "C2RCC, iCOR, Polymer and Acolite out performed l2gen and Sen2cor when taking into account all datasets, the latter two performing particularly worse in the Baltic Sea."
- On Sen2Cor and iCOR:
  - Without land pixels they "default to a low estimate for aerosol optical thickness (0.2 for Sen2Cor …)". They "generally overestimated Rrs".
  - The authors suggest "the tested versions of these processors are not used outside their recommended scope."
  - Sen2Cor "is designed for land with no water application as part of its specification".
- Caveat: Sen2Cor has had many versions since v2.4.0 (H: whether the default-AOT fallback persists was not verified).

**ACIX-Aqua, Pahlevan et al. 2021 (S).**

- Setup: 8 processors (ACOLITE, C2X, GRS, MEETC2, OC-SMART, POLYMER, SeaDAS, iCOR); **Sen2Cor was not included**. More than 1,000 match-ups. Brackish and coastal sites (including the Baltic) were under 10% of the community data.
- Overall: "there is no single solution". Best-performing processors reach median errors of about 20–30% at 560/664 nm and 25–60% in the blue bands.
- Clear coastal water: OC-SMART, SeaDAS and C2X perform best in nearshore coastal water (OWT 1–3).
- Turbid and inland water: iCOR and ACOLITE perform best for mostly freshwater and turbid/eutrophic types.
- AERONET-OC: "ACOLITE performed poorly in coastal waters represented in AERONET-OC matchups."
- Needed improvements: glint and adjacency corrections.

**Vanhellemont 2019 (S-abs).** The DSF adaptation for Landsat/S2 adds tiled processing and optional glint correction. Validated at 19 AERONET-OC sites, it beat the older exponential SWIR method, especially in the blue. Vanhellemont & Ruddick (2018) is the metre-scale DSF paper (citation verified).

**Benthic relevance.** All of these studies evaluate water-leaving reflectance for water-quality products, not bottom mapping.

- No Baltic study compares Sen2Cor and ACOLITE for seagrass classification.
- Kuhwald (ACOLITE) and Huber (Sen2Cor) used different processors in different areas with different validation, so they are not comparable (Gap).

### ACOLITE capabilities (S, ACOLITE manual 20260421.0 and GitHub)

- **Input:** L1C only: "Make sure you have a L1C TOA bundle, not a L2 SR bundle", given as a Sentinel-2 `.SAFE`.
- **Algorithms:** DSF (fixed per scene/ROI or tiled at about 6×6 km) and the older EXP. The manual notes the EXP's poor blue-band performance.
- **Glint correction:** optional SWIR-based residual glint correction "as in Harmel et al. (2018)" (`dsf_residual_glint_correction`), which can switch on automatically below a glint-angle threshold. There is also an alternative method and a wind-based interface correction.
- **Outputs:**
  - reflectance: `Rrs_*`, `rhow_*`, `rhos_*`;
  - turbidity: `tur_nechad2009/2016`, `tur_dogliotti2015`;
  - suspended matter: `spm_nechad2010/2016`;
  - chlorophyll: `chl_oc2/oc3/…`, `chl_re_gons`, `chl_re_mishra`, and others.
- **Downloads and credentials:** with CDSE credentials, `scene_download=True` fetches S2/S3 L1C from CDSE. Ancillary ozone, water vapour and pressure, plus the SRTM DEM, need a NASA EarthData account (optional; fallback defaults exist). LUTs download automatically.
- **Distribution:** GPL-3.0. The project says "ACOLITE is also distributed as a binary package on the releases page". Release 20260421.0 (21 Apr 2026) ships `acolite_py_win`, `acolite_py_mac` and `acolite_py_linux` archives plus the manual; Docker images also exist. So **standalone binaries exist for Windows, macOS and Linux** (S).

### L1C availability (S)

- **Copernicus Data Space Ecosystem:** products are freely available with free self-registration (Copernicus user-support and CDSE pages). Quotas were not verified.
- **AWS Open Data registry (managed by Element 84):** `sentinel-s2-l1c` is "Level 1C scenes and metadata, in Requester Pays S3 bucket". `sentinel-s2-l2a` is listed without the requester-pays label.
- **Google Cloud:** public dataset bucket `gcp-public-data-sentinel-2`, "available for users to access for free", 2015 to present. The page does not state processing levels; this bucket has historically held L1C, which is H and needs checking.
- **Practical consequence:** an ACOLITE pipeline needs either a CDSE account or a Google Cloud route. The current Earth Search STAC (L2A COGs) does not serve L1C for free.

---

## 5. Sun glint, water-column correction, depth limits

**Sun glint.**

- Hedley, Harborne & Mumby (2005) regress visible bands on NIR over deep-water glint pixels and subtract. Traganos 2018 used it on composites (S).
- Harmel et al. (2018) give a SWIR-based glint correction for S2 (GRS). The abstract notes S2's viewing geometry makes it "vulnerable to sunglint contamination" (S-abs). ACOLITE implements a Harmel-type SWIR correction (S).
- The NIR method assumes negligible water-leaving NIR. That assumption is weaker in turbid nearshore Baltic water, where SWIR is safer (physically expected; H for these frames).
- Huber et al. 2022 call glint "a serious confounding factor" and applied the Lee et al. (1999) correction (S).

**Water-column correction.**

- Lyzenga (1978, 1981) depth-invariant indices assume a vertically and horizontally homogeneous water column and a uniform calibration substrate across depths. Sagawa et al. (2010) proposed a bottom-reflectance variant (citation verified; content not read).
- In the Western Baltic, water-column correction gave **no significant gain** over AC alone (Kuhwald 2022, S). It also needs timely bathymetry and stable sand bars.
- Image-based empirical corrections "contain inherent assumptions" and need suitable calibration pixels in every scene or composite (Traganos 2018, S).
- In turbid water with variable transparency, the optically-deep boundary moves from date to date (Vahtmäe 2024, S). A fixed per-scene Kd is therefore unreliable across dates (H).

**Restricting to the optically shallow zone.**

- Every Baltic study read masks optically deep water, because deep water and dense seagrass are spectrally near-identical (Kuhwald 2022, S).
- Masks used:
  - official bathymetry (BSH) at 0–5 m (Kuhwald);
  - satellite-derived bathymetry plus a feasibility layer (Huber);
  - a one-date supervised optically-deep mask (Vahtmäe).
- The project's 0–10 m EMODnet depth zone is wider than any demonstrated Baltic Sentinel-2 detection depth. A per-scene or per-pixel optically-shallow test, for example the 2.5 × Secchi photic rule from HELCOM HUB already in `SOURCES.md`, would be more defensible (H).

**Maximum detectable depth in Baltic S2 studies.**

| Area | Depth | Source | Status |
| :--- | :--- | :--- | :--- |
| W Baltic, Schleswig-Holstein (Secchi 5–6 m) | Accuracy ≥0.82 at 0–4 m, <0.8 near about 5 m; recommended <5 m. Satellite-derived bathymetry underestimates beyond 3.5 m. | Kuhwald 2022 | S |
| Swedish NW coast | Satellite classification limited to roughly the upper 3 m, although eelgrass grows to about 5 m. | Huber et al. 2022 | S |
| Swedish east coast | Vegetation visible to about 3–4 m (county report on the national S2 map). | Länsstyrelsen Västerbotten 2023 | S (opened by a delegated sub-search, not by me) |
| Pärnu Bay, Gulf of Riga (all SAV, turbid) | 2.0 m maximum detectable depth for %cover. | Vahtmäe et al. 2024 | S |
| Clear water for comparison (Mediterranean) | About 20 m (Kuhwald's review of earlier work); Traganos mapped 0–40 m. | — | S |

Zostera grows to 7.6–8.5 m in the Western Baltic (Schubert et al. 2015, cited in Kuhwald). A large part of the meadow area is therefore **beyond optical reach** (S). Satellite area estimates are lower bounds unless the deep part is modelled separately.

---

## 6. Per-pixel quality layers in composites

| Product / method | Quality information per pixel | Source | Status |
| :--- | :--- | :--- | :--- |
| Griffiths et al. 2013 (Landsat best-available-pixel) | Parametric weights for acquisition year, day of year and distance to clouds; gives "seasonally consistent" large-area composites. | IEEE JSTARS 6:2088–2101 | S-abs |
| White et al. 2014 (best-available-pixel review) | Pixel-based compositing with per-pixel scoring for large-area time series; cited by Traganos 2018 as the model for a benthic best-available-pixel composite. | Can. J. Remote Sens. 40:192–212 | Citation verified; content not read |
| FORCE (Frantz 2019) Level-3 BAP | **INF** product: QA of best observation, **number of cloud-free observations**, **DOY and year of best observation**, difference from target DOY, sensor ID. **SCR** product: total, DOY, year, cloud-distance, haze, correlation and view-angle scores. Observations with very low cloud, haze or seasonal score are discarded. | FORCE docs (GitHub `docs/.../l3/format.rst`); Remote Sens. 11:1124 | S |
| Copernicus S2 Global Mosaic (S2GM) | `source_index` (which product supplied the pixel; dates via metadata), `valid_obs` (count of valid observations), `medoid_mos` (spread of the medoid), cloud and snow confidence, AOT, scene class, sun and view angles. Medoid when there are at least 4 valid observations, otherwise a short-term-composite method. | S2GM user manual (readthedocs) | S |
| ESA WorldCover | InputQuality layer, 3 bands: number of S1 observations, number of S2 L2A observations, % of S2 observations discarded as cloud or shadow. | Secondary catalogue pages; PUM not opened | S-abs |
| Sen2Like | Harmonisation of S2 and Landsat (BRDF, spectral band adjustment, co-registration) to make multi-date and multi-sensor reflectance consistent. | Saunier et al. 2022, Remote Sens. 14:3855 | Citation verified; content not read |
| Allen Coral Atlas | No per-pixel date, count or confidence layer is described on the methods page; turbidity has a no-data flag. | Allen Coral Atlas methods page | S |
| Caballero & Stumpf 2020 | Outputs a per-pixel turbidity-proxy (Rrs704) map for the composite, to flag residual bias. | Remote Sens. 12:451 | S |

**Implication (H).**

- Precedents exist to publish, with any annual product, per-pixel layers for:
  - selected date;
  - number of clear observations;
  - distance to the nearest cloud;
  - a turbidity or contrast proxy for the chosen observation;
  - a selection score.
- FORCE's INF/SCR design and S2GM's `source_index`/`valid_obs` are mature templates.
- No seagrass-specific product with such layers was found.

---

## 7. Independent validation data

All items below were checked by a delegated sub-search on official pages. URLs are in the reference list.

| Source | Content / coverage | Access and licence | Resolution / type | Dates | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **NOVANA eelgrass transects (DK)** | Depth limits and cover from video and dive transects | Still **no public download or API**. VanDa needs a login and is a data-entry system. The ODA record gives no licence and has no eelgrass. HELCOM metadata say "available through Miljøportalen", but no working route was found. Treat as on request only. | Points along transects | Annual, 1 Jun–30 Sep (TA M18) | S (absence confirmed as far as searchable) |
| DCE TR235 (Boderskov et al. 2022) | 2018 summer orthophotos (20 cm, flown to cover the sea to about 8 m) tested against 44,639 NOVANA observations | Open PDF report | — | 2018 | S. Accuracy only 45.5% (0–8 m), 64% (0–2 m). Causes: glint, colour differences between photos, *Ulva*, GPS offsets in the NOVANA points. Raw NOVANA positions need checking before use as truth. |
| **HELCOM HOLAS 3 Zostera (EC_22)** | Records 2000–2021 generalised to 5 km squares; >10 m removed | CC BY, "HELCOM HOLAS 3 Dataset (2023)" | 5×5 km | 2000–2021 (the record's text is inconsistent: 2016–2021 vs 2000–2021; 1 km vs 5 km) | S. **Estonian input is a modelled raster**, so Väinameri squares are not independent. |
| HOLAS 2 Zostera inputs | DK transect points 2007–2015; DE points 2010–2015; PL polygons from the Polish Marine Atlas; SE SHARK points 1995–2015; FI VELMU 2004–2015; EE 200 m model | HELCOM map service | Mixed | 1995–2016 | S |
| **EMODnet Seabed Habitats Seagrass EOV 2025** | Points and polygons, Europe-wide | WFS/WMS/zip; European subset CC BY 4.0; revised 2025-10-03, "work in progress" | Mixed | Mixed | S. Baltic content **not verified**. |
| **EMODnet DE005001** "Habitats and Biotopes in the German Baltic Sea" (IOW) | Four maps, including HELCOM HUB habitat types | CC BY 4.0; WMS/WFS/zip | 1 km, 50 m in places | Surveys 2010–2021 | S. A Zostera class and the shallow (<10 m) detail were not confirmed. Ref.: Marx et al. 2024, *Biology* 13:6 (not read). |
| Kuhwald et al. Zenodo maps (Schleswig-Holstein) | Random-forest class maps, 0–5 m, single scene of 23 Aug 2017 | CC BY 4.0 | 10 m | 2017 | S. Overlap with the Fehmarn frame not checked. The LLUR video transects are on request only. |
| **Puck Bay: IOPAN dataset** doi:10.48457/IOPAN.2025.417 | About 1,300 drop-camera and echosounder events | Public CSV (opendap.iopan.pl); licence **ambiguous** (CC BY in one field, "Copyright" in another); confirm with the holder | Points, usable from about 1 m depth | 2007–2024: 2011 mostly Oct–Nov (621 events); 2021 Sep (68); 2023 Jul–Sep (141); 2024 Jul–Aug (44) | S. `SOURCES.md` already lists "IOPAN database … reuse terms not confirmed". |
| Puck Bay: GIOŚ habitat 1160 monitoring | Diver macrophyte sampling in June, every 3 years; 2021 status bad (U2) | Report PDF; no spatial data | Site | 2020–2022 cycle | S |
| **Finland: VELMU field observations** (Forsblom et al. 2024, *Sci. Data* 11:1297) | More than 194,000 observations since 2004, including vegetation and video | **CC BY 4.0**, Zenodo doi:10.5281/zenodo.13822191 | Points | 2004– | S. The best open validation source for the Hanko frame. VELMU *models* have no licence and are view-only. |
| Sweden | National S2 SAV map (Huber et al. 2022); drone and drop-video sites 2020–2022, including Blekinge (county report) | Drone data need dissemination permits; SHARK licence CC0 vs CC BY unresolved | Mixed | 2019–2022 | S / not verified. No open eelgrass maps found for Blekinge or Östergötland. |
| Estonia | No open Zostera observation set found; HELCOM inputs are modelled | — | — | — | Gap |
| **Orthophotos: DK** (SDFI / Dataforsyningen) | Spring photos (Mar–early May, 15 cm, before the eelgrass season); summer orthophotos bought yearly | Free with account and token. A move to CC BY 4.0 comes from a forum post only (not verified). | 15–20 cm | Annual | S (licence change not verified) |
| **Orthophotos: PL** (GUGiK Geoportal) | Standard orthophotomap; WMS/WMTS; sheet index by WFS | Free for any use | 25 cm (≤10 cm in towns) | About every 2 years; flight month per sheet not verified | S |
| **Orthophotos: DE** (Schleswig-Holstein DOP20) | 4-band since 2019, about half the state reflown each year | Open-data download, but the page also says further use needs permission; licence **not verified** | 20 cm | Annual (half the state) | Not verified |
| Orthophotos: SE / FI / EE | SE Lantmäteriet 0.16 m (south), open-water-only tiles **omitted**; FI NLS 0.5 m, CC BY 4.0 but with fees; EE spring–early-summer flights, open data | Various | — | — | Partly verified |

**Validation implications (H).**

- Orthophotos are mostly spring flights, before the eelgrass peak. They suffer from glint and colour imbalance (TR235), and Swedish coverage drops pure-water tiles.
- They are useful for interpreting stable features, not as labels for a given year.
- The strongest open point sources are VELMU (FI), IOPAN (PL, licence to confirm), the Kuhwald maps (DE, 2017) and HOLAS 3 squares (coarse; modelled in EE).
- No open Danish point data exist.

---

## References

Each entry was opened unless marked [abs] (abstract or metadata only), [cit] (citation metadata verified via Crossref only) or [sub] (opened by a delegated sub-search).

- Boderskov, T., Rasmussen, M.B., Krause-Jensen, D. (2022). DCE Technical Report 235. Aarhus University. https://dce2.au.dk/pub/TR235.pdf [sub]
- Boström, C., Roos, C., Rönnberg, O. (2004). Shoot morphometry and production dynamics of eelgrass in the northern Baltic Sea. *Aquatic Botany* 79: 145–161. https://doi.org/10.1016/j.aquabot.2004.02.002 [cit]
- Boström, C. et al. (2014). Distribution, structure and function of Nordic eelgrass (*Zostera marina*) ecosystems. *Aquatic Conservation* 24: 410–434. https://doi.org/10.1002/aqc.2424 [sub]
- Caballero, I., Stumpf, R.P. (2020). Towards routine mapping of shallow bathymetry in environments with variable turbidity: contribution of Sentinel-2A/B satellites mission. *Remote Sensing* 12: 451. https://doi.org/10.3390/rs12030451
- Clausen, K.K., Krause-Jensen, D., Olesen, B., Marbà, N. (2014). Seasonality of eelgrass biomass across gradients in temperature and latitude. *MEPS* 506: 71–85. https://doi.org/10.3354/meps10800 [sub, abs]
- Copernicus Data Space Ecosystem, registration documentation. https://documentation.dataspace.copernicus.eu/Registration.html; https://sentinels.copernicus.eu/sentinel-data-access/registration [abs]
- AWS Registry of Open Data, Sentinel-2. https://registry.opendata.aws/sentinel-2/
- Google Cloud public datasets, Sentinel-2. https://docs.cloud.google.com/storage/docs/public-datasets/sentinel-2
- Allen Coral Atlas, Science & Methods. https://allencoralatlas.org/methods/
- EMODnet Seabed Habitats Seagrass EOV 2025, metadata record 39746d9c-4220-425c-bc26-7cb3056c36a5; DE005001, record 78db960d-b932-4454-8bc1-5cb46bb2a85a. https://emodnet.ec.europa.eu/en/seabed-habitats [sub]
- ESA WorldCover documentation. https://worldcover2020.esa.int/documentation [abs]
- Forsblom, L. et al. (2024). VELMU field observation data. *Scientific Data* 11: 1297; data at https://doi.org/10.5281/zenodo.13822191 [sub]
- Frantz, D. (2019). FORCE—Landsat + Sentinel-2 Analysis Ready Data and Beyond. *Remote Sensing* 11: 1124. https://doi.org/10.3390/rs11091124 [abs]. Level-3 format docs: https://github.com/davidfrantz/force/blob/main/docs/source/components/higher-level/l3/format.rst
- GIOŚ. 1160 Duże, płytkie zatoki – metodyka monitoringu. https://morskiesiedliska.gios.gov.pl/images/1160_Duze-pytkie-zatoki_OST.pdf [sub]
- Griffiths, P., van der Linden, S., Kuemmerle, T., Hostert, P. (2013). A pixel-based Landsat compositing algorithm for large area land cover mapping. *IEEE JSTARS* 6: 2088–2101. https://doi.org/10.1109/JSTARS.2012.2228167 [abs]
- Groetsch, P.M.M., Simis, S.G.H., Eleveld, M.A., Peters, S.W.M. (2016). Spring blooms in the Baltic Sea have weakened but lengthened from 2000 to 2014. *Biogeosciences* 13: 4959–4973. https://doi.org/10.5194/bg-13-4959-2016 [sub]
- Harmel, T., Chami, M., Tormos, T., Reynaud, N., Danis, P.-A. (2018). Sunglint correction of the Multi-Spectral Instrument (MSI)-SENTINEL-2 imagery over inland and sea waters from SWIR bands. *Remote Sensing of Environment* 204: 308–321. https://doi.org/10.1016/j.rse.2017.10.022 [abs]
- Havs- och vattenmyndigheten (2016). Undersökningstyp: Vegetationsklädda bottnar, ostkust, v1:1. https://www.havochvatten.se/download/18.2a9deb63158cebbd2b450f36/1481205168002/vegetationskladdabottnarostkust.pdf [sub]
- Hedley, J.D., Harborne, A.R., Mumby, P.J. (2005). Simple and robust removal of sun glint for mapping shallow-water benthos. *International Journal of Remote Sensing* 26: 2107–2112. https://doi.org/10.1080/01431160500034086 [cit]
- HELCOM (2017). Water clarity. HELCOM core indicator report. https://helcom.fi/wp-content/uploads/2023/03/Water-clarity-HELCOM-core-indicator-report-HOLAS-II-component-2017.pdf [sub]
- HELCOM HOLAS 3 Dataset (2023), benthic species. https://metadata.helcom.fi/geonetwork/srv/api/records/0e879921-850a-4fd4-894f-90ce568a2b66 [sub]
- Huber, S. et al. (2022). Novel approach to large-scale monitoring of submerged aquatic vegetation: a nationwide example from Sweden. *Integrated Environmental Assessment and Management* 18(4): 909–920. https://doi.org/10.1002/ieam.4493 (PMC9290658)
- IOPAN Zostera dataset, doi:10.48457/IOPAN.2025.417. https://geonetwork.iopan.pl/geonetwork/srv/resources/records/2bc707ab-011c-45e2-9116-e0d7cba992e5 [sub]
- Jankowska, E., Włodarska-Kowalczuk, M., Kotwicki, L., Balazy, P., Kuliński, K. (2014). Seasonality in vegetation biometrics and its effects on sediment characteristics and meiofauna in Baltic seagrass meadows. *Estuarine, Coastal and Shelf Science* 139: 159–170. https://doi.org/10.1016/j.ecss.2014.01.003 [sub, abs]
- Kahru, M., Elmgren, R. (2014). Multidecadal time series of satellite-detected accumulations of cyanobacteria in the Baltic Sea. *Biogeosciences* 11: 3619–3633. https://doi.org/10.5194/bg-11-3619-2014 [sub]
- Kahru, M., Elmgren, R., Savchuk, O.P. (2016). Changing seasonality of the Baltic Sea. *Biogeosciences* 13: 1009–1018. https://doi.org/10.5194/bg-13-1009-2016 [sub]
- Kahru, M. et al. (2022). Baltic Sea transparency from ships and satellites: centennial trends. *MEPS* 697: 1–13. https://doi.org/10.3354/meps14151 [sub]
- Krause-Jensen, D. et al. Teknisk anvisning M18: Ålegræs og anden vegetation på kystnær blød bund, v4 (2026). Aarhus University. https://ecos.au.dk/fileadmin/ecos/Fagdatacentre/Marin/TA_M18_AalegraesVer4.pdf [sub]
- Kuhwald, K., Schneider von Deimling, J., Schubert, P., Oppelt, N. (2022). How can Sentinel-2 contribute to seagrass mapping in shallow, turbid Baltic Sea waters? *Remote Sensing in Ecology and Conservation* 8(3): 328–346. https://doi.org/10.1002/rse2.246 (PDF: https://oceanrep.geomar.de/id/eprint/54569/). Data: https://doi.org/10.5281/zenodo.5212256
- Länsstyrelsen Västerbotten (2023). Marin fjärranalys. https://catalog.lansstyrelsen.se/store/36/resource/136 [sub]
- Li, J., Knapp, D.E., Lyons, M., Roelfsema, C., Phinn, S., Schill, S.R., Asner, G.P. (2021). Automated global shallow water bathymetry mapping using Google Earth Engine. *Remote Sensing* 13: 1469. https://doi.org/10.3390/rs13081469
- Lyons, M.B. et al. (2020). Mapping the world's coral reefs using a global multiscale earth observation framework. *Remote Sensing in Ecology and Conservation* 6: 557–568. https://doi.org/10.1002/rse2.157 [cit]
- Lyzenga, D.R. (1978). Passive remote sensing techniques for mapping water depth and bottom features. *Applied Optics* 17: 379–383. https://doi.org/10.1364/AO.17.000379 [cit]
- Lyzenga, D.R. (1981). Remote sensing of bottom reflectance and water attenuation parameters in shallow water using aircraft and Landsat data. *International Journal of Remote Sensing* 2: 71–82. https://doi.org/10.1080/01431168108948342 [cit]
- Möller, T., Kotta, J., Martin, G. (2014). Spatiotemporal variability in the eelgrass *Zostera marina* L. in the north-eastern Baltic Sea. *Estonian Journal of Ecology* 63(2): 90–108. https://doi.org/10.3176/eco.2014.2.03 [sub]
- Munkes, B. (2005). Seagrass systems. PhD thesis, Kiel University. https://oceanrep.geomar.de/id/eprint/3802/1/d1768.pdf [sub]
- Munkes, B., Schubert, P.R., Karez, R., Reusch, T.B.H. (2015). Experimental assessment of critical anthropogenic sediment burial in eelgrass *Zostera marina*. *Marine Pollution Bulletin* 100: 144–153. https://doi.org/10.1016/j.marpolbul.2015.09.013 [sub]
- Paalme, T., Martin, G., Kotta, J., Kukk, H., Kaljurand, K. (2004). Distribution and dynamics of drifting macroalgal mats in Estonian coastal waters during 1995–2003. *Proc. Estonian Acad. Sci. Biol. Ecol.* 53(4): 260–268. https://kirj.ee/wp-content/plugins/kirj/pub/biol.ecol-4-2004-260-268_20211102091258.pdf [sub]
- Pahlevan, N. et al. (2021). ACIX-Aqua: a global assessment of atmospheric correction methods for Landsat-8 and Sentinel-2 over lakes, rivers, and coastal waters. *Remote Sensing of Environment* 258: 112366. https://doi.org/10.1016/j.rse.2021.112366 (PDF: https://dspace.stir.ac.uk/handle/1893/32472)
- Rasmussen, J.R., Pedersen, M.F., Olesen, B., Nielsen, S.L., Pedersen, T.M. (2013). Temporal and spatial dynamics of ephemeral drift-algae in eelgrass, *Zostera marina*, beds. *Estuarine, Coastal and Shelf Science* 119: 167–175. https://doi.org/10.1016/j.ecss.2013.01.006 [abs]
- RBINS / Vanhellemont, Q. ACOLITE (GitHub, GPL-3.0) and ACOLITE User Manual 20260421.0. https://github.com/acolite/acolite; https://github.com/acolite/acolite/releases/tag/20260421.0
- S2GM (Copernicus Sentinel-2 Global Mosaic) product guide. https://usermanual.readthedocs.io/en/stable/pages/ProductGuide.html
- Sagawa, T., Boisnier, E., Komatsu, T., Mustapha, K.B., Hattour, A., Kosaka, N., Miyazaki, S. (2010). Using bottom surface reflectance to map coastal marine areas: a new application method for Lyzenga's model. *International Journal of Remote Sensing* 31: 3051–3064. https://doi.org/10.1080/01431160903154341 [cit]
- Sand-Jensen, K. (1975). Biomass, net production and growth dynamics in an eelgrass population in Vellerup Vig, Denmark. *Ophelia* 14: 185–201. https://doi.org/10.1080/00785236.1975.10422501 [sub, abs]
- Saunier, S. et al. (2022). Sen2Like: paving the way towards harmonization and fusion of optical data. *Remote Sensing* 14: 3855. https://doi.org/10.3390/rs14163855 [cit]
- Traganos, D., Aggarwal, B., Poursanidis, D., Topouzelis, K., Chrysoulakis, N., Reinartz, P. (2018). Towards global-scale seagrass mapping and monitoring using Sentinel-2 on Google Earth Engine: the case study of the Aegean and Ionian Seas. *Remote Sensing* 10: 1227. https://doi.org/10.3390/rs10081227
- Traganos, D. et al. (2022). Spatially explicit seagrass extent mapping across the entire Mediterranean. *Frontiers in Marine Science* 9: 871799. https://doi.org/10.3389/fmars.2022.871799
- Vahteri, P., Mäkinen, A., Salovius, S., Vuorinen, I. (2000). Are drifting algal mats conquering the bottom of the Archipelago Sea, SW Finland? *Ambio* 29: 338–343. https://doi.org/10.1579/0044-7447-29.6.338 [sub, abs]
- Vahtmäe, E., Argus, L., Toming, K., Möller-Raid, T., Kutser, T. (2024). Assessing seasonal and inter-annual changes in the total cover of submerged aquatic vegetation using Sentinel-2 imagery. *Remote Sensing* 16: 1396. https://doi.org/10.3390/rs16081396
- Vanhellemont, Q. (2019). Adaptation of the dark spectrum fitting atmospheric correction for aquatic applications of the Landsat and Sentinel-2 archives. *Remote Sensing of Environment* 225: 175–192. https://doi.org/10.1016/j.rse.2019.03.010 [abs]
- Vanhellemont, Q., Ruddick, K. (2018). Atmospheric correction of metre-scale optical satellite data for inland and coastal water applications. *Remote Sensing of Environment* 216: 586–597. https://doi.org/10.1016/j.rse.2018.07.015 [cit]
- Warren, M.A. et al. (2019). Assessment of atmospheric correction algorithms for the Sentinel-2A MultiSpectral Imager over coastal and inland waters. *Remote Sensing of Environment* 225: 267–289. https://doi.org/10.1016/j.rse.2019.03.018 (PDF: https://plymsea.ac.uk/id/eprint/8168/)
- White, J.C. et al. (2014). Pixel-based image compositing for large-area dense time series applications and science. *Canadian Journal of Remote Sensing* 40: 192–212. https://doi.org/10.1080/07038992.2014.945827 [cit]
- Wium-Andersen, S., Borum, J. (1984). Biomass variation and autotrophic production of an epiphyte-macrophyte community in a coastal Danish area: I. Eelgrass biomass and net production. *Ophelia* 23: 33–46. https://doi.org/10.1080/00785236.1984.10426603 [sub, abs]
- Włodarska-Kowalczuk, M., Jankowska, E., Kotwicki, L., Balazy, P. (2014). Evidence of season-dependency in vegetation effects on macrofauna in temperate seagrass meadows (Baltic Sea). *PLoS ONE* 9(7): e100788. https://doi.org/10.1371/journal.pone.0100788 [sub]
