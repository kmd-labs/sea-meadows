/**
 * The dataset registry: one entry per dataset the app shows or lists, shared by the multi-source explorer, the area
 * profile, the Observatory and the Open Data page. Language-neutral fields only (official titles, licences, URLs,
 * periods, how to draw it); the descriptions in words are in the i18n dictionaries (obs.datasets[id]).
 *
 * Raw downloads stay in data/raw/ (git-ignored); processed files are published under src/assets/data/. Every field
 * comes from the provider's metadata record, read on the retrieval date; a field the provider does not state is null.
 */

export type DatasetId =
  | 'gbif-hist'
  | 'gbif-hist-grid'
  | 'holas2'
  | 'holas3'
  | 'novana'
  | 'emodnet-eov'
  | 'emodnet-hub'
  | 'emodnet-eusm'
  | 'emodnet-eusm-conf'
  | 'gbif-noltei'
  | 's2-sites'
  | 'potential'
  | 'conditions-grid'
  | 'helcom-predictors';

/**
 * Kind of evidence. The first five are the classes of seagrass layers the explorer keeps apart; the last two are
 * not seagrass layers at all (satellite-derived vegetation, environmental variables).
 */
export type Category = 'occurrence' | 'assessment' | 'field' | 'habitatMap' | 'model' | 'satellite' | 'environment';

/** Groups of the source selector. */
export type Group = 'historical' | 'regional' | 'field' | 'habitat' | 'other';

export type Geometry = 'point' | 'grid' | 'polygon' | 'raster';

/** pending: the dataset is described and its ingestion documented, but no data are loaded (never simulated). */
export type Status = 'available' | 'pending';

/** Regions for the Open Data filter. */
export type Region = 'baltic' | 'kattegat' | 'denmark' | 'germany' | 'europe';

const EMODNET_WMS = 'https://ows.emodnet-seabedhabitats.eu/geoserver/emodnet_view/wms';
export const EMODNET_WFS = 'https://ows.emodnet-seabedhabitats.eu/geoserver/emodnet_view/wfs';

/** How a dataset is drawn on one side of the divider. */
export type Render =
  | { kind: 'squares'; url: string; style: 'hist' | 'holas3' | 'holas2' }
  | { kind: 'points'; url: string; style: 'occurrence' | 'cover' }
  /** legend: layers whose small legend icons go in the dock; legendImage: a layer whose full legend is shown in "About". */
  | { kind: 'wms'; url: string; layers: string; styles?: string; cql?: string; opacity: number; legend: string[]; legendImage?: string }
  | { kind: 'none' };

export interface Download {
  format: 'geojson' | 'csv' | 'geotiff' | 'zip' | 'json';
  /** Local file (relative to <base href>) or an official remote URL. */
  url: string;
  /** Built in the browser from the GeoJSON (CSV). */
  derived?: boolean;
  remote?: boolean;
}

export interface Dataset {
  id: DatasetId;
  group: Group;
  category: Category;
  /** Selectable on either side of the divider. */
  explorer: boolean;
  publisher: string;
  /** The provider's title, quoted. */
  title: string;
  taxon: string;
  /** Period the provider's assessment refers to (its label), when it is an assessment. */
  assessmentPeriod: string | null;
  /** Years of the underlying observations. */
  observationPeriod: string | null;
  /** First and last year, for filters and the timeline; null when not dated. */
  years: [number, number] | null;
  published: string | null;
  resolution: string | null;
  geometry: Geometry;
  licence: string;
  licenceUrl: string | null;
  attribution: string;
  retrieved: string;
  sourceUrl: string;
  metadataUrl: string | null;
  status: Status;
  render: Render;
  regions: Region[];
  downloads: Download[];
  /** Pipeline step that made the local file. */
  pipeline: string | null;
}

export const RETRIEVED = '2026-12-06';

