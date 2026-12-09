import { MethodsDict } from './methods.types';
import { refsFor } from './methods.refs';

export const METHODS_EN: MethodsDict = {
  view: 'Data & methods',
  kicker: 'About the data',
  title: 'Data & methods',
  intro:
    'What this site shows, where every layer comes from, what kind of information it is, and what it cannot tell you. Read this before using any map or figure from the site in a report or a presentation.',
  toc: {
    status: 'Scientific status',
    kinds: 'Three kinds of information',
    layers: 'Every layer',
    limits: 'Limitations & uncertainty',
    benefits: 'Measured here or in the literature?',
    restoration: 'Restoration: evidence standard',
    refs: 'References'
  },
  status: {
    title: 'Scientific status of this site',
    text: [
      'Sea Meadows is an evidence-based information resource on seagrass (Zostera marina) and other underwater meadows of the Baltic Sea. It brings together published occurrence records, official HELCOM assessments, field monitoring, habitat maps, environmental models and its own satellite analyses, and labels each for what it is.',
      'What the maps can show depends on the availability, quality and resolution of the underlying data. Historical records, recent observations, satellite-derived interpretations and modelled habitat are kept apart in the layers, legends and texts.',
      'Some results are provisional: the yearly satellite analyses, the estimates of carbon and nutrient burial and the clearer-water scenario. They are made for comparison and discussion, have not been through independent peer review, and should not be treated as definitive ecological assessments.'
    ]
  },
  kinds: {
    title: 'Three kinds of information',
    intro: 'Every layer, legend entry and figure on the site belongs to one of three kinds. They answer different questions and must not be read as one another.',
    names: { observed: 'Observed evidence', interpretation: 'Interpretation', modelled: 'Modelled or potential distribution' },
    defs: {
      observed:
        'Documented observations: occurrence records, field surveys and monitoring, and assessments that generalise such records (for example HELCOM’s 5 × 5 km squares). They show where something was recorded, when, and with what precision.',
      interpretation:
        'Conclusions drawn from evidence by a method: the classification of satellite images into “submerged vegetation”, the comparison of years, the check against independent data, and status assessments against thresholds.',
      modelled:
        'Places where the environment is inferred to be suitable, or where habitat is predicted by a model, but where the plants themselves are not confirmed: the conditions for seagrass and for charophytes, EUSeaMap habitat classes, the clearer-water scenario.'
    },
    examples: {
      observed: 'On this site: GBIF records before 2000, HELCOM HOLAS II and HOLAS 3 squares, NOVANA transects, EMODnet seagrass records, dwarf eelgrass records.',
      interpretation: 'On this site: the yearly Sentinel-2 analyses (underwater vegetation, change, periods, vegetation occurrence, mosaics), their validation, chlorophyll status in the story.',
      modelled: 'On this site: conditions for seagrass and for charophytes, conditions by area, EUSeaMap 2025, the HELCOM predictors, the clearer-water scenario and the burial estimates.'
    },
    rules: [
      'Modelled conditions are potential habitat, not seagrass distribution: a place with all four conditions may have no meadow at all.',
      'Historical records show where seagrass was recorded, not that it is still there; a square with an old record and no recent one is not proof of loss.',
      'The absence of a record is not evidence of absence: most of the Baltic seabed has never been surveyed for seagrass.',
      'The satellite analyses detect dark submerged vegetation, not a species: it may be eelgrass, other rooted plants such as pondweeds, Ruppia or charophytes, or algae.'
    ]
  },
  layers: {
    title: 'Every layer: origin and limitations',
    intro:
      'One card per dataset or map layer, grouped by kind of information. The facts come from the provider’s metadata, read on the retrieval date; a field the provider does not state is marked “not documented”.',
    cols: {
      layer: 'Layer',
      kind: 'Kind of information',
      producer: 'Produced by',
      period: 'Data period',
      coverage: 'Area covered',
      resolution: 'Resolution / positional accuracy',
      processing: 'Processing on this site',
      limits: 'Main limitations',
      retrieved: 'Retrieved'
    },
    notDocumented: 'not documented',
    kindNotes: {
      holas3:
        'Observed records generalised by HELCOM to 5 × 5 km squares. For Estonia, HELCOM added its eelgrass distribution model, so there the squares are partly modelled.',
      holas2: 'Observed records generalised by HELCOM to 5 × 5 km squares; it shares much of its data with HOLAS 3.',
      'gbif-hist-grid': 'Observed records, gridded by Sea Meadows to the HELCOM 5 × 5 km squares: a square marks a record, not a meadow.',
      'emodnet-eov': 'Compiled records of mixed dates and survey methods; many carry no date.',
      'emodnet-hub': 'Survey data combined with modelling; the provider does not say which polygons are observed and which modelled.',
      's2-sites': 'A classification of satellite reflectance: it infers submerged vegetation of unknown species; it is not an observation of seagrass.',
      'helcom-predictors': 'Environmental model and reanalysis outputs (depth, Secchi depth, salinity, substrate); not observations of seagrass.',
      potential: 'A threshold model on the HELCOM predictors following the HELCOM HUB definitions: potential habitat, not presence.',
      'conditions-grid': 'The same threshold model summed per square and per sub-basin: potential habitat, not presence.'
    },
    extra: [
      {
        name: 'Yearly analyses: underwater vegetation, change, periods, vegetation occurrence',
        kind: 'interpretation',
        producer: 'Sea Meadows, from Copernicus Sentinel-2 L2A (Earth Search archive)',
        period: '2017–2026, one late-summer scene a year',
        coverage: 'Two 20 × 20 km frames: Fehmarn – Kiel Bight and Puck Bay',
        resolution: '10 m pixels',
        processing:
          'Each pixel is compared with its own brightest state in 2017–2026; at least 40% darker counts as vegetated (threshold 0.6, range 0.5–0.7 shown); turbid and atypical scenes are flagged and left out of trends (tools/pipeline/site_analysis.py).',
        limits:
          'Not specific to a species; turbid water, waves and sun glint can darken the seabed; vegetation that is dense every year has no bright state and may be missed; under clouds the counts are lower bounds; no field validation by this project.'
      },
      {
        name: 'Yearly analyses: annual mosaic and observation quality',
        kind: 'interpretation',
        producer: 'Sea Meadows, from Copernicus Sentinel-2 L2A',
        period: '15 July – 30 September of each year (June or October to fill gaps)',
        coverage: 'The same two frames',
        resolution: '10 m pixels',
        processing: 'Median of the clear observations after screening every scene for clouds and shadows, sun glint, turbid or bloom-affected water and a suspect atmospheric correction (tools/pipeline/s2_mosaic.mjs, docs/s2-mosaic.md).',
        limits: '“Insufficient optical evidence” means no usable observation; it is never read as absence of vegetation.'
      },
      {
        name: 'Bathymetry of the basemap (EMODnet Digital Bathymetry)',
        kind: 'modelled',
        producer: 'EMODnet Bathymetry Consortium',
        period: 'Compilation of surveys of many dates (dates per survey: not documented on this site)',
        coverage: 'European seas',
        resolution: '1/16 arc-minute grid (about 115 m)',
        processing: 'Drawn as shaded relief; used for the depth rules of the yearly analyses (tools/pipeline/basemap.py).',
        limits: 'A gridded, partly interpolated surface: coarse where surveys are sparse and in narrow coastal strips.'
      },
      {
        name: 'Story map: records of seagrass beds along Europe’s coasts',
        kind: 'observed',
        producer: 'EMODnet Seabed Habitats, Seagrass cover (EOV) 2025, processed by Sea Meadows; land from Natural Earth 1:50m',
        period: 'Mixed survey dates (compiled records; many carry no date)',
        coverage: 'Europe from Portugal to the Black Sea and northern Norway',
        resolution: '20 km squares, read from the provider’s map service at 1 km per pixel',
        processing: 'Points with status “Present” (about 14,000 others, mostly absences, left out) and all mapped seagrass polygons, drawn by EMODnet’s WMS in EPSG:3035; a square counts when any pixel in it is drawn (tools/pipeline/europe_seagrass.mjs).',
        limits: 'Only what was shared with EMODnet: empty coasts are often gaps in data (Estonia and Finland, for example). A point symbol can light a neighbouring square. Squares mark records of seagrass beds of any species, not meadow area.'
      },
      {
        name: 'Story map: chlorophyll-a status by sub-basin',
        kind: 'interpretation',
        producer: 'HELCOM, HOLAS 3 eutrophication assessment (as reported in State of the Baltic Sea 2023)',
        period: '2016–2021',
        coverage: 'Open-sea assessment units of the Baltic Sea',
        resolution: 'Whole assessment units',
        processing: 'The sub-basins reported in good status were transcribed by hand for the story map; no data file is used.',
        limits: 'A status against HELCOM thresholds, not a measurement; open-sea units only, coastal waters are assessed separately.'
      },
      {
        name: 'Story map: mean surface salinity',
        kind: 'modelled',
        producer: 'HELCOM Map and Data Service, background layer “surface salinity mean” (250 m)',
        period: 'not documented',
        coverage: 'HELCOM area',
        resolution: '250 m',
        processing: 'Resampled and drawn with a scale stretched below 10 PSU (tools/pipeline/entry_map.py).',
        limits: 'A long-term mean surface field; bottom salinity, which matters for seagrass, can differ.'
      }
    ],
    more:
      'Borders on the maps (the HELCOM limit of the Baltic Sea, the HELCOM sub-basins 2022) are reference lines, not evidence. Licences and downloads of every dataset are on the “Open data” page; every processing step is in tools/pipeline and docs/ of the project’s public repository.'
  },
  limits: {
    title: 'Limitations & uncertainty',
    intro: 'These limits apply to the whole site. Each layer’s own limits are on its card above and in its “About this dataset”.',
    items: [
      {
        title: 'Incomplete historical records',
        text: 'Records before 2000 come from scattered surveys, herbaria and literature. They are few, unevenly spread, and many are excluded because their licence is not open (most of Estonia’s) or their position is too uncertain.'
      },
      {
        title: 'Different methods and dates',
        text: 'Records, transects, habitat maps and assessments were collected with different methods, at different depths and in different years. Differences between two layers are often differences in data, not in seagrass.'
      },
      {
        title: 'Spatial uncertainty and resolution',
        text: 'HELCOM squares are 5 × 5 km: a square marks an area with a record, not the meadow itself. The models work on 250 m cells and miss narrow coastal strips. Old records may be located only to within several kilometres.'
      },
      {
        title: 'Species identification',
        text: 'Records can be misidentified, and Zostera marina grows mixed with pondweeds, Ruppia, Zannichellia and charophytes. Satellite images cannot tell these apart, nor from algal mats.'
      },
      {
        title: 'Gaps in coverage',
        text: 'Survey effort and data sharing differ between countries: not every country reported data for HOLAS 3, the Kaliningrad coast relies on older sets, and EMODnet’s seagrass records are almost absent from the Baltic Proper. Empty areas are often gaps in data.'
      },
      {
        title: 'Observed versus modelled',
        text: 'The conditions layers are a simple threshold model. They leave out wave exposure, ice scour, temperature, grazing, sediment dynamics, physical disturbance and colonisation history, and they rest on long-term means of predicted variables.'
      },
      {
        title: 'Spatial overlap is not causation',
        text: 'That two layers overlap, or that meadows changed while water quality changed, does not show that one caused the other. The site does not test causal hypotheses.'
      },
      {
        title: 'Satellite snapshots',
        text: 'The yearly analyses use one scene per year (or a short-season mosaic). Turbidity, blooms, waves and sun glint change what can be seen; the results are indicators for comparing years, not an inventory of meadow area.'
      }
    ],
    inventory:
      'No map on this site is a complete or definitive inventory of Baltic seagrass meadows. Read each layer as what it is: where seagrass was recorded, where vegetation was detected, or where conditions are suitable.'
  },
  benefits: {
    title: 'Ecosystem functions: documented in the literature or measured here?',
    intro:
      'Seagrass meadows have functions well documented in the scientific literature. This project measures none of them at the sites it shows. The figures for carbon, nitrogen and phosphorus on the site are illustrative estimates built from literature rates, not measurements.',
    cols: { fn: 'Function', literature: 'In the scientific literature', here: 'On this site', sources: 'Sources' },
    rows: [
      {
        fn: 'Carbon storage and burial',
        literature: 'Seagrass sediments store and bury organic carbon; rates vary widely between regions and are low in parts of the Baltic.',
        here: 'Not measured. “Meadows in numbers” multiplies the area of detected vegetation (species unknown) by eelgrass burial rates from Danish and Finnish meadows: an illustrative order of magnitude.',
        sources: 'Fourqurean et al. 2012; Röhr et al. 2016'
      },
      {
        fn: 'Nitrogen and phosphorus burial',
        literature: 'Meadow sediments retain nitrogen and phosphorus; the loss of meadows can release stored carbon and nitrogen.',
        here: 'Not measured. Estimated as above from carbon burial and sediment N:C and P:C ratios. Burial is storage in the seabed, not a reduction of the loads reaching the sea.',
        sources: 'Kindeberg et al. 2018; Moksnes et al. 2021'
      },
      {
        fn: 'Habitat for fish and other animals',
        literature: 'Meadows are nursery and feeding habitat, and Atlantic herring spawn on submerged vegetation.',
        here: 'Not measured.',
        sources: 'Boström et al. 2014; Kanstinger et al. 2018'
      },
      {
        fn: 'Sediment stabilisation and water clarity',
        literature: 'Leaves damp waves and currents, roots and rhizomes bind sediment, which can improve local water clarity.',
        here: 'Not measured.',
        sources: 'Boström et al. 2014'
      },
      {
        fn: 'Restoration potential',
        literature: 'Planting succeeds more often at large scale, where the original pressures have been removed and near existing meadows; survival is variable.',
        here: 'Not assessed. The conditions layers show where the environment meets HELCOM’s definitions, not where restoration would succeed.',
        sources: 'van Katwijk et al. 2016'
      }
    ],
    rules: [
      'Eutrophication, through reduced light, is widely considered a main pressure on Baltic seagrass, but not the only factor: depth, sediment, hydrodynamics and ice, salinity, temperature, grazing and physical disturbance also shape where meadows grow.',
      'Seagrass restoration cannot replace reductions of nutrient inputs at their source; at best it complements them.',
      'Figures from other regions or from the literature are not transferred to the sites shown here as if they had been measured there.'
    ]
  },
  restoration: {
    title: 'Restoration and recovery: evidence standard',
    intro:
      'Planting shoots is not the same as restoring a meadow. The story names restoration projects; the table below says what each, as cited here, actually reports, and what is not documented.',
    stagesTitle: 'Stages, from weakest to strongest evidence of success',
    stages: [
      { name: 'Planting or transplantation:', def: 'shoots or seeds put into the seabed (area, number of shoots).' },
      { name: 'Short-term survival:', def: 'a share of planted shoots alive after weeks or months.' },
      { name: 'Establishment:', def: 'plants surviving at least one or two full growing seasons, including winter.' },
      { name: 'Growth and reproduction:', def: 'shoot density rising by vegetative growth; flowering and seed set.' },
      { name: 'Expansion:', def: 'meadow area growing beyond the planted plots.' },
      { name: 'Long-term ecosystem recovery:', def: 'a self-sustaining meadow over many years, with its functions measured against a baseline and control sites.' }
    ],
    tableIntro:
      'For a claim of success, look for the monitoring period, the baseline, the number of plots or sites, the sample size, control or reference sites, and the outcome measured. Where these are not given below, they are not documented on this site; consult the project’s own page.',
    cols: { project: 'Project or study', reported: 'What is reported (as cited here)', stage: 'Highest stage evidenced', details: 'Monitoring details' },
    rows: [
      {
        project: 'Global review of 1,786 planting trials (van Katwijk et al. 2016)',
        reported: 'An estimated 37% of trials survived; better results for large plantings, sites freed of past pressures and sites near healthy meadows.',
        stage: 'Short-term survival (meta-analysis)',
        details: 'Peer-reviewed meta-analysis; survival definitions and periods vary between trials.'
      },
      {
        project: 'Puck Bay, reported natural recovery',
        reported: 'About 16 km² of eelgrass in 1987 and about 48 km² in 2009 are reported second-hand (Jankowska 2017; Boström et al. 2014, a personal communication).',
        stage: 'Not established',
        details: 'The original surveys and methods are not documented; a 2013 habitat map gives about 3.2 km² of eelgrass beds (Węsławski et al. 2013) and a 2025 model-based study finds 84–99% of the 1957 cover lost (Janowski et al. 2025). Whether, and how far, the meadows recovered is uncertain.'
      },
      {
        project: 'University of Southern Denmark, Horsens and Vejle fjords',
        reported: '14,400 shoots planted on 51 × 78 m in Horsens Fjord; two years later about 70 times as many shoots (about 1,005,000) and the vegetated area from 768 to 1,282 m². 84,000 shoots on 3.43 ha in Vejle Fjord.',
        stage: 'Growth and expansion (2 years, one plot)',
        details: 'A university news item (2022), not a peer-reviewed study; the planting date, replicates and controls are not given, and the item’s own percentage for the area gain (“about 30%”) does not match its figures (about 67%).'
      },
      {
        project: 'GEOMAR, ZOBLUC (Germany)',
        reported: 'Volunteer divers replant shoots, about 8 per m², in nine areas from Holnis to Fehmarn.',
        stage: 'Planting',
        details: 'Survival and monitoring: not documented here.'
      },
      {
        project: 'Tænketanken Hav, Danmark Planter Ålegræs',
        reported: 'More than 4,000 people planted 2.3 ha in 91 plantings since 2024.',
        stage: 'Planting',
        details: 'The project page gives no survival or establishment data; it says the University of Southern Denmark quality-assures the volunteers’ data.'
      },
      {
        project: 'University of Gothenburg, ZORRO (Sweden)',
        reported: 'A 2025 handbook sums up 59 plantings at 37 sites since 2011.',
        stage: 'Varies by planting',
        details: 'Outcomes per planting are in the handbook; not summarised here.'
      },
      {
        project: 'John Nurminen Foundation, Metsähallitus, City of Helsinki',
        reported: 'Eelgrass planted off Lauttasaari in 2024 and 2025; about a year later shoots reported growing and spreading in the shallowest plots (“cautiously positive”).',
        stage: 'Short-term survival',
        details: 'No shoot counts, area or survival rate are given; follow-up dives are planned (City of Helsinki news, 2026).'
      },
      {
        project: 'University of Tartu (Estonia)',
        reported: 'Eelgrass planted at 2–5 m at three sites off Prangli in 2022.',
        stage: 'Planting',
        details: 'Outcome: not documented here.'
      },
      {
        project: 'University of Gdańsk and the MARE Foundation (Poland)',
        reported: 'A 2025 pilot planting of eelgrass seedlings in Puck Bay, comparing transplanting methods.',
        stage: 'Planting (pilot)',
        details: 'Outcome: not documented here.'
      },
      {
        project: 'Skärgårdsstiftelsen and WWF Sweden, Skydd under ytan',
        reported: 'Mooring buoys so that boats need not anchor in the meadow, and a replanting trial (2019–2022).',
        stage: 'Protection; planting trial',
        details: 'Outcome of the planting trial: not documented here.'
      },
      {
        project: 'IOW, SEAGUARD-HIGHRES (Germany)',
        reported: 'High-resolution modelling of Greifswald Bay to choose places where seagrass can persist (2025–2029).',
        stage: 'Site selection (no planting reported)',
        details: 'Ongoing.'
      },
      {
        project: 'ZOSTERA project, Puck Bay (2010–2015)',
        reported: 'Work to bring back the natural range of eelgrass in inner Puck Bay.',
        stage: 'Not documented here',
        details: 'Outcome: not documented here.'
      }
    ],
    note:
      'Short-term survival or a single planted plot is not evidence of long-term restoration. None of the projects above is assessed by this site; the entries only report what their sources say.'
  },
  refs: {
    title: 'References and data provenance',
    intro:
      'Scientific publications and official reports first, then the datasets. Each entry names the claim or layer on this site that it supports. Sources of the story’s photographs and of the project links are given where they are used.',
    literature: 'Publications and reports',
    data: 'Datasets',
    accessed: 'accessed',
    supports: 'Supports:',
    dataSupports: 'the layer',
    items: refsFor('en')
  },
  link: 'Data & methods'
};
