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
  stageAriaLabel: 'Map of the Baltic Sea with underwater meadow potential',

  timelineLabel: 'Analysis year',
  glossary: 'Terms',
  glossaryDesc: 'HELCOM terms and definitions used in the app.',
  close: 'Close',

  appName: 'Sea Meadows',
  loading: 'Loading data…',
  loadError: 'Data could not be loaded.',
  views: { baltic: 'Baltic potential', sites: 'Yearly analyses', numbers: 'Meadows in numbers' },
  siteAria: 'Site',
  siteLayerAria: 'Map layer',
  siteLayers: { cls: 'Vegetation', rgb: 'Image', chg: 'Change', periods: 'Periods' },
  balticLayersAria: 'Baltic map layers',
  legend: {
    potential: 'Conditions for meadows',
    sav: 'submerged vegetation',
    bare: 'bright seabed',
    nodata: 'no data (clouds)',
    gain: 'gained',
    loss: 'lost',
    stable: 'vegetated both years',
    periodsGain: 'more often in 2024–2026',
    periodsLoss: 'less often in 2024–2026',
    periodsStable: 'vegetated in both periods',
    zostera: 'conditions for Zostera (HUB …1B7)',
    rooted: 'conditions for charophytes and other rooted plants (HUB …1B)',
    hard: 'photic hard seabed',
    holasZostera: 'Zostera observed (HOLAS 3)',
    holasCharophytes: 'charophytes observed (HOLAS 3)',
    subbasins: 'HELCOM sub-basins',
    frames: '20×20 km analysis frames',
    s2Visible: 'Seabed visible from orbit',
    s2Often: 'in at least half of the Augusts 2022–2026',
    s2Sometimes: 'in some Augusts',
    clarity: 'Light at HELCOM water clarity',
    clarityZostera: 'new conditions for Zostera',
    clarityRooted: 'new conditions for rooted plants',
    clarityHard: 'new photic hard seabed',
    holasDoubtful: 'HOLAS 3 squares where bottom salinity is below 5 PSU (doubtful)',
    noltei: 'Zostera noltei records (GBIF)',
    compare: 'Zostera then and now'
  },
  layerHints: {
    potential: 'Photic zone with soft seabed, in HELCOM HUB definitions. In the Gulf of Bothnia and the inner Gulf of Finland the water is too fresh for Zostera: the green there is charophytes, pondweeds and other rooted plants.',
    s2Visible: 'Light reflected by the seabed in Sentinel-2 August scenes 2022–2026',
    holasZostera: 'HELCOM generalises Zostera records from 2000–2021 to 5×5 km squares cut to depths under 10 m, so a square marks an area with records, not the meadow itself. Dashed: bottom salinity below 5 PSU, too fresh for Zostera marina.',
    holasCharophytes: 'HELCOM generalises charophyte records from 2000–2021 to 5×5 km squares cut to depths under 10 m. North of the Åland Sea, where the water is too fresh for Zostera, these are the meadows.',
    subbasins: '17 HELCOM sub-basins 2022; click one for figures',
    frames: 'Click a frame to open its yearly analysis',
    clarity: 'Seabed that would get enough light if each sub-basin reached the HELCOM summer Secchi threshold',
    noltei: 'Dwarf eelgrass: GBIF records since 2000 (CC0 or CC BY 4.0, located to within 1 km). HELCOM publishes no map of this species.',
    compare: 'Drag the divider: Zostera marina records before 2000 (GBIF) on the left, HELCOM HOLAS 3 (records 2000–2021) on the right, both on the HELCOM 5 km grid'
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
  buttons: {
    chart: 'Chart',
    data: 'Data',
    method: 'Method',
    subbasins: 'Sub-basins',
    sources: 'Sources',
    play: 'Play',
    pause: 'Pause',
    numbers: 'In numbers',
    collapse: 'Hide details',
    expand: 'Show details'
  },
  compare: {
    left: 'Before 2000 · GBIF records',
    right: '2000–2021 · HELCOM HOLAS 3',
    handle: 'Drag to compare then and now',
    summary: '{still} of {then} squares with Zostera records from {from}–1999 ({pct}%) have Zostera in HOLAS 3. Records show presence only: a square without a recent record is no proof of loss.'
  },
  dock: {
    chart: 'Vegetated seabed',
    budget: 'Locked away a year',
    kpiPhotic: 'Photic seabed',
    kpiZostera: 'Conditions for Zostera',
    kpiVisible: 'Visible from orbit',
    kpiClarity: 'More at HELCOM clarity',
    summary: '{ha} ha of vegetation on average',
    validation: 'Check',
    perYear: 'a year'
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
    basisPotential: 'all seabed with conditions for Zostera in the frame',
    co2: 'CO₂',
    n: 'Nitrogen',
    p: 'Phosphorus',
    unitCo2: 't CO₂ a year',
    unitN: 'kg N a year',
    unitP: 'kg P a year',
    perHa: 'Per hectare of meadow a year. West: {wco2} t CO₂, {wn} kg N, {wp} kg P. East: {eco2} t CO₂, {en} kg N, {ep} kg P.',
    region: { west: 'Danish meadow rates', east: 'Finnish meadow rates' },
    caveat:
      'Burial is storage in the seabed, not a cut in the loads reaching the sea: part of these nutrients would settle elsewhere anyway. For scale, Race For The Baltic aims to cut phosphorus inputs by 500 t a year by 2030. Treat the figures as an order of magnitude.',
    noPotential: 'no seabed with conditions for Zostera (bottom salinity below 6 PSU)',
    validationTitle: 'Does the map show real meadows?',
    validationIntro:
      'Sentinel-2 sees light, not plants. Each frame is checked against data the method never used: HELCOM HOLAS 3 Zostera observations (records 2000–2021 generalised to 5 km squares, on a 1 km raster) and GBIF records of Zostera marina (CC0 or CC BY, since 2010, located to within 100 m). Here “vegetation” means vegetated in at least half of the reliable years.',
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
      holas: 'AUC: the chance that a 1 km cell with Zostera in HOLAS 3 shows more detected vegetation than a cell without (0.5 = chance, 1 = perfect). HELCOM marks whole 5×5 km squares, so this is a coarse test. “–”: HOLAS 3 marks the whole zone as Zostera, so there is nothing to compare against.',
      gbif: 'Records within 10 m of detected vegetation, against the share of the zone where that would happen by chance.',
      dark: 'Seabed 0.5–6 m deep that is never bright, so the method cannot assess it: a permanent meadow, mud or stones. Area, and AUC against HOLAS 3 as above.',
      depth: 'Share of detected vegetation deeper than 8 m, the HUB depth limit for Zostera.',
      hard: 'Share of detected vegetation on HELCOM hard or coarse substrate, where dark patches are more likely algae than seagrass.',
      spread: 'Smallest and largest vegetated share of the zone among the reliable years.'
    },
    verdict: { good: 'confirmed', partial: 'partly confirmed', weak: 'not confirmed', unverified: 'no reference' },
    lessons:
      'What the check shows: the method finds seabed that darkens against its own bright state. It follows changing vegetation on sand well, as in Puck Bay, but it misses meadows that are dense every year: they stay dark and fall outside the zone. Where HOLAS 3 shows Zostera across the whole frame, the yearly numbers describe change, not the extent of the meadow.',
    balticTitle: 'The Baltic map against GBIF records',
    balticIntro: 'Where {n} GBIF records of Zostera marina (since 2010, located to within 1 km) fall on the potential map, against the share of the sea each class covers.',
    balticRows: {
      zostera: 'Conditions for Zostera',
      rooted: 'Conditions for rooted plants',
      hard: 'Photic hard seabed',
      deep: 'Outside the photic zone',
      visible: 'Seabed visible from orbit (records in the photic zone)'
    },
    balticRecords: 'records',
    balticArea: 'of the sea area',
    clarityTitle: 'Clean water means more meadow',
    clarityIntro:
      'HELCOM sets the summer Secchi depth of good status for each open-sea area; in 2016–2021 only the Kattegat met it. If each sub-basin reached its threshold, light would reach deeper. Bars: seabed with conditions for meadows (Zostera and rooted plants) now and at the threshold.',
    clarityNow: 'now',
    clarityTarget: 'at the HELCOM threshold',
    clarityTotal: 'Whole Baltic: {now} → {target} km² of seabed with conditions for meadows (+{pct}%)',
    clarityZostera: 'of which conditions for Zostera: {now} → {target} km²',
    clarityCapture: 'If the new Zostera seabed were meadow, it would bury about {co2} t CO₂, {n} t N and {p} t P a year (central rates).',
    clarityNoZostera:
      'Zostera gains nothing here: in this model it grows at 1–8 m where bottom salinity is above 6, and wherever that holds, light already reaches 8 m. Clearer water adds seabed for charophytes, pondweeds and other rooted plants. Their burial rates in the Baltic are poorly measured, so no figure is given.',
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
    zostera: 'Zostera [km²]',
    rooted: 'Rooted [km²]',
    holasZ: 'Zostera HOLAS 3',
    holasC: 'Charophytes HOLAS 3',
    total: 'Total',
    note: 'Areas of suitable conditions (potential) in km². HOLAS 3 columns: number of 1 km cells with observations and the share of them that lie in the modelled potential.'
  },
  subCard: {
    photic: 'Photic seabed',
    zostera: 'Conditions for Zostera',
    rooted: 'Conditions for charophytes and other rooted plants',
    hard: 'Photic hard seabed',
    holasZ: 'Zostera observations (HOLAS 3) in potential',
    holasC: 'Charophyte observations (HOLAS 3) in potential',
    hub: 'Zostera by HUB substrate',
    ofCells: 'of {n} 1 km cells',
    s2: 'Seabed visible from orbit (Sentinel-2)',
    s2Photic: 'Share of the photic seabed visible from orbit',
    fresh:
      'Too fresh for Zostera: bottom salinity here stays below 6 PSU, the HELCOM HUB limit for eelgrass beds. The meadows here are charophytes, pondweeds and other rooted plants, recorded by HOLAS 3 in {n} 1 km cells. The model leaves out sea ice, which scours shallow exposed shores every winter, so there it overstates the conditions.'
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
      'Conditions for Zostera (HUB biotopes …1B7, e.g. AA.J1B7): photic soft seabed, bottom salinity above 6 PSU and depth 1–8 m. These thresholds come from the AA.J1B7 fact sheet.',
      'Conditions for rooted plants (HUB …1B, e.g. pondweeds, charophytes, Zannichellia, Ruppia): the remaining photic soft seabed, no salinity limit.',
      'Check: the share of 1 km cells with observed Zostera or charophytes (HELCOM HOLAS 3, records 2000–2021) that contain modelled potential.'
    ],
    balticLimits:
      'This maps conditions, not occurrence: a meadow could grow here but need not. The model leaves out wave exposure, ice scour, pressures (pollution, anchoring, dredging) and colonisation history. Secchi depth and salinity come from time-averaged Copernicus reanalyses, and the substrate from a predictive model. A 250 m grid misses narrow coastal strips.',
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
      { term: 'AA.J1B7', def: 'Photic sand dominated by eelgrass Zostera marina (at least 50% of plant biovolume); salinity > 6 PSU, depth 1–8 m. HELCOM Red List: Near Threatened (NT).' },
      { term: 'HELCOM sub-basins', def: 'Division of the Baltic Sea into 17 assessment units (scale 2) used in the HOLAS assessments.' },
      { term: 'HOLAS 3', def: 'Third holistic assessment of the Baltic Sea (2023), covering data from 2016–2021.' },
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
  }
};
