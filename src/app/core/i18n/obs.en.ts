import { ObsDict } from './obs.types';

/** English texts of the Baltic Seagrass Observatory. Figures in texts come from the data files (see SOURCES.md). */
export const OBS_EN: ObsDict = {
  brand: 'Baltic Seagrass Observatory',
  tagline: 'Explore. Measure. Understand.',
  views: { observatory: 'Observatory', explorer: 'Compare data sources', data: 'Open data' },
  categories: {
    occurrence: 'Occurrence records',
    assessment: 'Regional assessment',
    field: 'Field observations',
    habitatMap: 'Seabed habitat mapping',
    model: 'Modelled habitat',
    satellite: 'Satellite-derived',
    environment: 'Environmental data'
  },
  categoryNotes: {
    occurrence: 'Places where someone recorded the species. Sampling effort varies a lot; no record is not absence.',
    assessment: 'An expert compilation of records on a grid. A square means presence somewhere in it, not meadow area.',
    field: 'Measured on site, e.g. cover along transects. Precise, but only where surveys were made.',
    habitatMap: 'Habitat polygons and points from surveys, compiled by EMODnet; methods and dates differ between sources.',
    model: 'Predicted from environmental conditions. It shows where a habitat could be, not where seagrass was observed.',
    satellite: 'Derived from satellite images; not specific to a species.',
    environment: 'Environmental variables, not observations of seagrass.'
  },
  groups: { historical: 'Historical records', regional: 'Regional assessments', field: 'Field monitoring', habitat: 'Habitat maps', other: 'Other data' },
  geometry: { point: 'Points', grid: 'Grid squares', polygon: 'Polygons', raster: 'Raster' },
  regions: { baltic: 'Baltic Sea', kattegat: 'Kattegat and the Danish straits', denmark: 'Denmark', germany: 'Germany', europe: 'Europe-wide' },
  datasets: {
    'gbif-hist': {
      name: 'Historical records (GBIF, before 2000)',
      short: 'Records before 2000',
      type: 'Occurrence records (points)',
      coverage: 'HELCOM area; 71% of the records from Sweden, the rest mostly from Denmark and Finland; almost none from Germany, Poland or the Baltic states',
      represents:
        'One point is one record of Zostera marina with coordinates. It shows that the species was recorded there, not how large a meadow was. A place without points may simply never have been visited.',
      about: {
        origin: 'GBIF.org, from 35 publishing datasets: herbaria, museum collections, national species observation systems and DNA barcoding projects.',
        collection: 'Herbarium specimens, field observations and samples, collected by many people for different purposes.',
        processing:
          'Records before 2000 with coordinates, kept when the coordinate uncertainty is at most 5 km or not given and the point lies in the HELCOM area (tools/pipeline/explorer_gbif_hist.mjs). Of 2,096 records from the API, 613 were dropped for uncertainty and 320 for lying outside the area.',
        temporal: '1818–1999. 64% of the records are from the 1990s, so the layer mostly shows the 1990s.',
        spatial: 'Points. The coordinate uncertainty is up to 5 km and is not stated for 368 records; old records were often placed on the map later, from place names.',
        biases:
          'Strong sampling bias: records follow where botanists and monitoring programmes worked, above all in Sweden. Missing records do not mean missing seagrass.',
        quality: 'Not checked by Sea Meadows beyond the filters; identifications and coordinates as published.',
        licence: 'CC0 1.0 or CC BY 4.0, per record; cite GBIF.org and the datasets.'
      }
    },
    'gbif-hist-grid': {
      name: 'Historical records on the HELCOM grid (before 2000)',
      short: 'Records before 2000 (5 km)',
      type: 'Occurrence records gridded to 5 km squares',
      coverage: 'HELCOM area, cut to depths shallower than 10 m as HOLAS 3',
      represents:
        'One square holds at least one GBIF record from before 2000. It is the grid of HOLAS 3, so squares match one to one, but a square means presence somewhere in 25 km², not meadow area.',
      about: {
        origin: 'GBIF.org records, put on the HELCOM 5 km grid by Sea Meadows.',
        collection: 'As the point layer: specimens, observations and samples gathered for many purposes.',
        processing: 'Records before 2000 with coordinate uncertainty of at most 5 km, gridded to the EPSG:3035 5 km grid and cut to depths below 10 m like HOLAS 3 (tools/pipeline/then_now.py).',
        temporal: '1806–1999; each square keeps its first and last year and its number of records.',
        spatial: '5 × 5 km squares.',
        biases: 'Sampling effort as for the points: a square without records is not a square without seagrass.',
        quality: 'A derived product; it inherits the quality of the records.',
        licence: 'CC0 1.0 or CC BY 4.0, per record.'
      }
    },
    holas2: {
      name: 'HELCOM HOLAS II: Zostera marina distribution',
      short: 'HOLAS II (2018)',
      type: 'Regional assessment (5 km grid)',
      coverage: 'Whole Baltic with the Kattegat; data from the HELCOM countries',
      represents:
        'One square: the species was reported in this 5 × 5 km square in the data compiled for HOLAS II (mostly 1995–2016). It gives neither meadow area nor cover.',
      about: {
        origin: 'HELCOM, the second holistic assessment of the Baltic Sea (HOLAS II, 2018); the official download from the HELCOM Map and Data Service.',
        collection: 'Compiled by the HELCOM countries from national monitoring, inventories and literature.',
        processing:
          'The official 1 km raster was traced back into its 5 km squares, which lie on the HOLAS 3 grid: 99.6% of its 1 km cells fall in a single square (tools/pipeline/explorer_holas2.mjs).',
        temporal: 'Assessment period 2011–2016; observations from about 1995 to 2016, depending on the country.',
        spatial: '5 × 5 km squares (EPSG:3035), published as a 1 km raster.',
        biases: 'Reporting differs between countries. HOLAS 3 reuses most of these data, so the two are not independent.',
        quality: 'Official HELCOM product. Two assessments are not a time series.',
        licence: 'Free use with the citation “HELCOM HOLAS II Dataset: Zostera marina distribution (2018)”.'
      }
    },
    holas3: {
      name: 'HELCOM HOLAS 3: Zostera marina distribution 2016–2021',
      short: 'HOLAS 3 (2023)',
      type: 'Regional assessment (5 km grid)',
      coverage: 'Whole Baltic with the Kattegat, depths shallower than 10 m',
      represents:
        'One square: Zostera marina is reported in this 5 × 5 km square, at depths below 10 m. Presence somewhere in the square, not meadow area. Faint squares lie where the bottom water is fresher than 5 PSU.',
      about: {
        origin: 'HELCOM, HOLAS 3 (2023), “Benthic species 2016–2021”; the official dataset biodiversity130.',
        collection: 'The HOLAS 3 data call, the HOLAS II data and the HELCOM Biodiversity database; in places HELCOM’s eelgrass distribution model.',
        processing: 'Raster value 3 (not assessed, deeper than 10 m) left out; squares traced from the 1 km raster (tools/pipeline/then_now.py); squares where the bottom salinity is below 5 PSU are flagged and drawn faint.',
        temporal: 'Assessment period 2016–2021; observations from 2000 to 2021.',
        spatial: '5 × 5 km squares on a 1 km raster, depths below 10 m only.',
        biases: 'Shares much of its data with HOLAS II: differences between the two are partly differences in data, not in seagrass.',
        quality: 'Official HELCOM product.',
        licence: 'CC BY 4.0, cited as “HELCOM HOLAS 3 Dataset (2023)”.'
      }
    },
    novana: {
      name: 'NOVANA eelgrass transects (Denmark)',
      short: 'NOVANA (Denmark)',
      type: 'Field observations (cover along transects)',
      coverage: 'Danish coastal waters only',
      represents:
        'One point would be one observation of eelgrass cover (% of the soft bottom) at a depth along a monitoring transect. Not loaded: the data are not publicly downloadable.',
      about: {
        origin: 'NOVANA, the Danish national monitoring and assessment programme (Danish Environmental Protection Agency, local authorities); data in the ODA database. Used for example by Upadhyay Stæhr et al. (2026).',
        collection: 'Divers and towed video along T-shaped transects from the shore to the depth limit, at monitoring sites.',
        processing: 'Not loaded. tools/pipeline/novana_ingest.mjs checks a CSV export (transect, date, position, depth, cover) and records where it came from; nothing is simulated.',
        temporal: '2011–2022 according to the reference study; not checked on data.',
        spatial: 'Points along transects (video segments of about 2 × 5–10 m).',
        biases: 'Fixed transects chosen for monitoring; Danish waters only.',
        quality: 'Pending: the study states “Data will be made available on request”, and ODA needs a login.',
        licence: 'Not established; it will be recorded with the data.'
      }
    },
    'emodnet-eov': {
      name: 'EMODnet seagrass cover (EOV), 2025',
      short: 'EMODnet seagrass',
      type: 'Seabed habitat mapping (points and polygons)',
      coverage: 'Europe; in this region mainly the Kattegat and Danish and German waters, almost nothing in the Baltic Proper',
      represents:
        'Seagrass beds as surveyed points and polygons, compiled from many sources (largely OSPAR “Zostera beds” records). A shape is a mapped bed or record; its date and method depend on its source.',
      about: {
        origin: 'EMODnet Seabed Habitats (2025), “Seagrass cover (Essential Ocean Variable) in Europe and the Caribbean”.',
        collection: 'Compiled from national and OSPAR habitat records, survey maps and literature.',
        processing: 'Shown as published, through EMODnet’s map service (WMS) and queried live in the area profile; not copied into the app.',
        temporal: 'Mixed survey dates, many from the 1990s to the 2010s; many records carry no date.',
        spatial: 'As surveyed: points and polygons of varying precision.',
        biases: 'Coverage follows where data were shared with OSPAR or EMODnet: empty areas are gaps, not absence.',
        quality: 'Each record carries its source and status (e.g. present).',
        licence: 'CC BY 4.0 (European subset); cite EMODnet Seabed Habitats.'
      }
    },
    'emodnet-hub': {
      name: 'HELCOM HUB Zostera biotopes, German Baltic (EMODnet)',
      short: 'Zostera biotopes (DE)',
      type: 'Seabed habitat mapping (biotope polygons)',
      coverage: 'German Baltic coast only (map DE005001)',
      represents:
        'Polygons of HELCOM HUB biotopes dominated by Zostera marina: AA.H1B7 on muddy and AA.J1B7 on sandy sediment. The outline is the area the map covers; outside it the map says nothing.',
      about: {
        origin: 'Leibniz Institute for Baltic Sea Research Warnemünde, “Habitats and Biotopes in the German Baltic Sea”, collated by EMODnet Seabed Habitats.',
        collection: 'Survey data from 2010 to 2021 combined with modelling; the method is not stated per polygon (“NA”).',
        processing: 'Shown through EMODnet’s WMS, filtered to the …1B7 biotopes (71 polygons AA.H1B7, 92 AA.J1B7 on the retrieval date).',
        temporal: '2010–2021.',
        spatial: '1 km across the region, 50 m in selected areas.',
        biases: 'One country only, and partly modelled, so not every polygon is an observation.',
        quality: 'The map carries no confidence score (0 or empty).',
        licence: 'CC BY 4.0.'
      }
    },
    'emodnet-eusm': {
      name: 'EUSeaMap 2025 broad-scale habitats (HELCOM HUB)',
      short: 'EUSeaMap (model)',
      type: 'Modelled habitat (broad habitat classes)',
      coverage: 'Whole Baltic and Europe',
      represents:
        'Predicted broad habitat class (e.g. “Baltic photic sand”) from depth, light, substrate, salinity and energy. It is not about seagrass: photic sand is where seagrass could grow, not where it grows.',
      about: {
        origin: 'EMODnet Seabed Habitats, EUSeaMap 2025.',
        collection: 'Modelled from environmental layers: bathymetry, light at the seabed, substrate, salinity, wave and current energy.',
        processing: 'Shown through EMODnet’s WMS; the server draws the simplification that fits the zoom (800 m down to full detail).',
        temporal: 'Model run 2023–2025; inputs of various dates.',
        spatial: 'About 100 m model grid, simplified at small scales.',
        biases: 'As good as its input layers, above all the substrate maps.',
        quality: 'See the separate confidence layer (low, moderate, high).',
        licence: 'CC BY 4.0.'
      }
    },
    'emodnet-eusm-conf': {
      name: 'EUSeaMap 2025 confidence',
      short: 'EUSeaMap confidence',
      type: 'Modelled habitat: confidence in the classes',
      coverage: 'Whole Baltic and Europe',
      represents: 'How confident EUSeaMap is in its habitat class at each place: 1 low, 2 moderate, 3 high. It says nothing about seagrass itself.',
      about: {
        origin: 'EMODnet Seabed Habitats, EUSeaMap 2025.',
        collection: 'Derived from the confidence in the model’s input layers and thresholds.',
        processing: 'Shown through EMODnet’s WMS and queried live in the area profile.',
        temporal: 'Model run 2023–2025.',
        spatial: 'About 100 m raster.',
        biases: 'Confidence in the model, not a check against field data.',
        quality: 'As published by EMODnet.',
        licence: 'CC BY 4.0.'
      }
    },
    'gbif-noltei': {
      name: 'Zostera noltei records (GBIF, since 2000)',
      short: 'Zostera noltei',
      type: 'Occurrence records (points)',
      coverage: 'Western Baltic and the Kattegat',
      represents: 'One point is one record of dwarf eelgrass (Zostera noltei), a different, smaller species.',
      about: {
        origin: 'GBIF.org.',
        collection: 'Observations from national species portals (e.g. Artportalen) and surveys.',
        processing: 'Records 2000–2026 with coordinate uncertainty of at most 1 km (tools/pipeline/noltei_fetch.py).',
        temporal: '2000–2026.',
        spatial: 'Points, uncertainty up to 1 km.',
        biases: 'Sampling effort as for any records.',
        quality: 'As published.',
        licence: 'CC0 1.0 or CC BY 4.0, per record.'
      }
    },
    's2-sites': {
      name: 'Sentinel-2 yearly analyses of coastal sites',
      short: 'Sentinel-2 sites',
      type: 'Satellite-derived (submerged vegetation)',
      coverage: '20 × 20 km frames; shown at present: Fehmarn – Kiel Bight and Puck Bay',
      represents: 'Dark submerged vegetation detected in one late-summer scene a year; not specific to a species.',
      about: {
        origin: 'Copernicus Sentinel-2 L2A (Earth Search, Element 84), analysed by Sea Meadows.',
        collection: 'Satellite images at 10 m.',
        processing: 'tools/pipeline/s2_fetch.py and site_analysis.py; the method is described in the yearly view.',
        temporal: '2017–2026, one scene a year.',
        spatial: '10 m.',
        biases: 'Water clarity, sun glint and algal blooms change what can be seen; a dark bottom can be other vegetation.',
        quality: 'Quality flags per year and a validation in the figures view.',
        licence: 'Contains modified Copernicus Sentinel data.'
      }
    },
    'conditions-grid': {
      name: 'Conditions for seagrass by area (Sea Meadows)',
      short: 'Conditions by area',
      type: 'Modelled habitat (conditions), summed per area',
      coverage: 'HELCOM area',
      represents: 'Per 55 km square and per HELCOM sub-basin: seabed at 1–8 m and the shares of it with light, salinity above 6 PSU, soft seabed and all four. Conditions, not presence.',
      about: {
        origin: 'Sea Meadows, from the HELCOM / Protect Baltic predictors, with the rules of the conditions layers.',
        collection: 'Environmental predictors at 250 m.',
        processing: 'tools/pipeline/conditions_grid.mjs (docs/conditions.md).',
        temporal: 'Means of the predictors over various periods.',
        spatial: '200 squares of 55 km in ETRS89-LAEA, and the 17 HELCOM sub-basins of 2022, summed from 250 m cells.',
        biases: 'A simple threshold model, without biological factors; a square mixes different coasts, and its shares can be high on very little shallow seabed.',
        quality: 'The total seabed with all four conditions agrees with the conditions layers within 0.3% (squares) and 1.1% (sub-basins; each sub-basin within 4%, the Åland Sea 5%).',
        licence: 'Derived from HELCOM data (cite HELCOM).'
      }
    },
    potential: {
      name: 'Seabed with conditions for seagrass (Sea Meadows model)',
      short: 'Habitat potential',
      type: 'Modelled habitat (conditions)',
      coverage: 'HELCOM area',
      represents: 'Seabed where depth, light, salinity and substrate meet the HELCOM HUB definitions for Zostera and for rooted plants. Potential, not presence.',
      about: {
        origin: 'Sea Meadows, from the HELCOM / Protect Baltic predictors.',
        collection: 'Environmental predictors at 250 m.',
        processing: 'tools/pipeline/baltic_model.py.',
        temporal: 'Means of the predictors over various periods.',
        spatial: '250 m.',
        biases: 'A simple threshold model, without biological factors.',
        quality: 'Compared with the HOLAS 3 squares in the figures view.',
        licence: 'Derived from HELCOM data (cite HELCOM).'
      }
    },
    'helcom-predictors': {
      name: 'HELCOM / Protect Baltic predictors',
      short: 'HELCOM predictors',
      type: 'Environmental data (raster)',
      coverage: 'HELCOM area',
      represents: 'Depth, water clarity (Secchi depth), salinity and substrate at 250 m. Not observations of seagrass.',
      about: {
        origin: 'HELCOM, Protect Baltic project.',
        collection: 'Compiled from Copernicus Baltic reanalyses and the Baltic Sea Bathymetry Database.',
        processing: 'Downloaded by tools/pipeline/helcom_fetch.py; used for the conditions layers.',
        temporal: 'Various periods.',
        spatial: '250 m.',
        biases: 'Model-based layers with their own uncertainties.',
        quality: 'As published.',
        licence: 'Free use with HELCOM cited as the source.'
      }
    }
  },
  fields: {
    id: 'ID',
    publisher: 'Publisher',
    title: 'Official title',
    taxon: 'Taxon',
    type: 'Data type',
    assessmentPeriod: 'Assessment period',
    observationPeriod: 'Observation period',
    coverage: 'Coverage',
    resolution: 'Resolution',
    geometry: 'Geometry',
    published: 'Published',
    retrieved: 'Retrieved',
    licence: 'Licence',
    attribution: 'Attribution',
    source: 'Source',
    metadata: 'Metadata record',
    pipeline: 'Processing step',
    notStated: 'not stated'
  },
  status: { available: 'available', pending: 'pending: no data loaded' },
  about: {
    title: 'About this dataset',
    button: 'About',
    sections: {
      origin: 'Origin',
      collection: 'How it was collected',
      processing: 'Processing',
      temporal: 'Time span',
      spatial: 'Spatial resolution',
      biases: 'Known biases',
      quality: 'Quality',
      licence: 'Licence'
    },
    legend: 'EMODnet legend'
  },
  note: 'These datasets represent different types of scientific evidence. Differences between mapped layers do not necessarily indicate ecological change.',
  explorer: {
    left: 'Left',
    right: 'Right',
    sideAria: { left: 'Dataset left of the divider', right: 'Dataset right of the divider' },
    swap: 'Swap sides',
    presetsAria: 'Quick comparisons',
    presets: {
      A: { label: 'Then and now', hint: 'GBIF records before 2000 against HOLAS 3, on the same 5 km grid' },
      B: { label: 'HOLAS II vs 3', hint: 'The two HELCOM assessments, square by square' },
      C: { label: 'HELCOM vs NOVANA', hint: 'Regional assessment against Danish field monitoring (NOVANA pending)' },
      D: { label: 'Observed vs mapped', hint: 'Field observations against EMODnet seagrass habitat mapping' },
      E: { label: 'Custom', hint: 'Any two datasets: pick them on the left and right' }
    },
    compare: {
      levels: { same: 'same dataset', harmonised: 'same grid', caution: 'compare with caution', notComparable: 'not directly comparable' },
      notes: {
        sameGrid: 'Both use the HELCOM 5 km grid, so squares match one to one.',
        holasShared: 'HOLAS 3 reuses much of the HOLAS II data: {n} of the {m} HOLAS II squares are also in HOLAS 3, and {k} squares are only in HOLAS 3.',
        holasDepth: 'HOLAS 3 assesses only depths shallower than 10 m.',
        noTimeSeries: 'Two assessments are not a time series: their differences mix new data, new methods and real change.',
        effort: 'Historical records depend on where people looked: a square without records is not a square without seagrass.',
        units: 'Different spatial units (points, squares, polygons), so overlaps are approximate.',
        kinds: 'Different kinds of evidence (records, assessments, field data, habitat maps).',
        modelled: 'One side is modelled: it shows where a habitat could be, not where seagrass was observed.',
        danishOnly: 'NOVANA covers Danish waters only.',
        ospar: 'The EMODnet seagrass layer has almost no data in the Baltic Proper: empty areas are gaps, not absence.',
        germanOnly: 'The HUB biotope map covers the German coast only.',
        pending: 'One side has no data loaded yet.'
      }
    },
    legend: {
      square: '5 km square with',
      doubtful: 'bottom fresher than 5 PSU',
      doubtfulTip: 'Squares reported by HOLAS 3 where the median bottom salinity is below 5 PSU, too fresh for Zostera marina by the usual limit; drawn faint, not removed.',
      record: 'one record',
      cluster: 'several records (number in the circle)',
      cover: 'cover, % of soft bottom (0–100)',
      coverAbsent: '0% (searched, absent)',
      outline: 'area the map covers',
      layers: {
        seagrass_eov_poly_2025: 'mapped seagrass bed',
        seagrass_eov_points_2025: 'seagrass record',
        eusm2025_msfd_bbht_and_eunis2019_conf: 'confidence (darker = higher)'
      },
      noData: 'no record ≠ no seagrass',
      noDataTip:
        'An empty map means this dataset has nothing there: places nobody surveyed or reported look the same as places without seagrass.',
      countPoints: '{n} records',
      countSquares: '{n} squares'
    },
    loading: 'loading…',
    error: 'could not load',
    retry: 'Retry',
    pendingTag: 'pending',
    pendingText: 'This dataset is described but not loaded: its data are not publicly available. Nothing is simulated in its place.',
    pendingTitle: 'No data in the app',
    readTitle: 'Reading this comparison',
    moreNotes: 'more ({n})',
    lessNotes: 'less',
    modelledTag: 'model',
    area: { aria: 'Area: HELCOM sub-basin', all: 'Whole Baltic', remoteNote: 'Only the layers drawn by the app are cut to the sub-basin; EMODnet layers show the whole view.' },
    otherLayers: 'Other map layers',
    clickHint: 'Click the map to see what every dataset says about a place.'
  },
  panel: {
    feature: 'What you clicked',
    profile: 'All evidence at this place',
    cluster: '{n} records',
    zoomIn: 'Zoom in',
    openRecord: 'Record on GBIF',
    more: '+{n} more records',
    remote: 'An EMODnet layer: its answer for this place is in the list below.',
    keys: {
      records: 'Records',
      years: 'Years',
      doubtful: 'bottom fresher than 5 PSU',
      inHolas3: 'Also in HOLAS 3',
      square: 'Square',
      uncertainty: 'Coordinate uncertainty',
      dataset: 'Dataset',
      cover: 'Cover',
      depth: 'Depth',
      transect: 'Transect'
    },
    yes: 'yes',
    no: 'no',
    basis: {
      HUMAN_OBSERVATION: 'observation',
      PRESERVED_SPECIMEN: 'herbarium specimen',
      MATERIAL_SAMPLE: 'sample',
      FOSSIL_SPECIMEN: 'fossil specimen',
      OBSERVATION: 'observation',
      OCCURRENCE: 'occurrence',
      MACHINE_OBSERVATION: 'machine observation',
      LITERATURE: 'literature'
    },
    confidence: { '1': 'low', '2': 'moderate', '3': 'high' }
  },
  profile: {
    title: 'What the data say here',
    outside: 'outside the HELCOM sub-basins',
    absence: 'An empty answer means the dataset has nothing here, not that seagrass is absent.',
    loading: 'looking…',
    error: 'could not be queried (try again later)',
    pending: 'no data loaded (pending)',
    records: '{n} records within {km} km',
    noRecords: 'no records within {km} km',
    inSquare: 'reported in this 5 km square',
    noSquare: 'not reported in this square',
    eovPolygon: 'inside a mapped seagrass polygon (source {map})',
    eovPoints: '{n} records within {km} km',
    eovNone: 'nothing within {km} km',
    hubYes: 'inside a Zostera biotope ({code})',
    hubNone: 'inside the mapped area, no Zostera biotope here',
    hubOutside: 'outside the area this map covers',
    eusmNone: 'no class here (land or outside the model)',
    confNone: 'no value here',
    method: 'Files of the app are searched in your browser; EMODnet layers are asked live (WFS/WMS). Records are searched within 5 km, the size of a HELCOM square.'
  },
  observatory: {
    collapse: 'Show less',
    expand: 'Show more',
    minimize: 'Minimise the panel',
    restore: 'Open the Observatory panel',
    intro:
      'Seagrass meadows in the Baltic Sea, seen through every kind of evidence we could find: historical records, HELCOM assessments, field monitoring, habitat maps, models and satellite images. Each source keeps its own meaning: records are not meadow area, models are not presence, and a place without data is not a place without seagrass.',
    numbers: {
      records: { kind: 'Occurrence records', source: 'GBIF, before 2000', unit: 'records', note: '{a}–{b}, from {d} datasets. Points where the plant was found, not meadow area.' },
      assessment: {
        kind: 'HELCOM assessments',
        source: '5 × 5 km squares with Zostera marina',
        unit: 'squares',
        holas3: 'HOLAS 3 · 2016–2021',
        holas2: 'HOLAS II · 2011–2016',
        shared: 'in both',
        only3: 'only in HOLAS 3',
        only2: 'only in HOLAS II',
        note: 'The two assessments share most of their data, so they are not two independent snapshots.'
      },
      satellite: { kind: 'Satellite analysis', source: 'Sentinel-2, 20 × 20 km frames', unit: 'frames', note: 'one analysis a year, {a}–{b}; submerged vegetation, not a species', estimate: '≈ {ha} ha of submerged vegetation in the {n} frames: a satellite estimate (mean of reliable years; {lo}–{hi} ha by threshold), not meadow area' }
    },
    legend: {
      title: 'On the map',
      toggle: 'Show or hide: {layer}',
      holas3: 'HOLAS 3 square with Zostera marina',
      holas3Doubt: 'the same, where bottom salinity is below 5 PSU',
      holas3DoubtShort: 'below 5 PSU (doubtful)',
      frames: 'Sentinel-2 analysis frames',
      limit: 'Limit of the Baltic (HELCOM)',
      meta: {
        holas3: 'Assessment · HELCOM HOLAS 3 (2023) · 5 km squares · records 2000–2021',
        holas3Doubt: 'Assessment, doubtful: too fresh for seagrass by the HELCOM salinity predictor',
        frames: 'Satellite analysis · Sentinel-2 · 20 × 20 km · 2017–2026',
        limit: 'Reference · HELCOM, the Skagerrak line'
      }
    },
    mapHint: 'Click the map for all evidence at a place.',
    limitsTitle: 'Coverage and limits',
    limits: [
      'Historical records are uneven: 71% of those before 2000 come from Sweden, almost none from Poland or the Baltic states.',
      'HOLAS squares mean presence somewhere in 25 km², not meadow area; HOLAS 3 covers only depths below 10 m.',
      'HOLAS II and HOLAS 3 share most of their data, so they are not two independent snapshots.',
      'Danish field monitoring (NOVANA) is not public yet and is not shown; nothing is simulated in its place.',
      'EMODnet’s seagrass layer has almost nothing in the Baltic Proper; EUSeaMap is a habitat model, not a seagrass map.',
      'Satellite analyses detect dark submerged vegetation, not a species, and depend on water clarity.'
    ]
  },
  data: {
    title: 'Open data',
    intro:
      'Every dataset used in the Observatory, with its source, period, coverage, resolution, licence and processing. Files made by Sea Meadows can be downloaded here; data the provider distributes itself are linked to the official download.',
    filtersAria: 'Filter datasets',
    filters: { source: 'Source', category: 'Evidence', region: 'Area', period: 'Time', all: 'All', reset: 'Clear filters' },
    periods: { before2000: 'before 2000', from2000: 'since 2000', undated: 'not dated (models, maps)' },
    count: '{n} of {m} datasets',
    none: 'No dataset matches these filters.',
    download: 'Download',
    official: 'Official download',
    derivedCsv: 'CSV files are made in your browser from the published GeoJSON: longitude and latitude (of the point or the square’s centre), then every attribute. Keep the attribution of each source when you reuse them.',
    noRedistribution: 'Get it from the provider',
    pending: 'No data loaded: the data are not publicly available. The ingestion step is documented in tools/pipeline/novana_ingest.mjs.',
    viewOnMap: 'Show in the explorer',
    metadata: 'Metadata',
    methodTitle: 'Method',
    method: [
      'Each dataset is kept in its own class of evidence (occurrence records, regional assessment, field observations, habitat mapping, modelled habitat) and never merged with another.',
      'Local files are made by the steps in tools/pipeline from the official downloads, on the retrieval date given for each dataset; raw downloads are not published.',
      'HELCOM grids are traced back to their 5 km squares, so HOLAS II, HOLAS 3 and the historical records can be compared square by square.',
      'EMODnet layers are not copied: they are drawn and queried live from EMODnet’s services.',
      'Datasets that cannot be obtained are listed as pending and never replaced by simulated data.'
    ],
    attributionTitle: 'Attribution',
    attribution: 'Please cite the original sources as follows:',
    exportsPending: 'Advanced exports (GeoTIFF of the app’s own rasters) and an API are planned for a later phase.'
  }
};
