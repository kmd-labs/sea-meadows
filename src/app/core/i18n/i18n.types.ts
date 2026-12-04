export type Lang = 'en' | 'pl';

export interface SourceItem {
  label: string;
  licence: string;
  url: string;
}

/**
 * Every user-facing text of the application in one language.
 * Add new translation keys here first so TypeScript enforces parity across en.ts and pl.ts.
 */
export interface Dict {
  htmlLang: string;
  docTitle: string;
  langName: string;

  // Top HUD & Navigation
  settingsTitle: string;
  themeLabel: string;
  themeLight: string;
  themeDark: string;
  changeLanguage: string;
  chooseView: string;
  stageAriaLabel: string;

  // Bottom Dock & Glossary
  timelineLabel: string;
  glossary: string;
  glossaryDesc: string;
  close: string;

  // Application-specific keys
  appName: string;
  loading: string;
  loadError: string;
  views: { baltic: string; sites: string };
  siteAria: string;
  siteLayerAria: string;
  siteLayers: { cls: string; rgb: string; chg: string; periods: string };
  balticLayersAria: string;
  legend: {
    potential: string;
    sav: string;
    bare: string;
    nodata: string;
    gain: string;
    loss: string;
    stable: string;
    periodsGain: string;
    periodsLoss: string;
    periodsStable: string;
    zostera: string;
    rooted: string;
    hard: string;
    holasZostera: string;
    holasCharophytes: string;
    subbasins: string;
    frames: string;
    s2Visible: string;
    s2Often: string;
    s2Sometimes: string;
  };
  layerHints: {
    potential: string;
    s2Visible: string;
    holasZostera: string;
    holasCharophytes: string;
    subbasins: string;
    frames: string;
  };
  readout: {
    vegetation: string;
    ofZone: string;
    scene: string;
    quality: string;
    change: string;
    noScene: string;
    periods: string;
    zone: string;
    clickHint: string;
    noChange: string;
    net: string;
  };
  quality: { good: string; turbid: string; atypical: string; clouds: string; off_window: string };
  lowContrast: string;
  buttons: { chart: string; data: string; method: string; subbasins: string; sources: string; play: string; pause: string };
  chart: {
    title: string;
    yAxis: string;
    band: string;
    weak: string;
    caption: string;
    noData: string;
    trend: string;
  };
  table: {
    title: string;
    year: string;
    date: string;
    contrast: string;
    coverage: string;
    sav: string;
    range: string;
    pct: string;
    depth95: string;
    change: string;
    quality: string;
    note: string;
  };
  subTable: {
    title: string;
    code: string;
    name: string;
    photic: string;
    zostera: string;
    rooted: string;
    holasZ: string;
    holasC: string;
    total: string;
    note: string;
  };
  subCard: {
    photic: string;
    zostera: string;
    rooted: string;
    hard: string;
    holasZ: string;
    holasC: string;
    hub: string;
    ofCells: string;
    s2: string;
    s2Photic: string;
  };
  method: {
    siteTitle: string;
    siteSteps: string[];
    siteLimits: string;
    balticTitle: string;
    balticSteps: string[];
    balticLimits: string;
    s2Title: string;
    s2Steps: string[];
    s2Limits: string;
    terms: { term: string; def: string }[];
  };
  sources: { title: string; intro: string; items: SourceItem[] };
  intro: { baltic: string; sites: string };
}
