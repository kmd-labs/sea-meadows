import { Dict } from './i18n.types';
import { SOURCES_COMMON } from './sources';
import { OBS_EN } from './obs.en';
import { METHODS_EN } from './methods.en';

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
  views: { history: 'Seagrass then and now', conditions: 'Conditions by area', sites: 'Yearly analyses', numbers: 'Meadows in numbers' },
  squares: {
    aria: 'Seagrass conditions by area',
    legendTitle: 'Seabed with all four conditions, km² per square',
    legendTitleSub: 'Seabed with all four conditions, km² per sub-basin',
    zero: 'none',
    noShallow: 'no seabed at 1–8 m',
    legendTip:
      'The four conditions seagrass (Zostera marina) needs in HELCOM’s definitions: seabed 1–8 m deep, light at the bottom (depth no more than 2.5 × the mean Secchi depth), bottom salinity above 6 PSU and soft seabed (sand, mud or coarse sediment). Squares of {km} × {km} km. Modelled potential habitat, not observed meadows.',
    legendTipSub:
      'The four conditions seagrass (Zostera marina) needs in HELCOM’s definitions: seabed 1–8 m deep, light at the bottom (depth no more than 2.5 × the mean Secchi depth), bottom salinity above 6 PSU and soft seabed (sand, mud or coarse sediment). The 17 HELCOM sub-basins of 2022, counted from the same 250 m cells as the squares. Modelled potential habitat, not observed meadows.',
    hint: 'Click an area to see its conditions as bars: the higher, the better.',
    headline: 'km² of seabed with all four conditions',
    ofShallow: 'of {km2} km² at 1–8 m',
    noShallowHere: 'No seabed at 1–8 m in this area: no room for seagrass.',
    where: '{sub} · {lat}° N, {lon}° E',
    bars: { depth: '1⁠–⁠8 m deep', light: 'light', salinity: 'salinity', substrate: 'soft seabed', all: 'all four' },
    tips: {
      depth: 'Share of the area’s sea that is 1–8 m deep: the room seagrass has. Most of the Baltic is deeper, so this bar is short almost everywhere.',
      light: 'Share of the seabed at 1–8 m where light reaches the bottom: depth no more than 2.5 × the mean Secchi depth.',
      salinity: 'Share of the seabed at 1–8 m where the mean bottom salinity is above 6 PSU; fresher water is too fresh for seagrass.',
      substrate: 'Share of the seabed at 1–8 m that is soft: sand, mud or coarse sediment rather than rock.',
      all: 'Share of the seabed at 1–8 m with light, salinity and soft seabed at once.'
    },
    axis: '%, higher is better',
    sharesNote: '1–8 m deep: share of the area’s sea; the others: shares of its seabed at 1–8 m.',
    chartAria: 'Conditions in this area',
    clear: 'Clear the area',
    tip: '{sub}: {km2} km² of seabed with all four conditions',
    read: 'The colour says how much of an area’s seabed has all four conditions; the bars say which conditions hold it back.',
    by: { aria: 'Areas', squares: 'Squares', subbasins: 'HELCOM sub-basins' }
  },
  siteAria: 'Site',
  siteLayerAria: 'Map layer',
  siteLayers: { cls: 'Vegetation', rgb: 'Image', chg: 'Change', periods: 'Periods', years: 'Vegetation occurrence', mosaic: 'Mosaic', mquality: 'Observation quality', mdate: 'Observation dates' },
  mosaic: {
    none: 'no mosaic for this year yet',
    scenes: '{good} good, {limited} limited, {unsuitable} unsuitable scenes',
    shallow: 'reliable observation on {p}% of the shallow seabed',
    dates: 'median date {d}',
    extended: 'June or October scenes fill gaps',
    reliable: 'reliable observation',
    limited: 'limited seabed visibility',
    noObs: 'insufficient optical evidence',
    noObsTip: 'No usable satellite observation of this seabed in the season. It says nothing about seagrass: it is not seagrass loss.',
    datesFrom: 'June',
    datesTo: 'October',
    about:
      'Satellite observation quality. The mosaic is the median of the clear Sentinel-2 observations of 15 July – 30 September, after every scene was screened for clouds and their shadows, sun glint, turbid or bloom-affected water and a suspect atmospheric correction. Reliable: at least three good observations. Limited seabed visibility: fewer, or limited ones. Insufficient optical evidence: none; this is never read as the absence of seagrass.'
  },
  siteConditionsAria: 'Conditions layers',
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
    yearsCaption: 'years with vegetation (of {n})',
    yearsPick: 'click bars to show their seabed on the map (several at once)',
    yearsAll: 'show all',
    yearsTip: 'vegetated in {k} of {n} years: {ha} ha',
    yearsTipNone: 'vegetated in none of the {n} years: {ha} ha',
    zostera: 'Conditions for seagrass (model)',
    rooted: 'Conditions for charophytes (model)',
    hard: 'Photic hard seabed',
    holasZostera: 'Seagrass observed (HOLAS 3)',
    holasCharophytes: 'Charophytes observed (HOLAS 3)',
    frames: '20×20 km analysis frames',
    s2Visible: 'Seabed visible from orbit',
    s2Seen: 'in ≥ 25% of clear August–September images',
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
    s2Visible: 'Light reflected by the seabed in Sentinel-2 images from August and September 2022–2026: marked where the seabed signal shows in at least 25% of the images in which the place was free of cloud (at least four such images).',
    holasZostera:
      'HELCOM generalises records of seagrass (Zostera marina) from 2000–2021 to 5×5 km squares cut to depths under 10 m, so a square marks an area with records, not the meadow itself. Dashed: bottom salinity below 5 PSU, too fresh for seagrass.',
    holasCharophytes:
      'HELCOM generalises charophyte records from 2000–2021 to 5×5 km squares cut to depths under 10 m. North of the Åland Sea, where the water is too fresh for seagrass, these are the meadows.',
    frames: '20×20 km frames with a yearly Sentinel-2 analysis; click one to open it.',
    clarity: 'Seabed that would get enough light if each sub-basin reached the HELCOM summer Secchi threshold.',
    noltei: 'Dwarf eelgrass (Zostera noltei), a small relative of seagrass: GBIF records since 2000 (CC0 or CC BY 4.0, located to within 1 km). HELCOM publishes no map of this species.',
    then: 'Squares of the HELCOM 5×5 km grid with GBIF records of seagrass (Zostera marina) from before 2000, licensed CC0 or CC BY 4.0 and located to within 5 km. They are cut to the seabed shallower than 10 m that HOLAS 3 assesses, so both sides of the divider are alike. Estonia looks almost empty for a data reason: nearly all its old GBIF records are licensed CC BY-NC, which this app does not use, and the rest are located only to within about 7 km.',
    now: 'HELCOM HOLAS 3: records of seagrass from 2000–2021, generalised by HELCOM to the same 5×5 km squares and cut to depths under 10 m. A square marks an area with records, not the meadow itself. For Estonia, HELCOM added a model of where eelgrass is likely, so the squares there are denser than records alone would give.',
    doubtful: 'Bottom salinity below 5 PSU is too fresh for seagrass. These HOLAS 3 squares, mostly in lagoons, are most likely an effect of the 5 km generalisation, so they are drawn faint.',
    years:
      'How many years each place in the frame was vegetated, counted over the reliable years (no turbid or atypical scenes, the same as in the trend). The scale is the frame’s own: from 1 to the number of its reliable years. Where clouds hid the seabed in some year, the count is a lower bound. The method finds seabed at least 40% darker than its brightest state in 2017–2026, so a place vegetated in every year has no bright state to compare with: the highest counts are rare, and vegetation that is dense every year may not show at all. Above all, this layer shows where vegetation comes and goes.'
  },
  readout: {
    vegetation: 'Vegetation, satellite estimate',
    estimateTip: 'An estimate from one Sentinel-2 scene: seabed at least 40% darker than its own bright state (threshold 0.6), scaled to the whole analysis zone; in brackets the range at thresholds 0.5–0.7. Submerged vegetation of any species (eelgrass, other rooted plants or algae), not mapped meadow area; turbid water can inflate it and vegetation that is dense every year can be missed. Checked against HELCOM HOLAS 3 and GBIF records, not against field surveys.',
    ofZone: 'of zone',
    scene: 'Scene',
    quality: 'Quality',
    change: 'vs previous year',
    noScene: 'No Sentinel-2 L2A scene in the archive for this year.',
    periods: '2018–2020 → 2024–2026',
    zone: 'Analysis zone',
    clickHint: 'Click a frame or a sub-basin on the map',
    noChange: 'No comparison: one of the two years has no scene.',
    net: 'net',
    yearsEver: 'at least once',
    yearsHalf: 'in at least half the years',
    yearsReliable: 'reliable years: {n}'
  },
  quality: { good: 'good', turbid: 'turbid water', atypical: 'atypical brightness', clouds: 'partly cloudy', off_window: 'scene outside August' },
  lowContrast: 'Low seabed contrast here (median {c}; Puck Bay 6–7): differences between years depend on water conditions in the scene as much as on vegetation. Treat the numbers as indicative only.',
  siteFlag: 'indicative only',
  buttons: {
    share: 'Share',
    shareCopied: 'Link to this view copied',
    shareFailed: 'Could not copy the link; copy it from the address bar',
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
    chart: 'Vegetated seabed (satellite estimate)',
    budget: 'Burial a year (estimate)',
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
    still: 'Old squares also in HOLAS 3 (2000–2021)',
    records: 'Records before 2000',
    oldest: 'Oldest record',
    ofThen: 'of {n}',
    caveat: 'Records show presence only: a square without a recent record is no proof of loss, and old surveys covered other places than today’s monitoring. Estonia cannot be compared: its old records are not openly licensed, and its HOLAS 3 squares include a model.',
    budgetNote: 'Illustrative estimate, not measured here: the detected vegetation (species unknown) times burial rates of eelgrass meadows from the literature; {r}.',
    tips: {
      thenSquares: 'Squares of the HELCOM 5×5 km grid with at least one GBIF record of seagrass from before 2000, cut to the seabed HOLAS 3 assesses (shallower than 10 m).',
      nowSquares: 'Squares with seagrass in HELCOM HOLAS 3 (records 2000–2021), including the faint ones in water too fresh for seagrass.',
      still: 'Squares with an old record that also have seagrass in HOLAS 3, and their share of all squares with old records.',
      records: 'GBIF records of seagrass from before 2000 inside the assessed squares: CC0 or CC BY 4.0 only, located to within 5 km, without environmental DNA samples.',
      oldest: 'Year of the oldest GBIF record used.',
      photic: 'Seabed no deeper than 2.5 × the mean Secchi depth (HELCOM HUB photic zone “AA”), summed over the 17 HELCOM sub-basins.',
      zostera: 'Photic soft seabed at 1–8 m where bottom salinity is above 6 PSU: the HELCOM HUB conditions for seagrass beds (…1B7).',
      rooted: 'The rest of the photic soft seabed: conditions for charophytes, pondweeds and other rooted plants (HUB …1B), with no salinity limit.',
      visible: 'Seabed whose reflected light shows in at least 25% of the clear Sentinel-2 images from August and September 2022–2026.',
      clarity: 'Extra seabed with conditions for meadows if each sub-basin reached the HELCOM summer Secchi threshold. Click for the scenario.',
      meanHa: 'A satellite estimate: vegetated seabed in the analysis zone at threshold 0.6, averaged over the reliable years 2017–2026. Submerged vegetation of any species, not mapped meadow area.',
      budget: 'An illustrative estimate, not a measurement: organic carbon (as CO₂), nitrogen and phosphorus that the vegetation found by Sentinel-2 would bury in its sediment a year if it buried at the rates measured in eelgrass meadows. Central rate; below it, the range from slow to fast sediment accumulation.',
      verdict: 'How well the vegetation found by Sentinel-2 matches data the method never used: HELCOM HOLAS 3 and GBIF records.'
    }
  },
  numbers: {
    title: 'Meadows in numbers',
    intro:
      'The 20×20 km frames of the yearly analyses: how much seabed vegetation Sentinel-2 finds each August, an illustrative estimate of what it could bury in its sediment, how well the result holds up against independent data, and how much more seabed would get enough light at HELCOM’s water-clarity targets (a model scenario).',
    toc: { sites: 'Sites', budget: 'Capture', validation: 'Validation', clarity: 'Clean water' },
    sitesTitle: 'The sites, year by year',
    sitesIntro:
      'Vegetated seabed in the analysis zone of each frame, August 2017–2026. Filled points: reliable scenes, used for the trend. Hollow points: turbid or atypical scenes. Band: thresholds 0.5–0.7.',
    meanHa: 'satellite estimate, mean of reliable years',
    trend: 'trend {slope} pp/yr',
    noTrend: 'too few reliable years for a trend',
    zone: 'zone {ha} ha',
    showOnMap: 'Show on map',
    budgetTitle: 'What this vegetation could bury each year: an illustrative estimate',
    budgetIntro:
      'Not measured at these sites. The area of detected vegetation (species unknown: eelgrass, other rooted plants or algae) is multiplied by burial rates measured in eelgrass meadows elsewhere, as if all of it were eelgrass. Organic carbon (as CO₂), nitrogen and phosphorus buried in meadow sediment. Rates come from Baltic eelgrass studies: Danish meadows for the Kattegat to the Bay of Mecklenburg, Finnish meadows from the Arkona Basin eastwards. Dot: central estimate. Line: range from slow to fast sediment accumulation.',
    basisDetected: 'underwater vegetation detected by Sentinel-2 (mean of reliable years)',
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
      'Burial is storage in the seabed, not a cut in the loads reaching the sea: part of these nutrients would settle elsewhere anyway, and no meadow replaces cutting nutrient inputs at their source. For scale, Race For The Baltic aims to reduce phosphorus inflow to the Baltic by 500 t a year by 2030. Treat the figures as an order of magnitude.',
    noPotential: 'no seabed with conditions for seagrass (bottom salinity below 6 PSU)',
    validationTitle: 'Does the detected underwater vegetation match independent data?',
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
      'What the check shows: the method finds seabed that darkens against its own bright state. It follows changing vegetation on sand well, as in Puck Bay, but it misses vegetation that is dense every year: it stays dark and falls outside the zone. Where HOLAS 3 shows seagrass across the whole frame, the yearly numbers describe change, not the extent of the meadow.',
    balticTitle: 'The Baltic map against GBIF records',
    balticIntro: 'Where {n} GBIF records of seagrass (Zostera marina; since 2010, located to within 1 km) fall on the conditions layers, against the share of the sea each class covers.',
    balticRows: {
      zostera: 'Conditions for seagrass',
      rooted: 'Conditions for rooted plants',
      hard: 'Photic hard seabed',
      deep: 'Outside the photic zone',
      visible: 'Seabed visible from orbit (records in the photic zone)'
    },
    balticRecords: 'records',
    balticArea: 'of the sea area',
    clarityTitle: 'Clearer water: more seabed with enough light (a scenario)',
    clarityIntro:
      'HELCOM sets the summer Secchi depth of good status for each open-sea area; in 2016–2021 only the Kattegat met it. In this model scenario each sub-basin reaches its threshold, so light reaches deeper; it shows where the conditions would allow meadows, not that meadows would grow there. Bars: seabed with conditions for meadows (seagrass and rooted plants) now and at the threshold.',
    clarityNow: 'now',
    clarityTarget: 'at the HELCOM threshold',
    clarityTotal: 'Whole Baltic: {now} → {target} km² of seabed with conditions for meadows (+{pct}%)',
    clarityZostera: 'of which conditions for seagrass: {now} → {target} km²',
    clarityCapture: 'A hypothetical upper bound, not a forecast: if seagrass grew on all the new seabed, it would bury about {co2} t CO₂, {n} t N and {p} t P a year (central rates).',
    clarityNoZostera:
      'Seagrass gains nothing here: in this model it grows at 1–8 m where bottom salinity is above 6, and wherever that holds, light already reaches 8 m. Clearer water adds seabed for charophytes, pondweeds and other rooted plants. Their burial rates in the Baltic are poorly measured, so no figure is given.',
    clarityFactor: 'Secchi ×{k}',
    clarityNote:
      'Scenario: the Secchi depth of the HELCOM predictors multiplied by each sub-basin’s threshold / 2016–2021 average (HELCOM 2023, water clarity core indicator), then the photic zone and classes recomputed as in the conditions layers. Open-sea thresholds applied to the coast, so the result is indicative only.',
    coefTitle: 'Rates and sources',
    coefText:
      'Carbon: Röhr et al. 2016 (Biogeosciences 13:6139), Table 2: 0.352 t C/ha/yr for Danish and 0.052 t C/ha/yr for Finnish eelgrass meadows at a sediment accumulation of 2.02 mm/yr. The ranges are this site’s own scaling with the paper’s regional totals at 0.32 and 4.20 mm/yr: the paper gives per-hectare rates only at 2.02 mm/yr. Nitrogen and phosphorus: the same burial times the N:C and P:C of Danish eelgrass sediment, derived here from the mean stocks in the top 10 cm, 109 and 17 g per 1013 g C (Kindeberg et al. 2018, Front. Mar. Sci. 5:474; the medians are lower). For comparison, Cole & Moksnes (2016) measured 12.3 kg N/ha/yr net accumulation in one restored bed on the Swedish west coast. CO₂ = C × 44/12.',
    gbifCredit: 'GBIF records come from {n} datasets, records under CC0 or CC BY 4.0 only; environmental DNA samples are left out.'
  },
  chart: {
    title: 'Submerged vegetation estimated from Sentinel-2, year by year',
    yAxis: 'ha',
    band: 'band: thresholds 0.5–0.7',
    weak: 'hollow point: weaker scene, left out of the trend',
    caption: 'Hectares of vegetated seabed at threshold 0.6, scaled to the whole analysis zone from the part visible that year.',
    noData: 'no scene',
    trend: 'Theil–Sen trend ({n} reliable years): {slope} pp/yr · Spearman ρ = {rho}, p = {p}'
  },
  yearLine: {
    aria: 'Vegetated seabed in the {site} frame, year by year: {values}.',
    tip: '{year}: vegetated {ha} ha ({pct}% of the zone) · thresholds 0.5–0.7: {range} ha · {quality}',
    weak: 'left out of the trend'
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
    balticTitle: 'The conditions layers for seagrass and charophytes (HELCOM HUB)',
    balticSteps: [
      'Area: the Helsinki Convention area including the Kattegat, divided into the 17 HELCOM sub-basins 2022 (level 2). 250 m grid in ETRS89-LAEA (EPSG:3035), the same grid as the HELCOM predictors.',
      'Photic zone (HUB “AA, Baltic photic benthos”): seabed no deeper than 2.5 × the mean Secchi depth, as the HUB sheet for AA advises (the HUB technical report uses × 2 for the 1% light level, which would give a shallower zone). Depth and Secchi come from the HELCOM / Protect Baltic predictors.',
      'Substrate: the dominant class of the HELCOM substrate predictions, i.e. sand (HUB J), soft or muddy sediment (H), coarse sediment (I) or hard seabed (A).',
      'Conditions for seagrass (Zostera marina; HUB biotopes …1B7, e.g. AA.J1B7): photic soft seabed, bottom salinity above 6 PSU and depth 1–8 m. These thresholds come from the AA.J1B7 fact sheet.',
      'Conditions for rooted plants (HUB …1B, e.g. pondweeds, charophytes, Zannichellia, Ruppia): the remaining photic soft seabed, no salinity limit.',
      'Check: the share of 1 km cells with observed seagrass or charophytes (HELCOM HOLAS 3, records 2000–2021) that contain modelled potential.'
    ],
    balticLimits:
      'This maps conditions, not occurrence: a meadow could grow here but need not. The model leaves out wave exposure, ice scour, pressures (pollution, anchoring, dredging) and colonisation history. Secchi depth and salinity come from time-averaged Copernicus reanalyses, and the substrate from a predictive model. A 250 m grid misses narrow coastal strips.',
    conditionsTitle: 'Conditions by area',
    conditionsSteps: [
      'Squares: the HELCOM area in 200 squares of 55 × 55 km in ETRS89-LAEA (EPSG:3035): the size, in 5 km steps, and the placement of the grid that give 200 squares. A square is kept when at least 5% of it is sea and most of that sea lies in the HELCOM area (the Skagerrak is left out); it is named after the HELCOM sub-basin holding most of its water.',
      'Sub-basins: the same counts for the 17 HELCOM sub-basins of 2022. Each 250 m cell counts in the sub-basin its centre falls in; cells at the coast that the simplified sub-basin outlines miss count in the nearest one within 3 km. Per sub-basin, the seabed with all four conditions agrees with the conditions layers (HELCOM HUB) to within 4% (5% in the Åland Sea).',
      'Data: the HELCOM / Protect Baltic predictors at 250 m, as for the conditions layers (HELCOM HUB): depth, mean Secchi depth, mean bottom salinity and the predicted substrate classes.',
      'Conditions, from the HUB fact sheet for seagrass on sand (AA.J1B7): seabed 1–8 m deep; light at the bottom (depth no more than 2.5 × the mean Secchi depth); mean bottom salinity above 6 PSU; soft seabed (the dominant predicted substrate is sand, mud or coarse sediment, not hard).',
      'Bars: the share of the area’s sea that is 1–8 m deep, and of that seabed the shares with light, with salinity above 6 PSU, with soft seabed and with all of them at once. The higher the bar, the better the conditions.',
      'Colour: the area of seabed with all four conditions, in km² (squares: under 10, 10–50, 50–150, 150–300, 300 and more; sub-basins: under 250, 250–500, 500–1,000, 1,000–2,000, 2,000 and more); grey where an area has seabed at 1–8 m but none of it with all four, no colour where it has none at 1–8 m.'
    ],
    conditionsLimits:
      'The areas sum up the conditions layers (the same data and rules), so they share their limits: they show conditions, not meadows; wave exposure, ice, pressures and colonisation history are left out; Secchi depth and salinity are long-term means and the substrate is a prediction; a 250 m grid misses narrow coastal strips. The bars are shares, so an area with only a little shallow seabed can have tall bars: its colour, the area in km², says how much seabed that is. A 55 km square mixes different coasts, a sub-basin even more.',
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
    terms: [
      { term: 'HELCOM', def: 'The Helsinki Commission, governing body of the Convention on the Protection of the Marine Environment of the Baltic Sea Area.' },
      { term: 'HUB', def: 'HELCOM Underwater Biotope and habitat classification: a hierarchical classification of Baltic seabed habitats (zone, substrate, biotic structures, dominant taxa).' },
      { term: 'AA', def: 'Baltic photic zone: seabed reached by enough light for photosynthesis. The HUB sheet for AA advises mapping it as 2.5 × Secchi depth (the HUB technical report uses × 2 for the 1% light level).' },
      { term: 'AA.J1B', def: 'Photic sand with rooted plants (including charophytes) covering at least 10% of the seabed.' },
      { term: 'AA.J1B7', def: 'Photic sand dominated by seagrass, the eelgrass Zostera marina (at least 50% of plant biovolume); salinity > 6 PSU, depth from 1 to about 8 m. HELCOM Red List: Near Threatened (2013), Vulnerable (2025).' },
      { term: 'HELCOM sub-basins', def: 'Division of the Baltic Sea into 17 assessment units (scale 2) used in the HOLAS assessments.' },
      { term: 'HOLAS 3', def: 'Third holistic assessment of the Baltic Sea (2023), covering 2016–2021; its maps of seagrass and charophytes use records from 2000–2021.' },
      { term: 'Secchi depth', def: 'Depth at which a white disc lowered into the water disappears from view; a measure of water clarity.' }
    ]
  },
  sources: {
    title: 'Sources and licences',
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
    formatTitle: 'How would you like to explore seagrass meadows?',
    formatKicker: 'Choosing the form of the introduction',
    formatLead: 'This only chooses the form of the introduction: the content is the same. You can return to the story at any time from the view menu, and change the form with the button at the top.',
    formatRecommended: 'recommended',
    formats: {
      cards: {
        kind: 'Carousel',
        name: 'Cards',
        note: 'A few short cards, one after another. Turn them with the buttons, the arrow keys or a swipe.'
      },
      scroll: {
        kind: 'Scrolling page',
        name: 'Story',
        note: 'One long page: you scroll the text and the map beside it changes with it, as in a story map.'
      }
    },
    formatPick: 'Choose this form',
    formatCurrent: 'current',
    formatChange: 'Change the introduction format',
    close: 'Close'
  },
  primer: {
    view: 'The story of seagrass meadows',
    guideView: 'How to use the map',
    slides: [
      {
        id: 'cover',
        kicker: 'Seagrass meadows of the Baltic',
        title: 'Meadows you cannot see from the shore',
        text: [
          'A few metres below the surface, on sandy seabed, grow meadows of seagrass. In the Baltic they live at the edge of what they can bear: the water is brackish, often murky, and in the north already too fresh.',
          'A short story: what these meadows are, what they need, why they disappear and how they come back. The map changes along with it.'
        ]
      },
      {
        id: 'what',
        kicker: 'What a seagrass meadow is',
        title: 'A grass that flowers underwater',
        text: [
          'Seagrass (Zostera marina, eelgrass) is a flowering plant, not a seaweed. It has roots and rhizomes that bind the sand, and narrow ribbon-like leaves. It flowers and sets seed underwater, and its rhizomes spread it into dense meadows. In the western Baltic grows dwarf eelgrass (Zostera noltei) too.',
          'Baltic meadows are often mixed: next to seagrass grow plants of freshwater origin such as pondweeds, horned pondweed and wigeongrass. In the north seagrass rarely flowers and its seeds do not ripen; it lives on through its rhizomes.'
        ],
        fact: { value: '800–1600 years', label: 'the age seagrass clones can reach in the Finnish archipelago' },
        source: 'Boström et al. 2014'
      },
      {
        id: 'europe',
        kicker: 'Europe',
        title: 'Meadows along Europe’s coasts',
        text: [
          'Seagrass beds have been recorded along most of Europe’s coasts, from northern Norway to the Mediterranean and the Black Sea. On the map, each square of 20 km holds at least one record of a seagrass bed shared with EMODnet, of any seagrass species: eelgrass in the north, for example, and Posidonia in the Mediterranean.',
          'It is a compilation of surveys of many dates and methods, not a complete inventory: an empty coast often means no shared survey rather than no meadow. The coasts of Estonia and Finland, for example, are empty here, while HELCOM’s data on the following cards record seagrass there.'
        ],
        fact: { value: '1,915', label: 'squares of 20 km with a record of a seagrass bed (EMODnet, 2025)' },
        source: 'EMODnet Seabed Habitats 2025; land: Natural Earth'
      },
      {
        id: 'chara',
        kicker: 'Charophytes',
        title: 'Meadows of algae that look like plants',
        text: [
          'Charophytes are green algae built like plants: a stem with whorls of branches, held to the seabed by rhizoids instead of roots. Many coat themselves in calcium carbonate, hence their name, stoneworts.',
          'Most species come from fresh water. In the Baltic they form meadows where the water is freshest and calmest: in shallow bays, lagoons and in the north. Some are on the HELCOM Red List.'
        ],
        fact: { value: '51,825', label: '1 km cells with charophytes in the Gulf of Bothnia' },
        source: 'HELCOM HOLAS 3; HELCOM Red List'
      },
      {
        id: 'needs',
        kicker: 'Conditions',
        title: 'What a seagrass meadow needs',
        text: ['The light dots on the map are seabed that meets the HELCOM conditions for seagrass in this site’s model.'],
        points: [
          { title: 'Light', text: 'On average about 11% of the surface light has to reach the seabed. In murky water a meadow ends shallower.' },
          { title: 'Salt', text: 'It is a marine plant. In the Baltic it reaches about 5–6 PSU (practical salinity units; 1 PSU is roughly 1 g of salt per kilogram of water); HELCOM sets its habitat above 6 PSU.' },
          { title: 'Soft seabed', text: 'Sand or mud for the rhizomes to root in; in the Baltic usually at 1–8 m.' },
          { title: 'Calm', text: 'Shelter from strong waves and ice, and seabed not torn up by trawling, dredging and anchors.' }
        ],
        source: 'Duarte 1991; Boström et al. 2014; HELCOM HUB'
      },
      {
        id: 'north',
        kicker: 'The north',
        title: 'Why there are none in the north',
        text: [
          'The Baltic is salt water from the North Sea, diluted by rivers. On the shallow seabed of the Kattegat it has about 24 PSU, in the Arkona Basin about 9, in the Gotland Basin about 6, in the Bothnian Sea about 5, and at the northern end of the Gulf of Bothnia about 2.',
          'The northernmost seagrass was found in the Rauma archipelago in Finland, at 5.6 PSU. That is a little beyond the model’s reach: HELCOM’s conditions (above 6 PSU) end at about 60° N. Beyond it the water is too fresh, and in winter ice locks the shallow seabed. Yet the north is not empty: charophytes, pondweeds and other freshwater plants form its meadows.',
          'The Gulf of Finland has the same limit, running north–south: the water freshens towards the Neva, below 4.5 PSU at the surface east of about 27° E and below 2 near its mouth. The easternmost seagrass squares of HELCOM HOLAS 3 lie at about 26.6° E off the Estonian coast, where HOLAS 3 also uses HELCOM’s eelgrass model.'
        ],
        fact: { value: '61° N', label: 'the northernmost seagrass found in the Baltic' },
        source: 'median bottom salinity down to 10 m from HELCOM data; Boström et al. 2014'
      },
      {
        id: 'why',
        kicker: 'Why it matters',
        title: 'Why they matter',
        text: [
          'These functions are documented in the scientific literature; this site does not measure them at the meadows it shows.',
          'When a meadow disappears it can give back what it stored: on the Swedish west coast, eelgrass loss is estimated to have released about 60 t of carbon and 6.6 t of nitrogen per hectare, as the unprotected sediment eroded.'
        ],
        points: [
          { title: 'A carbon store', text: 'They cover less than 0.2% of the ocean area, yet are estimated to bury roughly 10% of the organic carbon buried in the oceans each year.' },
          { title: 'A nursery for fish', text: 'Herring glue their eggs to plants on the seabed, and young fish hide among the leaves from predators.' },
          { title: 'Clearer water', text: 'The leaves slow waves and currents, the roots bind the sand, and the meadow locks nitrogen and phosphorus into the seabed.' }
        ],
        source: 'Fourqurean et al. 2012; Kanstinger et al. 2018; Moksnes et al. 2021',
        more: [
          {
            title: 'What people have made from seagrass',
            intro: 'Almost always from eelgrass washed ashore, not from living meadows.',
            items: [
              {
                title: 'Roofs on Læsø (Denmark)',
                text: 'Roofs of washed-up eelgrass, laid in a thick layer that insulates; the salt in the grass is said to make it hard to burn.',
                url: 'https://videnskab.dk/naturvidenskab/aalegraes-er-vaerdifuldt-paa-din-havbund-og-paa-dit-hus/'
              },
              {
                title: 'Mattresses (Netherlands)',
                text: 'Dried eelgrass filled mattresses; on Wieringen and Texel many families lived from gathering it.',
                url: 'https://www.bnnvara.nl/vroegevogels/artikelen/hoe-zeegras-uit-onze-zeeen-verdween'
              },
              {
                title: 'Dikes (Zuiderzee)',
                text: 'Dikes of compacted eelgrass held by wooden stakes; the last one survives on Wieringen.',
                url: 'https://en.hhnk.nl/steenglooiing-westzaner-zeedijk'
              },
              {
                title: 'Acoustic panels (Denmark)',
                text: 'Søuld makes sound-absorbing panels from eelgrass gathered on Danish shores, about 200 tonnes a year.',
                url: 'https://www.sould.dk/'
              },
              {
                title: 'Insulation (Denmark)',
                text: 'Insulation batts of eelgrass from Læsø: fire class E without treatment, insulating about as well as mineral wool (Danish EPA report, 2018).',
                url: 'https://www2.mst.dk/Udgiv/publikationer/2018/06/978-87-93710-35-1.pdf'
              }
            ],
            note: 'Living meadows are protected: in Germany as biotopes (§ 30 BNatSchG), in Finland as a habitat type since the 2023 Nature Conservation Act, and in Sweden they can be designated biotope protection areas.'
          }
        ]
      },
      {
        id: 'loss',
        kicker: 'Losses',
        title: 'How the meadows disappeared',
        text: [
          'Before the 1950s meadows are reported to have covered most of the seabed of inner Puck Bay (about 105 km²), and about 16 km² in 1987; a 2025 model-based study puts the loss of eelgrass cover in the Puck Lagoon since 1957 at 84–99%. In Denmark a seagrass disease destroyed a large part of the meadows in the 1930s; today a model gives them about 2,200 km² of possible range against about 7,000 km² in the past.',
          'Meadows also end shallower: on Denmark’s open coasts they reached 7 m on average in 1880–1930, and 4.3–5.4 m in 1989–2010. Worldwide, 29% of the known seagrass area has disappeared since 1879.'
        ],
        fact: { value: '84–99%', label: 'of eelgrass cover lost in the Puck Lagoon since 1957, by a habitat model' },
        source: 'Jankowska 2017; Janowski et al. 2025; Staehr et al. 2019; Boström et al. 2014; Waycott et al. 2009'
      },
      {
        id: 'pressures',
        kicker: 'Threats',
        title: 'Protected on paper',
        text: [
          'Lack of light is considered one of the main pressures on Baltic meadows. Nitrogen and phosphorus from fields and sewage feed phytoplankton and epiphytes that cloud the water and overgrow the leaves. In HELCOM’s assessment of 2016–2021, chlorophyll, the measure of blooms, was in good status in the open sea only in the Kattegat and Kiel Bay.',
          'Eutrophication is not the only factor: depth, sediment, waves and ice, salinity, temperature and grazing also decide where meadows grow. And bottom trawling, dredging, anchors and propellers tear up the seabed. Protected areas cover about 16.5% of the Baltic (the target is 30%), but many lack measures that would really protect the seabed.'
        ],
        fact: { value: '16.5%', label: 'of the Baltic in protected areas; the 2030 target is 30%' },
        source: 'HELCOM, State of the Baltic Sea 2023; HELCOM chlorophyll-a indicator 2023'
      },
      {
        id: 'recovery',
        kicker: 'Recovery',
        title: 'How meadows come back',
        text: [
          'A meadow can come back only where what drove the loss has eased, and a natural return needs a meadow nearby to send rhizomes and seeds, and a calm seabed.',
          'Puck Bay shows how uncertain recovery is. About 48 km² of eelgrass is reported for 2009, up from about 16 km² in 1987, but both figures are second-hand; a 2013 habitat map gives about 3 km² of eelgrass beds, and a 2025 model-based study finds 84–99% of the 1957 cover lost. Whether the meadows came back after the 1980s, and how far, is not settled, and nothing here shows what caused the changes.',
          'Where meadows are gone entirely, divers plant shoots from donor meadows. Planting is not yet restoration: success means plants that survive, spread and persist for years. In a worldwide review of 1,786 planting trials an estimated 37% survived; large plantings, sites freed of past threats and healthy meadows nearby did better.'
        ],
        fact: { value: '37%', label: 'of 1,786 seagrass planting trials worldwide that survived' },
        source: 'Jankowska 2017; Boström et al. 2014; Węsławski et al. 2013; Janowski et al. 2025; van Katwijk et al. 2016'
      },
      {
        id: 'restore',
        kicker: 'Restoration',
        title: 'Who brings meadows back',
        text: [
          'Around the Baltic, research institutes, foundations, NGOs and volunteers plant eelgrass where it has gone. Most move shoots by hand, one at a time, from a healthy donor meadow; seeding has so far worked poorly: in seeding trials up to 99.9% of the seeds have been lost. Each project below links to its own page.'
        ],
        points: [
          {
            title: 'GEOMAR, Kiel (Germany)',
            text: 'ZOBLUC: volunteer divers trained in a citizen-science programme replant shoots one by one, about 8 per m², in nine areas from Holnis to Fehmarn, with Sea Shepherd Germany, Mission Förde, Lake Divers, SeaGCon and Greenpeace.',
            url: 'https://www.geomar.de/en/news/article/start-in-die-unterwasser-pflanzsaison'
          },
          {
            title: 'IOW, Warnemünde (Germany)',
            text: 'SEAGUARD-HIGHRES (2025–2029, funded by WWF Germany) models Greifswald Bay in fine detail to pick the places where seagrass can last.',
            url: 'https://www.iow.de/project/383/seaguard-highres.html'
          },
          {
            title: 'University of Southern Denmark',
            text: 'In Horsens Fjord 14,400 shoots were planted on 51 × 78 m; two years later the plot held about 70 times as many shoots and the vegetated area had grown from 768 to 1,282 m² (university news, 2022). In Vejle Fjord 84,000 shoots went on 3.43 ha.',
            url: 'https://www.sdu.dk/da/nyheder/forskningsnyheder/endelig-breder-aalegraesset-sig'
          },
          {
            title: 'Tænketanken Hav: Danmark Planter Ålegræs',
            text: 'Snorkellers and volunteers plant eelgrass and collect data with the University of Southern Denmark; in 2024–2026 more than 4,000 people planted 2.3 ha in 91 plantings.',
            url: 'https://www.taenketankenhav.dk/aalegraes'
          },
          {
            title: 'University of Gothenburg: ZORRO (Sweden)',
            text: 'Since 2011: sand capping, planting by divers, drone and satellite monitoring; a 2025 handbook sums up 59 plantings at 37 sites on the west coast and in the Baltic.',
            url: 'https://www.gu.se/en/research/zorro'
          },
          {
            title: 'Skärgårdsstiftelsen and WWF Sweden',
            text: '“Skydd under ytan” (2019–2022): 25 mooring buoys at Nåttarö in the Stockholm archipelago, so boats need not anchor in the meadow, and a trial of replanting eelgrass.',
            url: 'https://skargardsstiftelsen.se/app/uploads/2023/01/Slutrapport-Skydd-under-ytan-2022.pdf'
          },
          {
            title: 'John Nurminen Foundation, Metsähallitus and Helsinki',
            text: 'Eelgrass planted in 2024–2025 off Lauttasaari, in natural sediment and on imported sand, the first such trial in Finland; early results are described as cautiously positive, and long-term establishment is not yet known.',
            url: 'https://www.hel.fi/fi/uutiset/vedenalaisia-niittyja-helsingin-edustalle'
          },
          {
            title: 'University of Tartu (Estonia)',
            text: 'In 2022 eelgrass from a nearby meadow was planted at 2–5 m at three sites off the island of Prangli.',
            url: 'https://sisu.ut.ee/v66rliikidejakliimamuutustem6ju/climate-change-effects/?lang=en'
          },
          {
            title: 'University of Gdańsk and the MARE Foundation (Poland)',
            text: '2025: a pilot planting of eelgrass seedlings in Puck Bay, comparing ways of transplanting.',
            url: 'https://www.ug.edu.pl/news/en/node/9175'
          },
          {
            title: 'ZOSTERA project, Puck Bay (Poland)',
            text: '2010–2015: the Inter-municipal Association of Puck Bay, the National Marine Fisheries Research Institute and IO PAN worked to bring back the natural range of eelgrass in inner Puck Bay.',
            url: 'https://old.iopan.pl/projects/Zostera/'
          }
        ],
        more: [
          {
            title: 'Where to see a meadow yourself',
            intro: 'Marked snorkel trails over Baltic meadows. They are shallow, but never snorkel alone.',
            items: [
              {
                title: 'Kolaviken snorkel trail, Hanko (Finland)',
                text: 'About 500 m long and 1–2.5 m deep, six stations over seagrass beds with straight-nosed pipefish and flounder; run by Tvärminne Zoological Station.',
                url: 'https://www.helsinki.fi/en/research-stations/tvarminne-zoological-station/visitors/kolaviken-snorkel-trail'
              },
              {
                title: 'Nåttarö, Stockholm archipelago (Sweden)',
                text: 'Signs on the seabed tell about eelgrass meadows, wrack belts and charophyte forests; the trail is marked by yellow buoys.',
                url: 'https://www.naturkartan.se/sv/stockholms-lan/badplats-bp7'
              },
              {
                title: 'Stora Karlsö, Gotland (Sweden)',
                text: 'A snorkel trail with bladder wrack, eelgrass, crustaceans, snails and small fish.',
                url: 'https://www.lansstyrelsen.se/gotland/om-oss/nyheter-och-press/nyheter---gotland/2026-07-30-utforska-gotland-under-vattenytan.html'
              },
              {
                title: 'Stenderup Hage, Little Belt (Denmark)',
                text: 'A dive and snorkel site at 0–6 m with much life in the eelgrass: pipefish, blennies, sticklebacks and flatfish. Mark yourself at the surface: anglers and boats use it.',
                url: 'https://www.visitdenmark.com/denmark/plan-your-trip/stenderup-hage-gdk1078136'
              },
              {
                title: 'Kalvehave underwater path, South Zealand (Denmark)',
                text: 'Red buoys lead over sand, a stone reef, eelgrass and seaweed; open all year and fine for beginners and children.',
                url: 'https://www.visitdenmark.com/denmark/plan-your-trip/underwater-path-near-kalvehave-harbour-gdk1110664'
              }
            ]
          },
          {
            title: 'How not to harm a meadow',
            items: [
              {
                title: 'Do not anchor in it',
                text: 'Anchors tear up rhizomes and shoots; anchor on bare sand or use a mooring buoy.',
                url: 'https://www.schleswig-holstein.de/DE/landesregierung/themen/kueste-wasser-meer/aktionsplan-ostseeschutz/oekosystem/pflanzen/seegras'
              },
              {
                title: 'Float, do not stand',
                text: 'Keep good buoyancy, fin gently so you do not stir up silt, do not kneel or stand on plants, and enter the water over sand.',
                url: 'https://bsac.com/advice-and-support/protect-our-seas/diver-snorkeller-guidelines'
              },
              {
                title: 'Leave the plants',
                text: 'Do not pull up seagrass: in Germany destroying a meadow is forbidden by law.',
                url: 'https://www.gesetze-im-internet.de/bnatschg_2009/__30.html'
              }
            ]
          }
        ],
        source: 'the project pages linked above'
      },
      {
        id: 'choice',
        kicker: 'What next?',
        title: 'That was the main story',
        text: [
          'You now know the Baltic seagrass meadows: what they are, what they need, why they vanished from the north and how they return.',
          'You can read on, as a few curiosities are still to come, or go straight to a quick guide to the map, the main part of this app.',
          'You can come back to this story at any time: it is in the view menu, in the top right corner.'
        ]
      },
      {
        id: 'curio1',
        kicker: 'A curiosity',
        title: 'Houses in seagrass hats',
        text: [
          'On the Danish island of Læsø, in the Kattegat, houses were roofed for centuries with eelgrass washed ashore by the sea. Such a roof can be up to one and a half metres thick and weigh several dozen tonnes.',
          'About 30 of these roofs survive, and the oldest are over 300 years old. According to accounts, the salt the grass soaks up keeps it from rotting.'
        ],
        fact: { value: '300+ years', label: 'the age of the oldest eelgrass roofs on Læsø' },
        source: 'VisitDenmark; Wikipedia, Seaweed roofs on Læsø'
      },
      {
        id: 'curio2',
        kicker: 'A curiosity',
        title: 'The plant that returned to the sea',
        text: [
          'Seagrass descends from land plants that went back to the sea. It kept its flowers and seeds but lost part of its land equipment: its genome lacks the genes for stomata, the pores through which land plants exchange gases.',
          'The genome of eelgrass was read in 2016: the first marine flowering plant to be fully sequenced, to its authors’ knowledge.'
        ],
        fact: { value: '2016', label: 'the year the eelgrass genome was read, the first of a marine flowering plant' },
        source: 'Olsen et al. 2016'
      },
      {
        id: 'curio3',
        kicker: 'A curiosity',
        title: 'The pregnant father',
        text: [
          'The broad-nosed pipefish of the meadows, a close relative of the fish in the photo on one of the earlier cards, has its roles reversed: several females pass their eggs into a closed brood pouch on the male’s tail, and he fertilises them and for several weeks supplies the embryos with oxygen and food.',
          'It lives among seagrass, and HELCOM notes that the meadows that are its habitat have clearly deteriorated in the Baltic region.',
          'The pipefish lives in other seas too. Two other kinds of life are found nowhere but in the Baltic:'
        ],
        points: [
          {
            title: 'Narrow wrack (Fucus radicans)',
            text: 'The only seaweed species known only from the Baltic, described in 2005 from the Swedish coast of the Bothnian Sea. It split from bladder wrack after the Baltic formed: within the last 400 years by one genetic estimate, longer ago by later studies.',
            url: 'https://doi.org/10.1186/1471-2148-9-70'
          },
          {
            title: 'Baltic ringed seal (Pusa hispida botnica)',
            text: 'A subspecies of the ringed seal that lives only in the Baltic Sea.',
            url: 'https://www.gbif.org/species/5219373'
          }
        ],
        fact: { value: 'weeks', label: 'how long a male pipefish carries the embryos in his brood pouch' },
        source: 'HELCOM Red List: Syngnathus typhle; Bergström et al. 2005; Pereyra et al. 2009; GBIF: Pusa hispida botnica'
      },
      {
        id: 'curio4',
        kicker: 'A curiosity',
        title: 'The odd Kaliningrad Oblast',
        text: [
          'On the map the coast of the Kaliningrad Oblast looks unlike the rest: in the Vistula and Curonian lagoons the squares lie at even steps, and along the open coast only thin slivers of them are left.',
          'Only Denmark, Germany, Estonia and Finland reported data for HOLAS 3, so these squares come from older HELCOM sets. The grid is a trace of how the data were recorded, not the shape of meadows, and the lagoons are too fresh for seagrass, so the map draws them as doubtful.'
        ],
        fact: { value: '10 km', label: 'the spacing of the squares in the lagoons: a trace of a data grid, not of meadows' },
        source: 'HELCOM HOLAS 3; HELCOM HUB'
      },
      {
        id: 'map',
        kicker: 'A guide',
        title: 'How to use the map',
        text: ['The map is the main part of the app, and a few gestures are enough to read it. You switch between its views with the menu in the top right corner:'],
        points: [
          { title: 'Layers and legend', text: 'The bar at the bottom switches layers on and off. The legend tells what the colours mean, and the (i) sign opens a longer description.' },
          { title: 'Then and now', text: 'Drag the divider on the map to compare records from before 2000 with today’s observations.' },
          { title: 'Frames, years and numbers', text: 'In the yearly analyses pick a frame and a year, and “Key numbers” opens the view’s main figures.' },
          { title: 'The odd Kaliningrad Oblast', text: 'In the “Seagrass then and now” view the (?) sign by the Kaliningrad Oblast explains why its squares look so odd.' }
        ]
      }
    ],
    viewNotes: {
      observatory: 'the start: HOLAS 3 squares on one map, with key figures and what the data can and cannot say.',
      history: 'any two datasets side by side with a divider between them, from records before 2000 against HOLAS 3 to EMODnet habitat maps.',
      conditions: 'the Baltic in 200 squares or in the 17 HELCOM sub-basins, each rated for the conditions seagrass needs; a click shows them as bars.',
      sites: '20×20 km frames where we measure seabed vegetation each year from Sentinel-2 images; the conditions for seagrass and for charophytes in HELCOM’s definitions can be laid over the image.',
      numbers: 'vegetated area year by year, illustrative estimates of carbon, nitrogen and phosphorus burial, the validation and a clearer-water scenario.',
      data: 'every dataset with its metadata, licence and downloads.',
      methods: 'what kind of information each layer is, where it comes from, its limitations, and the references.'
    },
    legend: {
      now: 'seagrass records 2000–2021 (HOLAS 3)',
      then: 'records before 2000 (GBIF)',
      chara: 'charophytes (HOLAS 3)',
      cond: 'seabed with conditions for seagrass (model)',
      fresh: 'too fresh for seagrass',
      sal: 'surface salinity (HELCOM)',
      good: 'chlorophyll in good status (HELCOM, 2016–2021)',
      notGood: 'not in good status',
      pin: 'project site, numbered as in the list (no. 4 plants all around Denmark)'
    },
    viz: {
      floor: 'The ocean area: seagrass covers less than 0.2%',
      carbon: 'Organic carbon buried in the oceans each year: roughly 10% under seagrass',
      shareNote: 'One square = 0.1%, 1,000 in each block (Fourqurean et al. 2012, quoting Duarte et al. 2005 for the 10%)',
      past: 'Eelgrass in Danish waters in the past: about 7,000 km²',
      today: 'Possible range today, by a model: about 2,200 km²',
      areaNote: 'One square = 5 × 5 km, the square of HELCOM’s maps (Staehr et al. 2019)'
    },
    fish: {
      snout: 'long, tube-like snout',
      rings: 'body in bony rings',
      fin: 'dorsal fin',
      pouch: 'the male’s brood pouch, with the embryos',
      caption: 'Broad-nosed pipefish (Syngnathus typhle), male; a sketch, not to scale'
    },
    europe: {
      legend: 'a 20 km square with at least one record of a seagrass bed',
      note: 'EMODnet Seabed Habitats, Seagrass cover (EOV) 2025: compiled records of many dates; all seagrass species. Empty coasts are often gaps in data, not an absence of meadows.'
    },
    mapLabels: {
      puck: 'Puck Bay',
      north: 'too fresh for seagrass',
      gulf: 'too fresh',
      seen: 'northernmost seagrass record: near Rauma, 61.0° N',
      east: 'easternmost HOLAS 3 square: 26.6° E',
      laeso: 'Læsø',
      kaliningrad: 'Kaliningrad Oblast'
    },
    salNote: {
      scale: 'Surface salinity (PSU)',
      text: 'Amber: too fresh for seagrass, which needs about 6 PSU (white). The scale is stretched below 10 PSU, where the Baltic changes most. Mean surface salinity, HELCOM.',
      marker: '6'
    },
    choice: {
      more: 'Read on',
      moreNote: 'Four more curiosities about seagrass meadows.',
      guide: 'Guide to the map',
      guideNote: 'How to use the map, in a minute.'
    },
    start: 'Start',
    next: 'Next',
    prev: 'Back',
    stepNav: 'Parts of the story',
    prevPart: 'Previous part',
    nextPart: 'Next part',
    skip: 'Go to the map',
    cta: 'See the map',
    progress: '{i} of {n}',
    goTo: 'Card {i}: {title}',
    onMap: 'On the map',
    scrollHint: 'Start the story',
    meta: '{n} parts · about {min} min',
    outline: 'In this story',
    basedOn: 'Built on HELCOM and GBIF data and {n} cited sources.',
    basedOnLink: 'See the sources',
    figures: {
      photoBy: 'Photo:',
      plateBy: 'Plate:',
      publicDomain: 'public domain',
      cover: {
        alt: 'An underwater meadow: dense, long seagrass blades in green Baltic water.',
        caption: 'A seagrass meadow (Zostera marina) at Falckensteiner Strand in the Kiel Fjord (Baltic Sea, Germany).'
      },
      curio1: {
        alt: 'A white half-timbered house under a huge, grass-grown eelgrass roof that hangs low over its walls.',
        caption: 'A house with an eelgrass roof on the island of Læsø (Denmark).'
      },
      what: {
        alt: 'A hand-coloured botanical plate of eelgrass: on the left a shoot with many narrow leaves and roots at its end, on the right long leaves with a yellow flower spike in a leaf sheath.',
        caption: 'Eelgrass (Zostera marina) in Flora Danica (1761): a shoot with its roots, and leaves with a flower spike.'
      },
      chara: {
        alt: 'A hand holding a tangle of thin, branched green stoneworts above shallow water.',
        caption: 'A charophyte, Tolypella nidifica, on the Puck Bay shore of the Hel Peninsula (Poland).'
      },
      why: {
        alt: 'A slender pipefish with a long snout over a sandy seabed.',
        caption: 'A lesser pipefish (Syngnathus rostellatus), a relative of the broad-nosed pipefish of the meadows, in Lübeck Bay (Germany).'
      },
      pressures: {
        alt: 'A satellite image of the Baltic: bright green streaks of a bloom swirl in dark water.',
        caption: 'A phytoplankton bloom in the Baltic, 20 July 2025 (Landsat 9, NASA Earth Observatory).'
      },
      needs: {
        caption: 'Diagram: a meadow reaches as deep as about 11% of the light does; the murkier the water, the shallower it ends.',
        aria: 'Two cross-sections of the seabed: in clear water the meadow reaches about 8 m, in murky water about 4 m.',
        clear: 'Clear water',
        murky: 'Murky water',
        secchi: 'Secchi disc seen at {m} m',
        limit: 'about 11% of light · {m} m'
      },
      north: {
        caption: 'Median bottom salinity down to 10 m (PSU) in HELCOM sub-basins; band: the limit for seagrass.',
        aria: 'Bottom salinity falls from about 24 PSU in the Kattegat to about 2 PSU in the Bothnian Bay; seagrass needs about 5–6 PSU.',
        band: 'limit for seagrass',
        basins: ['Kattegat', 'Kiel Bay', 'Arkona Basin', 'Bornholm Basin', 'W. Gotland Basin', 'E. Gotland Basin', 'Bothnian Sea', 'The Quark', 'Gulf of Finland', 'Bothnian Bay']
      },
      loss: {
        caption: 'How deep meadows reach on Denmark’s open coasts (Boström et al. 2014).',
        aria: 'In 1880–1930 meadows reached 7 m on average, in 1989–2010 4.3–5.4 m.',
        then: '1880–1930',
        now: '1989–2010'
      },
      recovery: {
        caption: 'Eelgrass in inner Puck Bay (about 105 km²) as reported second-hand: most of the seabed before the 1950s and about 16 km² in 1987 (Jankowska 2017), about 48 km² in 2009 (Boström et al. 2014, a personal communication). Other estimates are far lower: treat as uncertain.',
        aria: 'Eelgrass in inner Puck Bay, as reported: most of the seabed before the 1950s, 16 km² in 1987, about 48 km² in 2009; other estimates are far lower.',
        years: ['before 1950', '1987', '2009'],
        most: 'most of it'
      }
    },
    sourceLabel: 'Sources',
    carousel: 'carousel',
    slide: 'card',
    further: 'More on restoring meadows: WWF Baltic Sea Programme, “Restoring Baltic seagrass meadows”.',
    furtherLink: 'https://storymaps.arcgis.com/stories/7124721ae76c44ee9ad54db82f3eb60b',
    refs: [
      { text: 'Boström C. et al. 2014. Distribution, structure and function of Nordic eelgrass (Zostera marina) ecosystems. Aquatic Conservation 24: 410–434', url: 'https://doi.org/10.1002/aqc.2424' },
      { text: 'Duarte C.M. 1991. Seagrass depth limits. Aquatic Botany 40: 363–377', url: 'https://doi.org/10.1016/0304-3770(91)90081-F' },
      { text: 'Fourqurean J.W. et al. 2012. Seagrass ecosystems as a globally significant carbon stock. Nature Geoscience 5: 505–509', url: 'https://doi.org/10.1038/ngeo1477' },
      { text: 'Jankowska E.K. 2017. Structure and functioning of the benthic communities associated with macrophytes meadows in the Gulf of Gdańsk. PhD thesis, IO PAN', url: 'https://www.vliz.be/imisdocs/publications/300397.pdf' },
      { text: 'Kanstinger P. et al. 2018. What is left? Macrophyte meadows and Atlantic herring spawning sites in the Greifswalder Bodden. Estuarine, Coastal and Shelf Science 201: 72–81', url: 'https://doi.org/10.1016/j.ecss.2016.03.004' },
      { text: 'Moksnes P.-O. et al. 2021. Major impacts and societal costs of seagrass loss on sediment carbon and nitrogen stocks. Ecosphere 12: e03658', url: 'https://doi.org/10.1002/ecs2.3658' },
      { text: 'Janowski Ł. et al. 2025. Predictive benthic habitat mapping reveals significant loss of Zostera marina in the Puck Lagoon, Baltic Sea, over six decades. Remote Sensing 17: 3725', url: 'https://doi.org/10.3390/rs17223725' },
      { text: 'Staehr P.A. et al. 2019. Habitat model of eelgrass in Danish coastal waters. Frontiers in Marine Science 6: 175', url: 'https://doi.org/10.3389/fmars.2019.00175' },
      { text: 'van Katwijk M.M. et al. 2016. Global analysis of seagrass restoration: the importance of large-scale planting. Journal of Applied Ecology 53: 567–578', url: 'https://doi.org/10.1111/1365-2664.12562' },
      { text: 'Waycott M. et al. 2009. Accelerating loss of seagrasses across the globe threatens coastal ecosystems. PNAS 106: 12377–12381', url: 'https://doi.org/10.1073/pnas.0905620106' },
      { text: 'Węsławski J.M. et al. 2013. Habitat modelling limitations – Puck Bay, Baltic Sea – a case study. Oceanologia 55: 167–183', url: 'https://doi.org/10.5697/oc.55-1.167' },
      { text: 'Kruk-Dowgiałło L. 1991. Long-term changes in the structure of underwater meadows of the Puck Lagoon. Acta Ichthyologica et Piscatoria 21 (Suppl.): 77–84', url: 'https://doi.org/10.3750/aip1991.21.s.09' },
      { text: 'Govers L.L. et al. 2022. Adaptive intertidal seed-based seagrass restoration in the Dutch Wadden Sea. PLOS ONE 17: e0262845', url: 'https://doi.org/10.1371/journal.pone.0262845' },
      { text: 'HELCOM 2023. Chlorophyll-a. HELCOM core indicator report', url: 'https://indicators.helcom.fi/wp-content/uploads/2023/04/Chlorophyll_a_Final_April_2023-1.pdf' },
      { text: 'HELCOM 2023. State of the Baltic Sea. Third HELCOM holistic assessment 2016–2021 (HOLAS 3)', url: 'https://helcom.fi/post_type_publ/holas3_sobs/' },
      { text: 'Olsen J.L. et al. 2016. The genome of the seagrass Zostera marina reveals angiosperm adaptation to the sea. Nature 530: 331–335', url: 'https://doi.org/10.1038/nature16548' },
      { text: 'HELCOM Red List of Baltic Sea species: Syngnathus typhle (broad-nosed pipefish)', url: 'https://helcom.fi/wp-content/uploads/2019/08/HELCOM-Red-List-Syngnathus-typhle.pdf' },
      { text: 'VisitDenmark: Læsø Tangtage (seaweed roofs)', url: 'https://www.visitdenmark.com/denmark/plan-your-trip/laeso-tangtage-as-gdk1125455' },
      { text: 'HELCOM Map and Data Service: HOLAS 3, HELCOM HUB, Red List', url: 'https://maps.helcom.fi/website/mapservice/' }
    ]
  },
  obs: OBS_EN,
  methods: METHODS_EN
};
