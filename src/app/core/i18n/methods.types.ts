import { DatasetId } from '../registry/datasets';

/**
 * The "Data & methods" page: the scientific status of the site, the three kinds of information it shows, the
 * provenance of every layer, its limitations, what is measured here against what the literature documents, the
 * evidence standard for restoration, and the references. Words only; the dataset facts come from the registry.
 */

/** Observed evidence, interpretation (inferred from evidence), or modelled / potential distribution. */
export type EvidenceKind = 'observed' | 'interpretation' | 'modelled';

/** A reference as far as it could be checked; a field that could not be checked is left out, not guessed. */
export interface MethodsRef {
  /** Authors or organisation. */
  who: string;
  year: string;
  title: string;
  /** Journal, publisher or data provider, with volume and pages where known. */
  venue: string;
  /** DOI (without https://doi.org/) or a stable URL. */
  doi?: string;
  url?: string;
  /** Date accessed (web pages and datasets). */
  accessed?: string;
  /** The claim or dataset on this site that the source supports. */
  supports: string;
}

export interface MethodsDict {
  /** The view's name in the menu. */
  view: string;
  kicker: string;
  title: string;
  intro: string;
  toc: { status: string; kinds: string; layers: string; limits: string; benefits: string; restoration: string; refs: string };
  status: { title: string; text: string[] };
  kinds: {
    title: string;
    intro: string;
    names: Record<EvidenceKind, string>;
    defs: Record<EvidenceKind, string>;
    examples: Record<EvidenceKind, string>;
    rules: string[];
  };
  layers: {
    title: string;
    intro: string;
    cols: { layer: string; kind: string; producer: string; period: string; coverage: string; resolution: string; processing: string; limits: string; retrieved: string };
    notDocumented: string;
    /** Why a dataset sits in its kind, where that is not obvious (e.g. HOLAS 3 with the Estonian model). */
    kindNotes: Partial<Record<DatasetId, string>>;
    /** Map layers that are not datasets of the registry (basemap, borders, the yearly analyses' own layers). */
    extra: { name: string; kind: EvidenceKind; producer: string; period: string; coverage: string; resolution: string; processing: string; limits: string }[];
    more: string;
  };
  limits: { title: string; intro: string; items: { title: string; text: string }[]; inventory: string };
  benefits: {
    title: string;
    intro: string;
    cols: { fn: string; literature: string; here: string; sources: string };
    rows: { fn: string; literature: string; here: string; sources: string }[];
    rules: string[];
  };
  restoration: {
    title: string;
    intro: string;
    stagesTitle: string;
    stages: { name: string; def: string }[];
    tableIntro: string;
    cols: { project: string; reported: string; stage: string; details: string };
    rows: { project: string; reported: string; stage: string; details: string }[];
    note: string;
  };
  refs: {
    title: string;
    intro: string;
    literature: string;
    data: string;
    accessed: string;
    supports: string;
    items: MethodsRef[];
    /** The datasets of the registry are cited from it; this is the "supports" line put before each one's use. */
    dataSupports: string;
  };
  /** The short link to this page from the other views. */
  link: string;
}