export const DATASETS: Dataset[] = [
  {
    id: 'gbif-hist',
    group: 'historical',
    category: 'occurrence',
    explorer: true,
    publisher: 'GBIF.org (35 publishing datasets)',
    title: 'GBIF occurrence records of Zostera marina L., 1800–1999',
    taxon: 'Zostera marina L. (GBIF taxon 2863967)',
    assessmentPeriod: null,
    observationPeriod: '1818–1999',
    years: [1818, 1999],
    published: null,
    resolution: 'Points; coordinate uncertainty ≤ 5 km or not given',
    geometry: 'point',
    licence: 'CC0 1.0 / CC BY 4.0 (per record)',
    licenceUrl: 'https://www.gbif.org/terms',
    attribution: 'GBIF.org, occurrence records of Zostera marina before 2000; datasets as listed in SOURCES.md',
    retrieved: RETRIEVED,
    sourceUrl: 'https://www.gbif.org/species/2863967',
    metadataUrl: 'https://www.gbif.org/occurrence/search?taxon_key=2863967&year=1800,1999',
    status: 'available',
    render: { kind: 'points', url: 'assets/data/explorer/gbif_hist.geojson', style: 'occurrence' },
    regions: ['baltic', 'kattegat'],
    downloads: [
      { format: 'geojson', url: 'assets/data/explorer/gbif_hist.geojson' },
      { format: 'csv', url: 'assets/data/explorer/gbif_hist.geojson', derived: true }
    ],
    pipeline: 'tools/pipeline/explorer_gbif_hist.mjs'
  },
  {
    id: 'gbif-hist-grid',
    group: 'historical',
    category: 'occurrence',
    explorer: true,
    publisher: 'GBIF.org; gridded by Sea Meadows',
    title: 'GBIF records of Zostera marina before 2000 on the HELCOM 5 km grid',
    taxon: 'Zostera marina L. (GBIF taxon 2863967)',
    assessmentPeriod: null,
    observationPeriod: '1806–1999',
    years: [1806, 1999],
    published: null,
    resolution: '5 × 5 km squares (EPSG:3035), cut to depths < 10 m as HOLAS 3',
    geometry: 'grid',
    licence: 'CC0 1.0 / CC BY 4.0 (per record)',
    licenceUrl: 'https://www.gbif.org/terms',
    attribution: 'GBIF.org; squares derived by Sea Meadows (tools/pipeline/then_now.py)',
    retrieved: '2026-12-05',
    sourceUrl: 'https://www.gbif.org/species/2863967',
    metadataUrl: null,
    status: 'available',
    render: { kind: 'squares', url: 'assets/data/baltic/zostera_then.geojson', style: 'hist' },
    regions: ['baltic', 'kattegat'],
    downloads: [
      { format: 'geojson', url: 'assets/data/baltic/zostera_then.geojson' },
      { format: 'csv', url: 'assets/data/baltic/zostera_then.geojson', derived: true }
    ],
    pipeline: 'tools/pipeline/then_now.py'
  },
  {
    id: 'holas2',
    group: 'regional',
    category: 'assessment',
    explorer: true,
    publisher: 'HELCOM',
    title: 'Zostera marina distribution (HOLAS 2)',
    taxon: 'Zostera marina L.',
    assessmentPeriod: '2011–2016 (HOLAS II)',
    observationPeriod: '1995–2016 (varies by country)',
    years: [1995, 2016],
    published: '2018-01-15',
    resolution: '5 × 5 km squares (EPSG:3035), published as a 1 km raster',
    geometry: 'grid',
    licence: 'Free use with citation: “HELCOM HOLAS II Dataset: Zostera marina distribution (2018)”',
    licenceUrl: null,
    attribution: 'HELCOM HOLAS II Dataset: Zostera marina distribution (2018)',
    retrieved: RETRIEVED,
    sourceUrl:
      'https://maps.helcom.fi/website/download/HOLAS%20II%202011-2015%20indicators%20and%20assessments%20data/Zostera_marina_distribution.zip',
    metadataUrl: 'https://metadata.helcom.fi/geonetwork/srv/eng/catalog.search#/metadata/ca327bb1-d3cb-46c2-8316-f5f62f889090',
    status: 'available',
    render: { kind: 'squares', url: 'assets/data/explorer/holas2_zostera.geojson', style: 'holas2' },
    regions: ['baltic', 'kattegat'],
    downloads: [
      { format: 'geojson', url: 'assets/data/explorer/holas2_zostera.geojson' },
      { format: 'csv', url: 'assets/data/explorer/holas2_zostera.geojson', derived: true },
      {
        format: 'geotiff',
        url: 'https://maps.helcom.fi/website/download/HOLAS%20II%202011-2015%20indicators%20and%20assessments%20data/Zostera_marina_distribution.zip',
        remote: true
      }
    ],
    pipeline: 'tools/pipeline/explorer_holas2.mjs'
  },
  {
    id: 'holas3',
    group: 'regional',
    category: 'assessment',
    explorer: true,
    publisher: 'HELCOM',
    title: 'Zostera marina distribution 2016-2021 HOLAS 3 (Benthic species 2016-2021, HOLAS 3)',
    taxon: 'Zostera marina L.',
    assessmentPeriod: '2016–2021 (HOLAS 3)',
    observationPeriod: '2000–2021 (HOLAS 3 data call, HOLAS 2 data and the HELCOM Biodiversity database)',
    years: [2000, 2021],
    published: '2023-02-14',
    resolution: '5 × 5 km squares (EPSG:3035) on a 1 km raster, cut to depths < 10 m',
    geometry: 'grid',
    licence: 'CC BY, cited as “HELCOM HOLAS 3 Dataset (2023)”',
    licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attribution: 'HELCOM HOLAS 3 Dataset (2023)',
    retrieved: '2026-12-05',
    sourceUrl: 'https://maps.helcom.fi/website/MADS/download/?id=biodiversity130',
    metadataUrl: 'https://metadata.helcom.fi/geonetwork/srv/eng/catalog.search#/metadata/0e879921-850a-4fd4-894f-90ce568a2b66',
    status: 'available',
    render: { kind: 'squares', url: 'assets/data/baltic/zostera_now.geojson', style: 'holas3' },
    regions: ['baltic', 'kattegat'],
    downloads: [
      { format: 'geojson', url: 'assets/data/baltic/zostera_now.geojson' },
      { format: 'csv', url: 'assets/data/baltic/zostera_now.geojson', derived: true },
      { format: 'geotiff', url: 'https://maps.helcom.fi/website/MADS/download/?id=biodiversity130', remote: true }
    ],
    pipeline: 'tools/pipeline/then_now.py'
  },
  {
    id: 'novana',
    group: 'field',
    category: 'field',
    explorer: true,
    publisher: 'NOVANA, Danish National Monitoring and Assessment Programme (local authorities; database ODA)',
    title: 'NOVANA eelgrass transect observations 2011–2022 (as used by Upadhyay Stæhr et al. 2026)',
    taxon: 'Zostera marina L.',
    assessmentPeriod: null,
    observationPeriod: '2011–2022 (per the reference study; not verified on data)',
    years: [2011, 2022],
    published: null,
    resolution: 'Observation points along T-shaped transects (video segments ~2 m × 5–10 m; diver points every 15–20 m)',
    geometry: 'point',
    licence: 'Not established: the data are not publicly downloadable (“Data will be made available on request.”)',
    licenceUrl: null,
    attribution: 'NOVANA (Danish Environmental Protection Agency, local authorities); Upadhyay Stæhr et al. (2026), ECSS 338: 109934',
    retrieved: RETRIEVED,
    sourceUrl: 'https://doi.org/10.1016/j.ecss.2026.109934',
    metadataUrl: 'https://zenodo.org/records/20081433',
    status: 'pending',
    render: { kind: 'points', url: 'assets/data/explorer/novana_obs.geojson', style: 'cover' },
    regions: ['denmark', 'kattegat'],
    downloads: [],
    pipeline: 'tools/pipeline/novana_ingest.mjs'
  },
  {
    id: 'emodnet-eov',
    group: 'habitat',
    category: 'habitatMap',
    explorer: true,
    publisher: 'EMODnet Seabed Habitats',
    title: 'Seagrass cover (Essential Ocean Variable) in Europe and the Caribbean, version 2025',
    taxon: 'Seagrass beds (mostly OSPAR “Zostera beds”; all seagrass species in Europe)',
    assessmentPeriod: null,
    observationPeriod: 'Mixed survey dates (compiled records; many 1990s–2010s)',
    years: null,
    published: '2025-10-03',
    resolution: 'Points and polygons as surveyed',
    geometry: 'polygon',
    licence: 'CC BY 4.0 (European subset)',
    licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attribution:
      'EMODnet Seabed Habitats (2025). Seagrass cover (Essential Ocean Variable) in Europe and the Caribbean, version 2025. European Marine Observation and Data Network (EMODnet) Seabed Habitats.',
    retrieved: RETRIEVED,
    sourceUrl: 'https://emodnet.ec.europa.eu/en/seabed-habitats',
    metadataUrl: 'https://gis.ices.dk/geonetwork/srv/eng/catalog.search#/metadata/39746d9c-4220-425c-bc26-7cb3056c36a5',
    status: 'available',
    render: {
      kind: 'wms',
      url: EMODNET_WMS,
      layers: 'seagrass_eov_poly_2025,seagrass_eov_points_2025',
      opacity: 0.95,
      legend: ['seagrass_eov_poly_2025', 'seagrass_eov_points_2025']
    },
    regions: ['kattegat', 'denmark', 'europe'],
    downloads: [{ format: 'zip', url: 'https://files.emodnet-seabedhabitats.eu/data/SeagrassBeds_EOV_2025.zip', remote: true }],
    pipeline: null
  },
  {
    id: 'emodnet-hub',
    group: 'habitat',
    category: 'habitatMap',
    explorer: true,
    publisher: 'EMODnet Seabed Habitats (map by the Leibniz Institute for Baltic Sea Research Warnemünde)',
    title: 'EMODnet Seabed Habitats collated habitat maps, HELCOM HUB: Zostera biotopes (…1B7) of “Habitats and Biotopes in the German Baltic Sea”',
    taxon: 'HELCOM HUB biotopes AA.H1B7 and AA.J1B7 (photic muddy or sandy sediment dominated by Zostera marina)',
    assessmentPeriod: null,
    observationPeriod: '2010–2021',
    years: [2010, 2021],
    published: '2023-12-21',
    resolution: 'Polygons (1 km region-wide, 50 m in selected areas)',
    geometry: 'polygon',
    licence: 'CC BY 4.0',
    licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attribution: 'EMODnet Seabed Habitats; map DE005001, Leibniz Institute for Baltic Sea Research Warnemünde (CC BY 4.0)',
    retrieved: RETRIEVED,
    sourceUrl: 'https://emodnet.ec.europa.eu/en/seabed-habitats',
    metadataUrl: 'https://gis.ices.dk/geonetwork/srv/eng/catalog.search#/metadata/78db960d-b932-4454-8bc1-5cb46bb2a85a',
    status: 'available',
    render: {
      kind: 'wms',
      url: EMODNET_WMS,
      layers: 'habitat_boxes_helcomhub,helcomhub_maps_full',
      styles: 'habitat_box_outline,',
      // only map DE005001 has Zostera biotopes (WFS, 2026-12-06: 71 × AA.H1B7, 92 × AA.J1B7), so only its box is outlined
      cql: "gui='DE005001';hab_type LIKE '%1B7%'",
      opacity: 0.95,
      legend: [],
      legendImage: 'helcomhub_maps_full'
    },
    regions: ['germany', 'baltic'],
    downloads: [{ format: 'zip', url: 'https://files.emodnet-seabedhabitats.eu/data/EMODnetSBH_HELCOM_surveymaps.zip', remote: true }],
    pipeline: null
  },
  {
    id: 'emodnet-eusm',
    group: 'habitat',
    category: 'model',
    explorer: true,
    publisher: 'EMODnet Seabed Habitats',
    title: 'EUSeaMap 2025 Broad-Scale Predictive Habitat Map for Europe, HELCOM HUB classification',
    taxon: 'None: broad habitat classes (HELCOM HUB levels 2–3), not species',
    assessmentPeriod: null,
    observationPeriod: 'Model inputs of various dates; model run 2023–2025',
    years: null,
    published: '2025-11-11',
    resolution: '~100 m (0.00104°) model grid',
    geometry: 'polygon',
    licence: 'CC BY 4.0',
    licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attribution:
      'Licensed under CC-BY 4.0 from the European Marine Observation and Data Network (EMODnet) Seabed Habitats initiative, funded by the European Commission.',
    retrieved: RETRIEVED,
    sourceUrl: 'https://emodnet.ec.europa.eu/en/seabed-habitats',
    metadataUrl: 'https://gis.ices.dk/geonetwork/srv/eng/catalog.search#/metadata/cec07b5e-3a9c-4492-b115-126a17c08697',
    status: 'available',
    // four simplifications, each drawn by the server only in its own scale range (800 m … full detail)
    render: {
      kind: 'wms',
      url: EMODNET_WMS,
      layers: 'eusm2025_helcom_800,eusm2025_helcom_400,eusm2025_helcom_200,eusm2025_helcom_full',
      opacity: 0.75,
      legend: [],
      legendImage: 'eusm2025_helcom_200'
    },
    regions: ['baltic', 'kattegat', 'europe'],
    downloads: [{ format: 'zip', url: 'https://files.emodnet-seabedhabitats.eu/data/EUSeaMap_2025_BalticSea.zip', remote: true }],
    pipeline: null
  },
  {
    id: 'emodnet-eusm-conf',
    group: 'habitat',
    category: 'model',
    explorer: true,
    publisher: 'EMODnet Seabed Habitats',
    title:
      'EUSeaMap 2025 – Confidence in Classification of MSFD Benthic Broad Habitat Types, EUNIS 2019 Habitats, and Helcom Hub and Barcelona Convention Regional Classification Systems',
    taxon: 'None: confidence of the model classes (1 low, 2 moderate, 3 high)',
    assessmentPeriod: null,
    observationPeriod: 'Model run 2023–2025',
    years: null,
    published: '2025-11-11',
    resolution: '~100 m raster',
    geometry: 'raster',
    licence: 'CC BY 4.0',
    licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attribution:
      'Licensed under CC-BY 4.0 from the European Marine Observation and Data Network (EMODnet) Seabed Habitats initiative, funded by the European Commission.',
    retrieved: RETRIEVED,
    sourceUrl: 'https://emodnet.ec.europa.eu/en/seabed-habitats',
    metadataUrl: 'https://gis.ices.dk/geonetwork/srv/eng/catalog.search#/metadata/0d0d0a57-28ee-4b37-8b1c-414122f1c9da',
    status: 'available',
    render: { kind: 'wms', url: EMODNET_WMS, layers: 'eusm2025_msfd_bbht_and_eunis2019_conf', opacity: 0.75, legend: ['eusm2025_msfd_bbht_and_eunis2019_conf'] },
    regions: ['baltic', 'kattegat', 'europe'],
    downloads: [{ format: 'zip', url: 'https://files.emodnet-seabedhabitats.eu/data/EUSeaMap_2025.zip', remote: true }],
    pipeline: null
  },
  // ── not on the divider: listed on the Open Data page and in the Observatory ──
  {
    id: 'gbif-noltei',
    group: 'historical',
    category: 'occurrence',
    explorer: false,
    publisher: 'GBIF.org',
    title: 'GBIF occurrence records of Zostera noltei Hornem., 2000–2026',
    taxon: 'Zostera noltei Hornem. (GBIF taxon 2863938)',
    assessmentPeriod: null,
    observationPeriod: '2000–2026',
    years: [2000, 2026],
    published: null,
    resolution: 'Points; coordinate uncertainty ≤ 1 km or not given',
    geometry: 'point',
    licence: 'CC0 1.0 / CC BY 4.0 (per record)',
    licenceUrl: 'https://www.gbif.org/terms',
    attribution: 'GBIF.org, occurrence records of Zostera noltei; datasets as listed in SOURCES.md',
    retrieved: '2026-12-05',
    sourceUrl: 'https://www.gbif.org/species/2863938',
    metadataUrl: null,
    status: 'available',
    render: { kind: 'none' },
    regions: ['baltic', 'kattegat'],
    downloads: [
      { format: 'geojson', url: 'assets/data/baltic/zostera_noltei.geojson' },
      { format: 'csv', url: 'assets/data/baltic/zostera_noltei.geojson', derived: true }
    ],
    pipeline: 'tools/pipeline/noltei_fetch.py'
  },
  {
    id: 's2-sites',
    group: 'other',
    category: 'satellite',
    explorer: false,
    publisher: 'Sea Meadows, from Copernicus Sentinel-2 L2A (Earth Search, Element 84)',
    title: 'Yearly Sentinel-2 analyses of ten 20 × 20 km frames, 2017–2026',
    taxon: 'Submerged vegetation (not species-specific)',
    assessmentPeriod: null,
    observationPeriod: '2017–2026 (one August scene per year)',
    years: [2017, 2026],
    published: null,
    resolution: '10 m',
    geometry: 'raster',
    licence: 'Contains modified Copernicus Sentinel data 2017–2026',
    licenceUrl: 'https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice',
    attribution: 'Contains modified Copernicus Sentinel data 2017–2026; analysis by Sea Meadows',
    retrieved: '2026-12-05',
    sourceUrl: 'https://earth-search.aws.element84.com/v1',
    metadataUrl: null,
    status: 'available',
    render: { kind: 'none' },
    regions: ['baltic', 'kattegat', 'denmark', 'germany'],
    downloads: [{ format: 'json', url: 'assets/data/sites/puck/site.json' }],
    pipeline: 'tools/pipeline/site_analysis.py'
  },
  {
    id: 'potential',
    group: 'other',
    category: 'model',
    explorer: false,
    publisher: 'Sea Meadows, from HELCOM / Protect Baltic predictors',
    title: 'Seabed with conditions for seagrass, charophytes and other rooted plants (HELCOM HUB definitions)',
    taxon: 'Conditions for Zostera marina (HUB …1B7) and for rooted plants (HUB …1B)',
    assessmentPeriod: null,
    observationPeriod: 'Predictors of various periods (Secchi depth and salinity means)',
    years: null,
    published: null,
    resolution: '250 m',
    geometry: 'raster',
    licence: 'Derived from HELCOM data (“Data can be used freely given that the source (HELCOM) is cited.”)',
    licenceUrl: null,
    attribution: 'HELCOM (Protect Baltic predictors); model by Sea Meadows',
    retrieved: '2026-12-05',
    sourceUrl: 'https://metadata.helcom.fi/geonetwork/srv/api/records/d1830d19-ddd7-42c5-a9e7-335a2a7df4d8',
    metadataUrl: null,
    status: 'available',
    render: { kind: 'none' },
    regions: ['baltic', 'kattegat'],
    downloads: [{ format: 'json', url: 'assets/data/baltic/stats.json' }],
    pipeline: 'tools/pipeline/baltic_model.py'
  },
  {
    id: 'conditions-grid',
    group: 'other',
    category: 'model',
    explorer: false,
    publisher: 'Sea Meadows, from HELCOM / Protect Baltic predictors',
    title: 'Conditions for seagrass by area: 55 km squares and HELCOM sub-basins (HELCOM HUB AA.J1B7 rules)',
    taxon: 'Conditions for Zostera marina (HUB …1B7)',
    assessmentPeriod: null,
    observationPeriod: 'Predictors of various periods (Secchi depth and salinity means)',
    years: null,
    published: null,
    resolution: '55 km squares and the 17 HELCOM sub-basins, summed from 250 m cells',
    geometry: 'grid',
    licence: 'Derived from HELCOM data (“Data can be used freely given that the source (HELCOM) is cited.”)',
    licenceUrl: null,
    attribution: 'HELCOM (Protect Baltic predictors); squares by Sea Meadows',
    retrieved: '2026-12-05',
    sourceUrl: 'https://metadata.helcom.fi/geonetwork/srv/api/records/d1830d19-ddd7-42c5-a9e7-335a2a7df4d8',
    metadataUrl: null,
    status: 'available',
    render: { kind: 'none' },
    regions: ['baltic', 'kattegat'],
    downloads: [
      { format: 'geojson', url: 'assets/data/conditions/grid.geojson' },
      { format: 'csv', url: 'assets/data/conditions/grid.geojson', derived: true },
      { format: 'geojson', url: 'assets/data/conditions/subbasins.geojson' },
      { format: 'csv', url: 'assets/data/conditions/subbasins.geojson', derived: true }
    ],
    pipeline: 'tools/pipeline/conditions_grid.mjs'
  },
  {
    id: 'helcom-predictors',
    group: 'other',
    category: 'environment',
    explorer: false,
    publisher: 'HELCOM / Protect Baltic',
    title: 'HELCOM / Protect Baltic predictors, 250 m: depth, Secchi depth, bottom and surface salinity, substrate',
    taxon: 'None (environmental variables)',
    assessmentPeriod: null,
    observationPeriod: 'Various (Copernicus Baltic reanalyses, Baltic Sea Bathymetry Database)',
    years: null,
    published: null,
    resolution: '250 m',
    geometry: 'raster',
    licence: '“Data can be used freely given that the source (HELCOM) is cited.”',
    licenceUrl: null,
    attribution: 'HELCOM (Protect Baltic predictors)',
    retrieved: '2026-12-05',
    sourceUrl: 'https://metadata.helcom.fi/geonetwork/srv/api/records/d1830d19-ddd7-42c5-a9e7-335a2a7df4d8',
    metadataUrl: 'https://metadata.helcom.fi/geonetwork/srv/api/records/d1830d19-ddd7-42c5-a9e7-335a2a7df4d8',
    status: 'available',
    render: { kind: 'none' },
    regions: ['baltic', 'kattegat'],
    downloads: [],
    pipeline: 'tools/pipeline/helcom_fetch.py'
  }
];

