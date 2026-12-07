export type SiteId =
  | 'puck'
  | 'fehmarn'
  | 'vainameri'
  | 'horsens'
  | 'falsterbo'
  | 'hanko'
  | 'laeso'
  | 'oresund'
  | 'karlskrona'
  | 'gryt';
export type Quality = 'good' | 'turbid' | 'atypical' | 'clouds' | 'off_window';
export type Lonlat = [number, number];

export interface DepthBin {
  bin: [number, number];
  zone_ha: number;
  sav_pct: number;
}

export interface SiteYear {
  date: string;
  scene_id: string;
  reason: string;
  quality: Quality;
  contrast: number;
  clear_shallow: number;
  coverage: number;
  /** median normalised seabed brightness of the scene (Rn) */
  brightness: number;
  valid_ha: number;
  sav_ha: number;
  sav_lo: number;
  sav_hi: number;
  sav_pct: number;
  depth_profile: DepthBin[];
  sav_depth_p95: number | null;
}

export interface SiteChange {
  gain: number;
  loss: number;
  stable: number;
  net: number;
  compared_ha: number;
}

export interface SiteData {
  id: SiteId;
  name: { pl: string; en: string };
  note: { pl: string; en: string };
  country: string;
  tile: string;
  epsg: number;
  /** TL, TR, BR, BL */
  corners: [Lonlat, Lonlat, Lonlat, Lonlat];
  bbox: [number, number, number, number];
  size_km: number;
  zone_ha: number;
  threshold: { main: number; lo: number; hi: number; p90_min: number };
  contrast_min: number;
  contrast_median: number;
  /** low_contrast: median seabed contrast < 3, numbers are indicative only */
  reliability: 'ok' | 'low_contrast';
  good_years: number[];
  refs: { deep_depth_m: number; deep_px: number; bright_px: number; bright_depth_median_m: number };
  years: Record<string, SiteYear | null>;
  changes: Record<string, SiteChange>;
  periods: { early: number[]; late: number[]; stable: number; gain: number; loss: number };
  trend: {
    /** years used for the trend and the periods (no turbid or atypical scenes) */
    years: number[];
    spearman_rho: number;
    p: number;
    theil_sen_pp_per_year: number;
    early_mean_ha: number;
    late_mean_ha: number;
    clarity_rho: number;
  };
  robust: { rho: { blue: number; red: number }; blue: Record<string, number>; red: Record<string, number> };
  /** How many reliable years each pixel was vegetated (tools/pipeline/site_years.py). */
  /** Quality-screened annual mosaic (tools/pipeline/s2_mosaic.mjs): per year, the screening of every scene, the
   * shares of the shallow zone with a reliable, limited or no reliable observation, and the images. */
  mosaic?: {
    method: string;
    resolution_m: number;
    primary: [string, string];
    extended: [string, string];
    years: Record<
      string,
      {
        scenes: { id: string; date: string; window: 'primary' | 'extended'; cls: 'good' | 'limited' | 'unsuitable'; why: string[]; used: boolean }[];
        counts: { good: number; limited: number; unsuitable: number; primary: number };
        extended_used: boolean;
        shallow: { reliable: number; limited: number; none: number };
        dates: { p10: string; median: string; p90: string } | null;
        assets: { rgb: string; quality: string; dates: string };
      }
    >;
  };
  years_seen?: {
    /** the site's reliable years (as trend.years), and their count */
    n: number;
    years: number[];
    /** the ramp, for 1..n years; bare is the colour of 0 years */
    colors: string[];
    bare: string;
    /** hectares vegetated in k of the n years, k = 0..n */
    ha: number[];
    every_ha: number;
    half_ha: number;
    /** share of the zone seen in all n years (elsewhere the count is a lower bound) */
    full_obs_pct: number;
  };
  assets: {
    rgb: Record<string, string>;
    cls: Record<string, string>;
    chg: Record<string, string>;
    periods: string;
    years?: string;
  };
}

