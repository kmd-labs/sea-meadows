export type SiteId = 'puck' | 'fehmarn' | 'vainameri';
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
  assets: {
    rgb: Record<string, string>;
    cls: Record<string, string>;
    chg: Record<string, string>;
    periods: string;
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
}