export const DATASET: Record<DatasetId, Dataset> = Object.fromEntries(DATASETS.map(d => [d.id, d])) as Record<DatasetId, Dataset>;

/** The source selector's groups, in order, and the explorer's datasets in each. */
export const GROUPS: Group[] = ['historical', 'regional', 'field', 'habitat'];

/** Quick comparisons (E is the custom choice). */
export type PresetId = 'A' | 'B' | 'C' | 'D' | 'E';
export const PRESETS: Record<Exclude<PresetId, 'E'>, [DatasetId, DatasetId]> = {
  A: ['gbif-hist-grid', 'holas3'],
  B: ['holas2', 'holas3'],
  C: ['holas3', 'novana'],
  D: ['novana', 'emodnet-eov']
};

/** Observed evidence (records, assessments of records, field observations, mapped habitat) versus modelled. */
export const isModelled = (c: Category) => c === 'model';

/**
 * What can be said about putting two datasets side by side. Never "comparable" outright: at best they share a
 * spatial unit and an area (harmonised), and the notes say what still differs.
 */
export type Comparability = 'same' | 'harmonised' | 'caution' | 'notComparable';
export type ComparabilityNote =
  | 'sameGrid'
  | 'holasShared'
  | 'holasDepth'
  | 'effort'
  | 'units'
  | 'kinds'
  | 'modelled'
  | 'danishOnly'
  | 'ospar'
  | 'germanOnly'
  | 'pending'
  | 'noTimeSeries';