export interface SubbasinStats {
  sid: number;
  code: string;
  name: string;
  water_km2: number;
  photic_km2: number;
  zostera_km2: number;
  rooted_km2: number;
  photic_hard_km2: number;
  zostera_by_hub: Record<string, number>;
  holas_zostera_cells: number;
  holas_zostera_in_potential: number;
  holas_charophyte_cells: number;
  holas_charophyte_in_potential: number;
  /** seabed signal in Sentinel-2 (s2_baltic.py); absent until that step has run */
  s2_visible_km2?: number;
  s2_visible_in_photic_km2?: number;
  s2_observed_km2?: number;
}

export interface BalticStats {
  cell_km2: number;
  photic_k: number;
  zostera: { salinity_min: number; depth_min: number; depth_max: number };
  colors: Record<string, [number, number, number, number]>;
  subbasins: SubbasinStats[];
  validation: Record<'zostera' | 'charophytes', { observed_cells: number; observed_in_potential: number }>;
  s2?: { years: number[]; visible_km2: number; photic_km2: number; photic_with_signal_km2: number };
  /** water clarity scenario (clarity_scenario.py): HELCOM summer Secchi thresholds per sub-basin */
  clarity?: { source: string; tiles: string; subbasins: ClarityRow[] };
  /** Zostera then and now (then_now.py): squares of the HELCOM 5 km grid with records before 2000 and in HOLAS 3 */
  then_now?: ThenNow;
}

export interface ThenNow {
  records: number;
  records_in_area: number;
  year_min: number;
  year_max: number;
  then_cells: number;
  now_cells: number;
  then_still_now: number;
  then_still_pct: number | null;
  grid_km: number;
}

export interface ClarityRow {
  sid: number;
  /** Secchi multiplier = HELCOM threshold / 2016–2021 average (1 where the threshold is already met) */
  factor: number;
  threshold_m: number;
  status_m: number | null;
  photic_km2: number;
  zostera_km2: number;
  rooted_km2: number;
  hard_km2: number;
}

export type Verdict = 'good' | 'partial' | 'weak' | 'unverified';

export interface CellCompare {
  cells_with: number;
  cells_without: number;
  mean_with: number | null;
  mean_without: number | null;
  auc: number | null;
}

export interface SiteValidation {
  years: number[];
  subbasin: string | null;
  region: 'west' | 'east';
  zone_ha: number;
  detected_ha: number;
  dark_ha: number;
  potential_ha: { zostera: number; rooted: number };
  holas_ha: number;
  holas: CellCompare;
  holas_dark: CellCompare;
  gbif: {
    points: number;
    in_zone: number;
    hits: number;
    hit_rate: number | null;
    chance_rate: number | null;
    lift: number | null;
    in_shallow: number;
    dark_hits: number;
    dark_rate: number | null;
    dark_chance: number | null;
    in_deep: number;
    other: number;
  };
  depth: { p95: number | null; over_8m_pct: number | null; photic_m: number | null; over_photic_pct: number | null };
  substrate: Record<'sand' | 'soft' | 'coarse' | 'hard', number | null>;
  consistency: { min_pct: number; max_pct: number; cv: number | null };
  verdict: Verdict;
}

export interface Validation {
  gbif_filter: { year_min: number; unc_max_m: number; licences: string[] };
  sites: Record<SiteId, SiteValidation>;
  baltic: {
    gbif: Record<'points' | 'zostera' | 'rooted' | 'hard' | 'deep' | 'land' | 'visible' | 'photic' | 'visible_of_photic', number>;
    area_pct: Record<'zostera' | 'rooted' | 'hard', number>;
    gbif_pct: Record<'zostera' | 'rooted' | 'hard' | 'deep' | 'photic' | 'visible_of_photic', number | null>;
    photic_area_pct: number;
    visible_in_photic_area_pct: number;
  };
  gbif_datasets: { key: string; title: string; publisher: string; licence: string; doi: string | null; n: number }[];
}
