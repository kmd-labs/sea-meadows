import { MethodsDict } from './methods.types';
import { ObsDict } from './obs.types';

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
/** A photo in the introduction: what it shows (alt) and its caption. */
export interface PrimerPhoto {
  alt: string;
  caption: string;
}

/** The pictures of the introduction: photos (credits in intro-figure.component.ts) and small charts. */
export interface PrimerFigures {
  /** Before the author's name. */
  photoBy: string;
  /** The credit of a drawing (a botanical plate). */
  plateBy: string;
  publicDomain: string;
  cover: PrimerPhoto;
  what: PrimerPhoto;
  chara: PrimerPhoto;
  why: PrimerPhoto;
  pressures: PrimerPhoto;
  /** The curiosity about the seaweed roofs of Læsø. */
  curio1: PrimerPhoto;
  /** Two cross-sections of a sloping seabed: clear and murky water. */
  needs: { caption: string; aria: string; clear: string; murky: string; secchi: string; limit: string };
  /** Bottom salinity down to 10 m, by sub-basin (in the order of intro-figure.component.ts). */
  north: { caption: string; aria: string; band: string; basins: string[] };
  /** How deep meadows reach on Denmark's open coasts, then and now. */
  loss: { caption: string; aria: string; then: string; now: string };
  /** Meadows in inner Puck Bay, km². */
  recovery: { caption: string; aria: string; years: string[]; most: string };
}

/** One card of the introduction. */
/** An expandable block of a card: a title, an optional lead, items with an optional link, and an optional closing note. */
export interface PrimerMore {
  title: string;
  intro?: string;
  items: { title: string; text: string; url?: string }[];
  note?: string;
}