export function comparability(a: DatasetId, b: DatasetId): { level: Comparability; notes: ComparabilityNote[] } {
  if (a === b) return { level: 'same', notes: [] };
  const A = DATASET[a];
  const B = DATASET[b];
  const pair = new Set([a, b]);
  const notes: ComparabilityNote[] = [];
  let level: Comparability = 'caution';
  if (pair.has('holas2') && pair.has('holas3')) {
    level = 'harmonised';
    notes.push('sameGrid', 'holasShared', 'holasDepth', 'noTimeSeries');
  } else if (pair.has('gbif-hist-grid') && pair.has('holas3')) {
    level = 'harmonised';
    notes.push('sameGrid', 'effort');
  } else {
    if (A.geometry !== B.geometry || A.resolution !== B.resolution) notes.push('units');
    if (A.category !== B.category) notes.push('kinds');
    if (pair.has('gbif-hist') || pair.has('gbif-hist-grid')) notes.push('effort');
  }
  if (isModelled(A.category) !== isModelled(B.category)) {
    level = 'notComparable';
    notes.push('modelled');
  }
  if (pair.has('novana')) notes.push('danishOnly');
  if (pair.has('emodnet-eov')) notes.push('ospar');
  if (pair.has('emodnet-hub')) notes.push('germanOnly');
  if (A.status === 'pending' || B.status === 'pending') notes.push('pending');
  return { level, notes: [...new Set(notes)] };
}
