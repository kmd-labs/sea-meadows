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
  views: { baltic: 'Baltic potential', sites: 'Yearly analyses' },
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
    rooted: 'conditions for rooted plants (HUB …1B)',
    hard: 'photic hard seabed',
    holasZostera: 'Zostera observed (HOLAS 3)',
    holasCharophytes: 'charophytes observed (HOLAS 3)',
    subbasins: 'HELCOM sub-basins',
    frames: '20×20 km analysis frames',
    s2Visible: 'Seabed visible from orbit',
    s2Often: 'in at least half of the Augusts 2022–2026',
    s2Sometimes: 'in some Augusts'
  },
  layerHints: {
    potential: 'Photic zone with soft seabed, in HELCOM HUB definitions',
    s2Visible: 'Light reflected by the seabed in Sentinel-2 August scenes 2022–2026',
    holasZostera: '1 km cells with observations 2016–2021',
    holasCharophytes: '1 km cells with observations 2016–2021',
    subbasins: '17 HELCOM sub-basins 2022; click one for figures',
    frames: 'Click a frame to open its yearly analysis'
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
  buttons: { chart: 'Chart', data: 'Data', method: 'Method', subbasins: 'Sub-basins', sources: 'Sources', play: 'Play', pause: 'Pause' },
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
    rooted: 'Conditions for rooted plants',
    hard: 'Photic hard seabed',
    holasZ: 'Zostera observations (HOLAS 3) in potential',
    holasC: 'Charophyte observations (HOLAS 3) in potential',
    hub: 'Zostera by HUB substrate',
    ofCells: 'of {n} 1 km cells',
    s2: 'Seabed visible from orbit (Sentinel-2)',
    s2Photic: 'Share of the photic seabed visible from orbit'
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
      'Check: the share of 1 km cells with observed Zostera or charophytes (HELCOM HOLAS 3, 2016–2021) that contain modelled potential.'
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