export interface PrimerSlide {
  id: 'cover' | 'what' | 'europe' | 'chara' | 'needs' | 'north' | 'why' | 'loss' | 'pressures' | 'recovery' | 'restore' | 'choice' | 'curio1' | 'curio2' | 'curio3' | 'curio4' | 'map';
  kicker: string;
  title: string;
  text: string[];
  /** A point's title links to `url` when given (e.g. the organisation that does the work). */
  points?: { title: string; text: string; url?: string }[];
  /** Extra information the reader can open (e.g. where to snorkel over a meadow), each block with linked items. */
  more?: PrimerMore[];
  /** A figure in large type, with what it counts. */
  fact?: { value: string; label: string };
  /** Short citations; the full references are listed on the last card. */
  source?: string;
}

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
  views: { history: string; conditions: string; sites: string; numbers: string };
  /** The Baltic in 200 squares rated for seagrass conditions. */
  squares: {
    aria: string;
    legendTitle: string;
    legendTitleSub: string;
    zero: string;
    noShallow: string;
    legendTip: string;
    legendTipSub: string;
    hint: string;
    headline: string;
    ofShallow: string;
    noShallowHere: string;
    where: string;
    bars: { depth: string; light: string; salinity: string; substrate: string; all: string };
    tips: { depth: string; light: string; salinity: string; substrate: string; all: string };
    axis: string;
    sharesNote: string;
    chartAria: string;
    clear: string;
    tip: string;
    read: string;
    /** The switch between the kinds of area. */
    by: { aria: string; squares: string; subbasins: string };
  };
  siteAria: string;
  siteLayerAria: string;
  siteLayers: { cls: string; rgb: string; chg: string; periods: string; years: string; mosaic: string; mquality: string; mdate: string };
  /** The quality-screened annual mosaic in the yearly analyses. */
  mosaic: {
    none: string;
    scenes: string;
    shallow: string;
    dates: string;
    extended: string;
    reliable: string;
    limited: string;
    noObs: string;
    noObsTip: string;
    datesFrom: string;
    datesTo: string;
    about: string;
  };
  /** The two conditions layers over the yearly analyses. */
  siteConditionsAria: string;
  /** Notes pinned on the map: a (?) whose text shows on hover, focus or tap. */
  mapNotes: {
    kaliningradLabel: string;
    kaliningrad: string;
  };
  legend: {
    sav: string;
    bare: string;
    nodata: string;
    gain: string;
    loss: string;
    stable: string;
    periodsGain: string;
    periodsLoss: string;
    periodsStable: string;
    /** Vegetation occurrence: under the ramp; {n} = the site's reliable years. */
    yearsCaption: string;
    /** Under the bars of vegetation occurrence: they can be clicked, several at once; and the way back to all. */
    yearsPick: string;
    yearsAll: string;
    /** On a swatch: {k} of {n} years, {ha} hectares. */
    yearsTip: string;
    yearsTipNone: string;
    zostera: string;
    rooted: string;
    hard: string;
    holasZostera: string;
    holasCharophytes: string;
    frames: string;
    s2Visible: string;
    /** The one class of the seabed-visible layer (signal in at least a quarter of the clear images). */
    s2Seen: string;
    clarity: string;
    clarityZostera: string;
    clarityRooted: string;
    clarityHard: string;
    holasDoubtful: string;
    noltei: string;
    /** The map label at the Skagerrak line where the Baltic ends (HELCOM). */
    helcomLimit: string;
  };
  layerHints: {
    seagrass: string;
    rooted: string;
    hard: string;
    s2Visible: string;
    holasZostera: string;
    holasCharophytes: string;
    frames: string;
    clarity: string;
    noltei: string;
    then: string;
    now: string;
    doubtful: string;
    years: string;
  };
  readout: {
    vegetation: string;
    /** What the satellite estimate of vegetated area is and is not. */
    estimateTip: string;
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
    yearsEver: string;
    yearsHalf: string;
    /** Under the years span: {n} reliable years. */
    yearsReliable: string;
  };
  quality: { good: string; turbid: string; atypical: string; clouds: string; off_window: string };
  lowContrast: string;
  /** Short flag for a low-contrast site; the full text (lowContrast) is in its info tip. */
  siteFlag: string;
  buttons: {
    /** Shares the link of the current view (system share sheet on phones, else copied). */
    share: string;
    shareCopied: string;
    shareFailed: string;
    chart: string;
    data: string;
    method: string;
    subbasins: string;
    sources: string;
    play: string;
    pause: string;
    numbers: string;
    keyNumbers: string;
  };
  compare: {
    left: string;
    right: string;
    /** The same, short enough for a phone (the info tip names the source). */
    leftShort: string;
    rightShort: string;
    handle: string;
  };
  dock: {
    chart: string;
    budget: string;
    kpiPhotic: string;
    kpiZostera: string;
    kpiRooted: string;
    kpiVisible: string;
    kpiClarity: string;
    summary: string;
    validation: string;
    perYear: string;
  };
  keyNumbers: {
    title: string;
    more: string;
    subbasins: string;
    validation: string;
    thenSquares: string;
    nowSquares: string;
    still: string;
    records: string;
    oldest: string;
    ofThen: string;
    caveat: string;
    /** Note under the site figures; {r} is the burial-rate source (numbers.region). */
    budgetNote: string;
    tips: {
      thenSquares: string;
      nowSquares: string;
      still: string;
      records: string;
      oldest: string;
      photic: string;
      zostera: string;
      rooted: string;
      visible: string;
      clarity: string;
      meanHa: string;
      budget: string;
      verdict: string;
    };
  };
  numbers: {
    title: string;
    intro: string;
    toc: { sites: string; budget: string; validation: string; clarity: string };
    sitesTitle: string;
    sitesIntro: string;
    meanHa: string;
    trend: string;
    noTrend: string;
    zone: string;
    showOnMap: string;
    budgetTitle: string;
    budgetIntro: string;
    basisDetected: string;
    basisPotential: string;
    co2: string;
    n: string;
    p: string;
    unitCo2: string;
    unitN: string;
    unitP: string;
    perHa: string;
    region: { west: string; east: string };
    caveat: string;
    noPotential: string;
    validationTitle: string;
    validationIntro: string;
    cols: { site: string; verdict: string; holas: string; gbif: string; dark: string; depth: string; hard: string; spread: string };
    hints: { holas: string; gbif: string; dark: string; depth: string; hard: string; spread: string };
    verdict: { good: string; partial: string; weak: string; unverified: string };
    lessons: string;
    balticTitle: string;
    balticIntro: string;
    balticRows: { zostera: string; rooted: string; hard: string; deep: string; visible: string };
    balticRecords: string;
    balticArea: string;
    clarityTitle: string;
    clarityIntro: string;
    clarityNow: string;
    clarityTarget: string;
    clarityTotal: string;
    clarityZostera: string;
    clarityCapture: string;
    clarityNoZostera: string;
    clarityFactor: string;
    clarityNote: string;
    coefTitle: string;
    coefText: string;
    gbifCredit: string;
  };
  chart: {
    title: string;
    yAxis: string;
    band: string;
    weak: string;
    caption: string;
    noData: string;
    trend: string;
  };
  /** The line of vegetated seabed over the yearly timeline. */
  yearLine: {
    aria: string;
    tip: string;
    weak: string;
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
    fresh: string;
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
    conditionsTitle: string;
    conditionsSteps: string[];
    conditionsLimits: string;
    historyTitle: string;
    historySteps: string[];
    historyLimits: string;
    terms: { term: string; def: string }[];
  };
  sources: { title: string; items: SourceItem[] };
  intro: { baltic: string; sites: string };
  /** The entry screen every visit starts with: the look (as in kmd-labs/watershed), then the primer. */
  entry: {
    lookNames: { classic: string; midnight: string };
    lookKinds: { classic: string; midnight: string };
    lookNotes: { classic: string; midnight: string };
    lookPick: string;
    lookCurrent: string;
    lookChange: string;
    /** The second choice, after the look: the introduction as cards or as a scrolling story. */
    formatTitle: string;
    /** Over the title: this only chooses the form, not the content. */
    formatKicker: string;
    formatLead: string;
    /** On the form offered first. */
    formatRecommended: string;
    formats: { cards: { kind: string; name: string; note: string }; scroll: { kind: string; name: string; note: string } };
    formatPick: string;
    /** Beside the form chosen last time. */
    formatCurrent: string;
    formatChange: string;
    close: string;
  };
  /** A short introduction to seagrass meadows, after the choice of look (and from the view switcher). */
  primer: {
    /** The story's entry in the view switcher. */
    view: string;
    /** The cards in order; their ids pick the map scene (entry.component.ts). */
    slides: PrimerSlide[];
    /** The last card: one line per view of the app. */
    viewNotes: { observatory: string; history: string; methods: string; conditions: string; sites: string; numbers: string; data: string };
    /** What the map beside the card shows, as a small legend. */
    legend: { now: string; then: string; chara: string; cond: string; fresh: string; sal: string; good: string; notGood: string; pin: string };
    /** The figures drawn in the map's place on two cards (in the map's squares and colours). */
    viz: { floor: string; carbon: string; shareNote: string; past: string; today: string; areaNote: string };
    /** The drawing of the pipefish beside its card. */
    fish: { snout: string; rings: string; fin: string; pouch: string; caption: string };
    /** The map of seagrass records along Europe's coasts: its legend line and its note on the data. */
    europe: { legend: string; note: string };
    /** Names written on the entry map. */
    /** Names on the intro's map; `gulf` marks the too fresh eastern Gulf of Finland and `east` its easternmost meadow. */
    mapLabels: { puck: string; north: string; gulf: string; seen: string; east: string; laeso: string; kaliningrad: string };
    /** The note beside the map on the card about the north: what the salinity ground shows, and the 6 PSU the seagrass needs. */
    salNote: { scale: string; text: string; marker: string };
    /** The choice after the main story: read on (curiosities) or the quick guide to the map. */
    choice: { more: string; moreNote: string; guide: string; guideNote: string };
    /** Its entry in the view switcher, beside `view`. */
    guideView: string;
    start: string;
    next: string;
    prev: string;
    /** The story's arrows: the group's name and each arrow's. */
    stepNav: string;
    prevPart: string;
    nextPart: string;
    skip: string;
    cta: string;
    /** {i} of {n} */
    progress: string;
    /** {i}: the card number, {title}: its title */
    goTo: string;
    onMap: string;
    /** Under the first part of the scrolling story. */
    scrollHint: string;
    /** Under the cover's buttons: how long the story is ({n} parts, about {min} minutes; both counted from the texts). */
    meta: string;
    /** The list of the story's parts on the cover. */
    outline: string;
    /** What the story rests on; {n} is the number of cited sources (the list on the last card). */
    basedOn: string;
    /** The link from the cover to that list. */
    basedOnLink: string;
    figures: PrimerFigures;
    sourceLabel: string;
    carousel: string;
    slide: string;
    further: string;
    furtherLink: string;
    /** The full references of the cards (author year, title, journal), each with its DOI or page. */
    refs: { text: string; url: string }[];
  };
  /** The Baltic Seagrass Observatory: landing panel, multi-source explorer, area profiles, open data. */
  obs: ObsDict;
  /** The "Data & methods" page. */
  methods: MethodsDict;
}
