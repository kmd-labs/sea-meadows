import { Category, Comparability, ComparabilityNote, DatasetId, Geometry, Group, PresetId, Region } from '../registry/datasets';

/** What a dataset is, in words: shown in the source picker, the panels and "About this dataset". */
export interface DatasetText {
  name: string;
  /** For the pickers and the tags on the divider. */
  short: string;
  /** Kind of data, e.g. "Occurrence records (points)". */
  type: string;
  coverage: string;
  /** What one feature on the map stands for, and what it does not. */
  represents: string;
  about: {
    origin: string;
    collection: string;
    processing: string;
    temporal: string;
    spatial: string;
    biases: string;
    quality: string;
    licence: string;
  };
}

/** Texts of the Baltic Seagrass Observatory: the landing panel, the multi-source explorer, area profiles, Open Data. */
export interface ObsDict {
  brand: string;
  tagline: string;
  views: { observatory: string; explorer: string; data: string };
  categories: Record<Category, string>;
  /** One line on what each kind of evidence can and cannot say. */
  categoryNotes: Record<Category, string>;
  groups: Record<Group, string>;
  geometry: Record<Geometry, string>;
  regions: Record<Region, string>;
  datasets: Record<DatasetId, DatasetText>;
  fields: {
    id: string;
    publisher: string;
    title: string;
    taxon: string;
    type: string;
    assessmentPeriod: string;
    observationPeriod: string;
    coverage: string;
    resolution: string;
    geometry: string;
    published: string;
    retrieved: string;
    licence: string;
    attribution: string;
    source: string;
    metadata: string;
    pipeline: string;
    notStated: string;
  };
  status: { available: string; pending: string };
  about: {
    title: string;
    button: string;
    sections: Record<keyof DatasetText['about'], string>;
    legend: string;
  };
  /** The permanent note under every comparison. */
  note: string;
  explorer: {
    left: string;
    right: string;
    sideAria: { left: string; right: string };
    swap: string;
    presetsAria: string;
    presets: Record<PresetId, { label: string; hint: string }>;
    /** Notes may use {n} (HOLAS II squares also in HOLAS 3), {m} (HOLAS II squares), {k} (squares only in HOLAS 3). */
    compare: { levels: Record<Comparability, string>; notes: Record<ComparabilityNote, string> };
    legend: {
      square: string;
      doubtful: string;
      doubtfulTip: string;
      record: string;
      cluster: string;
      cover: string;
      coverAbsent: string;
      outline: string;
      /** Labels of EMODnet legend icons, by WMS layer name. */
      layers: Record<string, string>;
      noData: string;
      noDataTip: string;
      countPoints: string;
      countSquares: string;
    };
    loading: string;
    error: string;
    retry: string;
    pendingTag: string;
    pendingText: string;
    pendingTitle: string;
    readTitle: string;
    moreNotes: string;
    lessNotes: string;
    modelledTag: string;
    area: { aria: string; all: string; remoteNote: string };
    otherLayers: string;
    clickHint: string;
  };
  panel: {
    feature: string;
    profile: string;
    cluster: string;
    zoomIn: string;
    openRecord: string;
    more: string;
    remote: string;
    keys: {
      records: string;
      years: string;
      doubtful: string;
      inHolas3: string;
      square: string;
      uncertainty: string;
      dataset: string;
      cover: string;
      depth: string;
      transect: string;
    };
    yes: string;
    no: string;
    basis: Record<string, string>;
    confidence: Record<'1' | '2' | '3', string>;
  };
  profile: {
    title: string;
    outside: string;
    absence: string;
    loading: string;
    error: string;
    pending: string;
    records: string;
    noRecords: string;
    inSquare: string;
    noSquare: string;
    eovPolygon: string;
    eovPoints: string;
    eovNone: string;
    hubYes: string;
    hubNone: string;
    hubOutside: string;
    eusmNone: string;
    confNone: string;
    method: string;
  };
  observatory: {
    collapse: string;
    expand: string;
    minimize: string;
    restore: string;
    intro: string;
    /** The figures by kind of evidence, each with its own unit (they are not comparable with each other). */
    numbers: {
      records: { kind: string; source: string; unit: string; note: string };
      assessment: { kind: string; source: string; unit: string; holas3: string; holas2: string; shared: string; only3: string; only2: string; note: string };
      satellite: { kind: string; source: string; unit: string; note: string };
    };
    /** Every layer on the Observatory's map: name, then kind of evidence, source, period and unit. */
    legend: {
      title: string;
      toggle: string;
      holas3: string;
      holas3Doubt: string;
      holas3DoubtShort: string;
      subbasins: string;
      frames: string;
      limit: string;
      meta: { holas3: string; holas3Doubt: string; subbasins: string; frames: string; limit: string };
    };
    mapHint: string;
    limitsTitle: string;
    limits: string[];
  };
  data: {
    title: string;
    intro: string;
    filtersAria: string;
    filters: { source: string; category: string; region: string; period: string; all: string; reset: string };
    periods: { before2000: string; from2000: string; undated: string };
    count: string;
    none: string;
    download: string;
    official: string;
    derivedCsv: string;
    noRedistribution: string;
    pending: string;
    viewOnMap: string;
    metadata: string;
    methodTitle: string;
    method: string[];
    attributionTitle: string;
    attribution: string;
    exportsPending: string;
  };
}
