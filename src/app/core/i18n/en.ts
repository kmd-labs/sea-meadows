import { Dict } from './i18n.types';
import { SOURCES_COMMON } from './sources';

export const EN: Dict = {
  htmlLang: 'en',
  docTitle: 'Baltic underwater meadows · KMD',
  langName: 'English',

  settingsTitle: 'Settings',
  themeLabel: 'Theme',
  themeLight: 'Light',
  themeDark: 'Dark',
  changeLanguage: 'Language',
  chooseView: 'Choose view',
  stageAriaLabel: 'Map of the Baltic Sea: seagrass meadows then and now, and the potential for underwater meadows',

  timelineLabel: 'Analysis year',
  glossary: 'Terms',
  glossaryDesc: 'HELCOM terms and definitions used in the app.',
  close: 'Close',

  appName: 'Sea Meadows',
  loading: 'Loading data…',
  loadError: 'Data could not be loaded.',
  views: { history: 'Seagrass then and now', baltic: 'Baltic potential', sites: 'Yearly analyses', numbers: 'Meadows in numbers' },
  siteAria: 'Site',
  siteLayerAria: 'Map layer',
  siteLayers: { cls: 'Vegetation', rgb: 'Image', chg: 'Change', periods: 'Periods' },
  balticLayersAria: 'Baltic map layers',
  mapNotes: {
    kaliningradLabel: 'Why does the Kaliningrad Oblast look so odd?',
    kaliningrad:
      'Why does the Kaliningrad Oblast look so odd? Only Denmark, Germany, Estonia and Finland reported data for HOLAS 3, so the squares along its coast come from older HELCOM sets (HOLAS II and the biodiversity database, 2000–2021). In the Vistula and Curonian lagoons they lie at even steps of about 10 km: the trace of data recorded on a grid, not the shape of meadows. The lagoons are also too fresh for seagrass, so the map draws these squares as doubtful. Along the open coast the seabed drops quickly, and HELCOM cuts away everything deeper than 10 m, so only thin slivers of the squares are left.'
  },
  legend: {
    sav: 'submerged vegetation',
    bare: 'bright seabed',
    nodata: 'no data (clouds)',
    gain: 'gained',
    loss: 'lost',
    stable: 'vegetated both years',
    periodsGain: 'more often in 2024–2026',
    periodsLoss: 'less often in 2024–2026',
    periodsStable: 'vegetated in both periods',
    zostera: 'Conditions for seagrass',
    rooted: 'Conditions for charophytes',
    hard: 'Photic hard seabed',
    holasZostera: 'Seagrass observed (HOLAS 3)',
    holasCharophytes: 'Charophytes observed (HOLAS 3)',
    subbasins: 'HELCOM sub-basins',
    frames: '20×20 km analysis frames',
    s2Visible: 'Seabed visible from orbit',
    s2Often: 'in at least half of the Augusts',
    s2Sometimes: 'in some Augusts',
    clarity: 'Light at HELCOM water clarity',
    clarityZostera: 'new conditions for seagrass',
    clarityRooted: 'new conditions for rooted plants',
    clarityHard: 'new photic hard seabed',
    holasDoubtful: 'doubtful: water too fresh',
    noltei: 'Dwarf eelgrass (GBIF)',
    helcomLimit: 'Baltic Sea limit (HELCOM)'
  },
  layerHints: {
    seagrass:
      'Photic soft seabed at 1–8 m where bottom salinity is above 6 PSU: the HELCOM HUB conditions for seagrass beds (…1B7). There are none in the Gulf of Bothnia or the inner Gulf of Finland: the water there is too fresh.',
    rooted:
      'The rest of the photic soft seabed, with no salinity limit: conditions for charophytes, pondweeds and other rooted plants (HELCOM HUB …1B). In the Gulf of Bothnia and the inner Gulf of Finland these are the meadows; HOLAS 3 records charophytes there.',
    hard: 'Photic seabed of rock, stones or boulders (HELCOM substrate A): a place for algae rather than rooted plants.',
    s2Visible: 'Light reflected by the seabed in Sentinel-2 August scenes 2022–2026: bright where it shows in at least half of the years with data, faint where it shows in fewer.',
    holasZostera:
      'HELCOM generalises records of seagrass (Zostera marina) from 2000–2021 to 5×5 km squares cut to depths under 10 m, so a square marks an area with records, not the meadow itself. Dashed: bottom salinity below 5 PSU, too fresh for seagrass.',
    holasCharophytes:
      'HELCOM generalises charophyte records from 2000–2021 to 5×5 km squares cut to depths under 10 m. North of the Åland Sea, where the water is too fresh for seagrass, these are the meadows.',
    subbasins: '17 HELCOM sub-basins 2022; click one for its figures. The solid line in the Skagerrak is the limit of the Baltic Sea according to HELCOM (from Skagen to the Swedish coast); the seas beyond it are greyed out.',
    frames: 'Ten 20×20 km frames with a yearly Sentinel-2 analysis; click one to open it.',
    clarity: 'Seabed that would get enough light if each sub-basin reached the HELCOM summer Secchi threshold.',
    noltei: 'Dwarf eelgrass (Zostera noltei), a small relative of seagrass: GBIF records since 2000 (CC0 or CC BY 4.0, located to within 1 km). HELCOM publishes no map of this species.',
    then: 'Squares of the HELCOM 5×5 km grid with GBIF records of seagrass (Zostera marina) from before 2000, licensed CC0 or CC BY 4.0 and located to within 5 km. They are cut to the seabed shallower than 10 m that HOLAS 3 assesses, so both sides of the divider are alike. Estonia looks almost empty for a data reason: nearly all its old GBIF records are licensed CC BY-NC, which this app does not use, and the rest are located only to within about 7 km.',
    now: 'HELCOM HOLAS 3: records of seagrass from 2000–2021, generalised by HELCOM to the same 5×5 km squares and cut to depths under 10 m. A square marks an area with records, not the meadow itself. For Estonia, HELCOM added a model of where eelgrass is likely, so the squares there are denser than records alone would give.',
    doubtful: 'Bottom salinity below 5 PSU is too fresh for seagrass. These HOLAS 3 squares, mostly in lagoons, are most likely an effect of the 5 km generalisation, so they are drawn faint.'
  },
  readout: {
    vegetation: 'Vegetation',
    ofZone: 'of zone',
    scene: 'Scene',
    quality: 'Quality',
    change: 'vs previous year',
    noScene: 'No Sentinel-2 L2A scene in the archive for this year.',
    periods: '2018–2020 → 2024–2026',
    zone: 'Analysis zone',
    clickHint: 'Click a frame or a sub-basin on the map',
    noChange: 'No comparison: one of the two years has no scene.',
    net: 'net'
  },
  quality: { good: 'good', turbid: 'turbid water', atypical: 'atypical brightness', clouds: 'partly cloudy', off_window: 'scene outside August' },
  lowContrast: 'Low seabed contrast here (median {c}; Puck Bay 6–7): differences between years depend on water conditions in the scene as much as on vegetation. Treat the numbers as indicative only.',
  siteFlag: 'indicative only',
  buttons: {
    chart: 'Chart',
    data: 'Data',
    method: 'Method',
    subbasins: 'Sub-basins',
    sources: 'Sources',
    play: 'Play',
    pause: 'Pause',
    numbers: 'In numbers',
    keyNumbers: 'Key numbers'
  },
  compare: {
    left: 'Before 2000 · GBIF records',
    right: '2000–2021 · HELCOM HOLAS 3',
    leftShort: 'Before 2000',
    rightShort: '2000–2021',
    handle: 'Drag to compare then and now'
  },
  dock: {
    chart: 'Vegetated seabed',
    budget: 'Locked away a year',
    kpiPhotic: 'Photic seabed',
    kpiZostera: 'Conditions for seagrass',
    kpiRooted: 'Conditions for charophytes and rooted plants',
    kpiVisible: 'Visible from orbit',
    kpiClarity: 'More at HELCOM clarity',
    summary: '{ha} ha of vegetation on average',
    validation: 'Check',
    perYear: 'a year'
  },
  keyNumbers: {
    title: 'Key numbers',
    more: 'All figures in “Meadows in numbers”',
    subbasins: 'Figures for each sub-basin',
    validation: 'How the check works',
    thenSquares: 'Squares with records before 2000',
    nowSquares: 'Squares with seagrass in HOLAS 3',
    still: 'Old squares with seagrass today',
    records: 'Records before 2000',
    oldest: 'Oldest record',
    ofThen: 'of {n}',
    caveat: 'Records show presence only: a square without a recent record is no proof of loss, and old surveys covered other places than today’s monitoring. Estonia cannot be compared: its old records are not openly licensed, and its HOLAS 3 squares include a model.',
    budgetNote: 'CO₂, nitrogen and phosphorus buried in the sediment a year; {r}.',
    tips: {
      thenSquares: 'Squares of the HELCOM 5×5 km grid with at least one GBIF record of seagrass from before 2000, cut to the seabed HOLAS 3 assesses (shallower than 10 m).',
      nowSquares: 'Squares with seagrass in HELCOM HOLAS 3 (records 2000–2021), including the faint ones in water too fresh for seagrass.',
      still: 'Squares with an old record that also have seagrass in HOLAS 3, and their share of all squares with old records.',
      records: 'GBIF records of seagrass from before 2000 inside the assessed squares: CC0 or CC BY 4.0 only, located to within 5 km, without environmental DNA samples.',
      oldest: 'Year of the oldest GBIF record used.',
      photic: 'Seabed no deeper than 2.5 × the mean Secchi depth (HELCOM HUB photic zone “AA”), summed over the 17 HELCOM sub-basins.',
      zostera: 'Photic soft seabed at 1–8 m where bottom salinity is above 6 PSU: the HELCOM HUB conditions for seagrass beds (…1B7).',
      rooted: 'The rest of the photic soft seabed: conditions for charophytes, pondweeds and other rooted plants (HUB …1B), with no salinity limit.',
      visible: 'Seabed whose reflected light shows in Sentinel-2 August scenes 2022–2026 in at least half of the years with data.',
      clarity: 'Extra seabed with conditions for meadows if each sub-basin reached the HELCOM summer Secchi threshold. Click for the scenario.',
      meanHa: 'Vegetated seabed in the analysis zone at threshold 0.6, averaged over the reliable years 2017–2026.',
      budget: 'Organic carbon (as CO₂), nitrogen and phosphorus that the vegetation found by Sentinel-2 buries in its sediment a year. Central rate; below it, the range from slow to fast sediment accumulation.',
      verdict: 'How well the vegetation found by Sentinel-2 matches data the method never used: HELCOM HOLAS 3 and GBIF records.'
    }
  },
  numbers: {
    title: 'Meadows in numbers',
    intro:
      'Ten 20×20 km frames from the Kattegat to the Gulf of Finland: how much seabed vegetation Sentinel-2 finds each August, what such a meadow can lock away in its sediment, how well the result holds up against independent data, and how much more seabed clean water would give to meadows.',
    toc: { sites: 'Sites', budget: 'Capture', validation: 'Validation', clarity: 'Clean water' },
    sitesTitle: 'Ten sites, year by year',
    sitesIntro:
      'Vegetated seabed in the analysis zone of each frame, August 2017–2026. Filled points: reliable scenes, used for the trend. Hollow points: turbid or atypical scenes. Band: thresholds 0.5–0.7.',
    meanHa: 'mean of reliable years',
    trend: 'trend {slope} pp/yr',
    noTrend: 'too few reliable years for a trend',
    zone: 'zone {ha} ha',
    showOnMap: 'Show on map',
    budgetTitle: 'What these meadows can lock away each year',
    budgetIntro:
      'Organic carbon (as CO₂), nitrogen and phosphorus buried in meadow sediment. Rates come from Baltic eelgrass studies: Danish meadows for the Kattegat to the Bay of Mecklenburg, Finnish meadows from the Arkona Basin eastwards. Dot: central estimate. Line: range from slow to fast sediment accumulation.',
    basisDetected: 'meadow found by Sentinel-2 (mean of reliable years)',
    basisPotential: 'all seabed with conditions for seagrass in the frame',
    co2: 'CO₂',
    n: 'Nitrogen',
    p: 'Phosphorus',
    unitCo2: 't CO₂ a year',
    unitN: 'kg N a year',
    unitP: 'kg P a year',
    perHa: 'Per hectare of meadow a year. West: {wco2} t CO₂, {wn} kg N, {wp} kg P. East: {eco2} t CO₂, {en} kg N, {ep} kg P.',
    region: { west: 'burial rates of Danish meadows', east: 'burial rates of Finnish meadows' },
    caveat:
      'Burial is storage in the seabed, not a cut in the loads reaching the sea: part of these nutrients would settle elsewhere anyway. For scale, Race For The Baltic aims to cut phosphorus inputs by 500 t a year by 2030. Treat the figures as an order of magnitude.',
    noPotential: 'no seabed with conditions for seagrass (bottom salinity below 6 PSU)',
    validationTitle: 'Does the map show real meadows?',
    validationIntro:
      'Sentinel-2 sees light, not plants. Each frame is checked against data the method never used: HELCOM HOLAS 3 seagrass observations (records 2000–2021 generalised to 5 km squares, on a 1 km raster) and GBIF records of seagrass (Zostera marina; CC0 or CC BY, since 2010, located to within 100 m). Here “vegetation” means vegetated in at least half of the reliable years.',
    cols: {
      site: 'Site',
      verdict: 'Verdict',
      holas: 'HOLAS 3 (AUC)',
      gbif: 'GBIF hits',
      dark: 'Always-dark seabed',
      depth: 'Deeper than 8 m',
      hard: 'Hard seabed',
      spread: 'Spread of years'
    },
    hints: {
      holas: 'AUC: the chance that a 1 km cell with seagrass in HOLAS 3 shows more detected vegetation than a cell without (0.5 = chance, 1 = perfect). HELCOM marks whole 5×5 km squares, so this is a coarse test. “–”: HOLAS 3 marks the whole zone as seagrass, so there is nothing to compare against.',
      gbif: 'Records within 10 m of detected vegetation, against the share of the zone where that would happen by chance.',
      dark: 'Seabed 0.5–6 m deep that is never bright, so the method cannot assess it: a permanent meadow, mud or stones. Area, and AUC against HOLAS 3 as above.',
      depth: 'Share of detected vegetation deeper than 8 m, the HUB depth limit for seagrass.',
      hard: 'Share of detected vegetation on HELCOM hard or coarse substrate, where dark patches are more likely algae than seagrass.',
      spread: 'Smallest and largest vegetated share of the zone among the reliable years.'
    },
    verdict: { good: 'confirmed', partial: 'partly confirmed', weak: 'not confirmed', unverified: 'no reference' },
    lessons:
      'What the check shows: the method finds seabed that darkens against its own bright state. It follows changing vegetation on sand well, as in Puck Bay, but it misses meadows that are dense every year: they stay dark and fall outside the zone. Where HOLAS 3 shows seagrass across the whole frame, the yearly numbers describe change, not the extent of the meadow.',
    balticTitle: 'The Baltic map against GBIF records',
    balticIntro: 'Where {n} GBIF records of seagrass (Zostera marina; since 2010, located to within 1 km) fall on the potential map, against the share of the sea each class covers.',
    balticRows: {
      zostera: 'Conditions for seagrass',
      rooted: 'Conditions for rooted plants',
      hard: 'Photic hard seabed',
      deep: 'Outside the photic zone',
      visible: 'Seabed visible from orbit (records in the photic zone)'
    },
    balticRecords: 'records',
    balticArea: 'of the sea area',
    clarityTitle: 'Clean water means more meadow',
    clarityIntro:
      'HELCOM sets the summer Secchi depth of good status for each open-sea area; in 2016–2021 only the Kattegat met it. If each sub-basin reached its threshold, light would reach deeper. Bars: seabed with conditions for meadows (seagrass and rooted plants) now and at the threshold.',
    clarityNow: 'now',
    clarityTarget: 'at the HELCOM threshold',
    clarityTotal: 'Whole Baltic: {now} → {target} km² of seabed with conditions for meadows (+{pct}%)',
    clarityZostera: 'of which conditions for seagrass: {now} → {target} km²',
    clarityCapture: 'If seagrass grew on all the new seabed, it would bury about {co2} t CO₂, {n} t N and {p} t P a year (central rates).',
    clarityNoZostera:
      'Seagrass gains nothing here: in this model it grows at 1–8 m where bottom salinity is above 6, and wherever that holds, light already reaches 8 m. Clearer water adds seabed for charophytes, pondweeds and other rooted plants. Their burial rates in the Baltic are poorly measured, so no figure is given.',
    clarityFactor: 'Secchi ×{k}',
    clarityNote:
      'Scenario: the Secchi depth of the HELCOM predictors multiplied by each sub-basin’s threshold / 2016–2021 average (HELCOM 2023, water clarity core indicator), then the photic zone and classes recomputed as in the potential map. Open-sea thresholds applied to the coast, so the result is indicative only. The map layer “Light at HELCOM water clarity” shows where.',
    coefTitle: 'Rates and sources',
    coefText:
      'Carbon: Röhr et al. 2016 (Biogeosciences 13:6139), Table 2: 0.352 t C/ha/yr for Danish and 0.052 t C/ha/yr for Finnish eelgrass meadows at a sediment accumulation of 2.02 mm/yr; ranges for 0.32–4.20 mm/yr. Nitrogen and phosphorus: the same burial times the N:C and P:C of Danish eelgrass sediment, 109 and 17 g per 1013 g C (Kindeberg et al. 2018, Front. Mar. Sci. 5:474). For comparison, Cole & Moksnes (2016) used 12.3 kg N/ha/yr for Swedish west-coast meadows. CO₂ = C × 44/12.',
    gbifCredit: 'GBIF records come from {n} datasets, records under CC0 or CC BY 4.0 only; environmental DNA samples are left out. The datasets are listed in SOURCES.md.'
  },
  chart: {
    title: 'Area of submerged vegetation, year by year',
    yAxis: 'ha',
    band: 'band: thresholds 0.5–0.7',
    weak: 'hollow point: weaker scene, left out of the trend',
    caption: 'Hectares of vegetated seabed at threshold 0.6, scaled to the whole analysis zone from the part visible that year.',
    noData: 'no scene',
    trend: 'Theil–Sen trend ({n} reliable years): {slope} pp/yr · Spearman ρ = {rho}, p = {p}'
  },
  table: {
    title: 'Yearly data',
    year: 'Year',
    date: 'Scene',
    contrast: 'Seabed contrast',
    coverage: 'Coverage',
    sav: 'Vegetation [ha]',
    range: 'Thresholds 0.5–0.7',
    pct: '% of zone',
    depth95: 'Depth p95 [m]',
    change: 'Change [ha]',
    quality: 'Quality',
    note: 'Seabed contrast = bright sand / deep water in the green band. Coverage = share of the zone visible without clouds. Depth p95 = 95th percentile of depth (EMODnet) of vegetated pixels.'
  },
  subTable: {
    title: 'HELCOM sub-basins',
    code: 'Code',
    name: 'Sub-basin',
    photic: 'Photic [km²]',
    zostera: 'Seagrass [km²]',
    rooted: 'Rooted [km²]',
    holasZ: 'Seagrass HOLAS 3',
    holasC: 'Charophytes HOLAS 3',
    total: 'Total',
    note: 'Areas of suitable conditions (potential) in km². HOLAS 3 columns: number of 1 km cells with observations and the share of them that lie in the modelled potential.'
  },
  subCard: {
    photic: 'Photic seabed',
    zostera: 'Conditions for seagrass',
    rooted: 'Conditions for charophytes and other rooted plants',
    hard: 'Photic hard seabed',
    holasZ: 'Seagrass observations (HOLAS 3) in potential',
    holasC: 'Charophyte observations (HOLAS 3) in potential',
    hub: 'Seagrass conditions by HUB substrate',
    ofCells: 'of {n} 1 km cells',
    s2: 'Seabed visible from orbit (Sentinel-2)',
    s2Photic: 'Share of the photic seabed visible from orbit',
    fresh:
      'Too fresh for seagrass: bottom salinity here stays below 6 PSU, the HELCOM HUB limit for eelgrass beds. The meadows here are charophytes, pondweeds and other rooted plants, recorded by HOLAS 3 in {n} 1 km cells. The model leaves out sea ice, which scours shallow exposed shores every winter, so there it overstates the conditions.'
  },
  method: {
    siteTitle: 'Yearly 20×20 km analyses (Sentinel-2)',
    siteSteps: [
      'Data: Sentinel-2 L2A from the Earth Search archive (AWS), collection sentinel-2-l2a, one MGRS tile per frame. One scene per year: an August scene in which the Sen2Cor cloud mask with a 1 km buffer leaves at least 80% of the shallows, and of those the one with the highest seabed contrast. September or 15–31 July only when August has no clear scene.',
      'Scene normalisation (as in the hand-off report): the green band is rescaled so that bright sand = 1 and deep water = 0. References are picked automatically from EMODnet bathymetry: sand = the brightest 5% of 0–3 m shallows at least 300 m from land; deep water = seabed deeper than 15 m, at least 500 m from land.',
      '“Bright state” of the seabed: the 90th percentile of each pixel’s normalised brightness across good-quality scenes 2017–2026.',
      'Analysis zone: sea water (no lakes) at least 30 m from land, seabed 0–10 m deep (EMODnet), and only where the seabed is at times visible from orbit (p90 ≥ 0.2).',
      'Classification: a pixel is vegetated when it is at least 40% darker than its bright state (threshold 0.6); 3×3 median filter. The chart band shows thresholds 0.5–0.7.',
      'Scene quality: “turbid” when the seabed contrast is below 0.8 × the site median; “atypical” when the median normalised brightness of the whole seabed departs from the other years by more than 2 robust deviations (MAD), which means the normalisation failed. Such scenes are left out of the bright state, the trend and the period comparison.',
      'Robustness: the same analysis on the blue and red bands gives a ranking of years compared with Spearman correlation; correlation with seabed contrast shows the influence of water clarity. A site whose median seabed contrast is below 3 is marked as indicative only.'
    ],
    siteLimits:
      'Sentinel-2 cannot tell seagrass from other submerged plants or algal mats, so the result is “submerged vegetation” (HUB level …1B), not a species. One scene per year is a snapshot: turbid water or waves darken the seabed and inflate the result (such years are flagged). No field validation and no atmospheric correction dedicated to coastal waters. A spot vegetated for the whole decade can look like “bright seabed”. Treat the numbers as an indicator for comparisons over time, not an inventory.',
    balticTitle: 'Baltic potential (HELCOM HUB)',
    balticSteps: [
      'Area: the Helsinki Convention area including the Kattegat, divided into the 17 HELCOM sub-basins 2022 (level 2). 250 m grid in ETRS89-LAEA (EPSG:3035), the same grid as the HELCOM predictors.',
      'Photic zone (HUB “AA, Baltic photic benthos”): seabed no deeper than 2.5 × the mean Secchi depth, as the HUB fact sheet advises. Depth and Secchi come from the HELCOM / Protect Baltic predictors.',
      'Substrate: the dominant class of the HELCOM substrate predictions, i.e. sand (HUB J), soft or muddy sediment (H), coarse sediment (I) or hard seabed (A).',
      'Conditions for seagrass (Zostera marina; HUB biotopes …1B7, e.g. AA.J1B7): photic soft seabed, bottom salinity above 6 PSU and depth 1–8 m. These thresholds come from the AA.J1B7 fact sheet.',
      'Conditions for rooted plants (HUB …1B, e.g. pondweeds, charophytes, Zannichellia, Ruppia): the remaining photic soft seabed, no salinity limit.',
      'Check: the share of 1 km cells with observed seagrass or charophytes (HELCOM HOLAS 3, records 2000–2021) that contain modelled potential.'
    ],
    balticLimits:
      'This maps conditions, not occurrence: a meadow could grow here but need not. The model leaves out wave exposure, ice scour, pressures (pollution, anchoring, dredging) and colonisation history. Secchi depth and salinity come from time-averaged Copernicus reanalyses, and the substrate from a predictive model. A 250 m grid misses narrow coastal strips.',
    historyTitle: 'Seagrass then and now',
    historySteps: [
      'Now: HELCOM HOLAS 3 (2023), records of seagrass (Zostera marina) from 2000–2021 that HELCOM generalised to 5×5 km squares and cut to seabed shallower than 10 m. For Estonia, HELCOM adds modelled eelgrass.',
      'Then: GBIF records of Zostera marina from before 2000, only under CC0 1.0 or CC BY 4.0, located to within 5 km or with no uncertainty given; datasets of environmental DNA are left out.',
      'Both go onto the same HELCOM 5×5 km grid (ETRS89-LAEA, EPSG:3035, origin shifted by 2 km to match the HOLAS 3 squares) and are cut to the same seabed shallower than 10 m.',
      'Squares where bottom salinity (HELCOM predictor) stays below 5 PSU are kept but drawn faint: the water there, mostly in lagoons, is too fresh for seagrass.',
      'The divider shows the old records on its left and HOLAS 3 on its right; both layers are drawn once and only clipped as the divider moves.'
    ],
    historyLimits:
      'Records show presence only. Old surveys were fewer and covered other places than today’s monitoring, so the map shows where seagrass was recorded, not a balance of losses. A 5 km square marks an area with a record, not the meadow itself. Estonia cannot be compared at all: 150 of its 165 GBIF records from before 2000 are licensed CC BY-NC (Estonian Naturalists’ Society, Estonian University of Life Sciences herbarium), 14 of the other 15 are located only to within about 7 km, and its HOLAS 3 squares include HELCOM’s model of eelgrass.',
    s2Title: 'Seabed visible from orbit (Sentinel-2)',
    s2Steps: [
      'Data: one August Sentinel-2 L2A scene per MGRS tile per year 2022–2026 (the least cloudy one), read at 160 m and merged on the HELCOM 250 m grid.',
      'Reference: in each scene, the median green and red reflectance of cloud-free sea deeper than 25 m in the same tile, i.e. optically deep water.',
      'Seabed signal: green at least 30% above deep water, rising more than twice as much as red (water absorbs red, so light reflected by the seabed through a few metres of water is green, while turbidity and haze raise both bands), on seabed no deeper than 30 m. Surface blooms (red-edge above red) and clouds with a 320 m margin are masked.',
      'Map: “visible” where the signal appears in at least half of the years with data (minimum two); “occasionally” where it appears in fewer years. The sub-basin card compares this with the modelled photic zone.'
    ],
    s2Limits:
      'An indicator, not a measurement: turbid water and phytoplankton below the surface can mimic a seabed signal, and dark seabed (dense vegetation, mud) can hide it. Tiles without deep water have no reference. At 160–250 m, narrow coastal strips are lost.',
    terms: [
      { term: 'HELCOM', def: 'The Helsinki Commission, governing body of the Convention on the Protection of the Marine Environment of the Baltic Sea Area.' },
      { term: 'HUB', def: 'HELCOM Underwater Biotope and habitat classification: a hierarchical classification of Baltic seabed habitats (zone, substrate, biotic structures, dominant taxa).' },
      { term: 'AA', def: 'Baltic photic zone: seabed reached by enough light for photosynthesis. HUB advises mapping it as 2.5 × Secchi depth.' },
      { term: 'AA.J1B', def: 'Photic sand with rooted plants (including charophytes) covering at least 10% of the seabed.' },
      { term: 'AA.J1B7', def: 'Photic sand dominated by seagrass, the eelgrass Zostera marina (at least 50% of plant biovolume); salinity > 6 PSU, depth 1–8 m. HELCOM Red List: Near Threatened (NT).' },
      { term: 'HELCOM sub-basins', def: 'Division of the Baltic Sea into 17 assessment units (scale 2) used in the HOLAS assessments.' },
      { term: 'HOLAS 3', def: 'Third holistic assessment of the Baltic Sea (2023), covering 2016–2021; its maps of seagrass and charophytes use records from 2000–2021.' },
      { term: 'Secchi depth', def: 'Depth at which a white disc lowered into the water disappears from view; a measure of water clarity.' }
    ]
  },
  sources: {
    title: 'Sources and licences',
    intro: 'Only datasets whose licence does not require asking the authors enter the pipeline. Full register: SOURCES.md in the repository.',
    items: SOURCES_COMMON
  },
  intro: {
    baltic: 'Where on the Baltic seabed are the conditions for underwater meadows? The map combines the photic zone, substrate and salinity following HELCOM HUB definitions.',
    sites: 'Yearly Sentinel-2 analysis (August) of a 20×20 km frame: where the seabed is darker than its bright state, there is vegetation.'
  },
  entry: {
    lookNames: { classic: 'Atlas', midnight: 'Midnight' },
    lookKinds: { classic: 'Light mode', midnight: 'Dark mode' },
    lookNotes: {
      classic: 'A light map: meadows like green ink on paper.',
      midnight: 'A night map: meadows glowing in dark water.'
    },
    lookPick: 'Choose this mode',
    lookCurrent: 'current',
    lookChange: 'Change mode',
    close: 'Close'
  },
  primer: {
    view: 'About seagrass meadows',
    kicker: 'Seagrass meadows of the Baltic',
    title: 'Meadows you cannot see from the shore',
    lead: 'A few metres below the surface, on sandy seabed, grow meadows of seagrass. They are not seaweed but flowering plants: they bloom and set seed underwater. In the Baltic they live at the edge of what they can bear, because the water is brackish and often murky too.',
    whyTitle: 'Why do they matter?',
    why: [
      {
        title: 'A carbon store',
        text: 'They cover about 0.1–0.2% of the ocean floor, yet are estimated to bury about 10% of the organic carbon that settles in marine sediments each year.'
      },
      { title: 'A nursery for fish', text: 'Herring glue their eggs to plants on the seabed, and young fish hide among the leaves from predators.' },
      {
        title: 'Clearer water, calmer coasts',
        text: 'The leaves slow waves and currents, the roots bind the sand, and the meadow locks nitrogen and phosphorus into the seabed.'
      }
    ],
    threatTitle: 'What threatens them?',
    threat:
      'Above all, a lack of light. Nitrogen and phosphorus from fields and sewage feed algae that cloud the water and smother the seabed. Before the 1950s meadows covered most of inner Puck Bay (about 100 km²); by 1987 only 16 km² was left. Worldwide, close to 30% of known seagrass has disappeared since 1879.',
    helpTitle: 'What can help?',
    help: 'Meadows can come back: in 2009 Puck Bay had about 48 km² again. Cleaner water would do the most: the more light reaches the seabed, the deeper plants can grow. If the whole Baltic reached the water clarity set by HELCOM, our model gives charophytes and other rooted plants about {gain} km² more seabed with the conditions to grow. Sparing the seabed helps too: less dredging, anchoring and trawling.',
    map: 'This map shows where seagrass grows in the Baltic today, where it grew in the past and where it has the conditions to grow.',
    cta: 'See the map',
    sources: 'Sources: Fourqurean et al. 2012, Waycott et al. 2009, Węsławski et al. 2013 (after Kruk-Dowgiałło 1991), Kanstinger et al. 2018; full references under Sources.'
  }
};
