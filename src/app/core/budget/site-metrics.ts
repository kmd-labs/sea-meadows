import { SiteData, SiteValidation } from '../data/data.types';
import { BudgetRegion, PerHa, budget } from './budget';

export interface SiteMetrics {
  /** Mean vegetated area over the reliable years (ha): a satellite estimate at threshold 0.6. */
  meanHa: number;
  /** The same mean at thresholds 0.5 (lo) and 0.7 (hi): the range the method’s threshold allows. */
  meanLo: number;
  meanHi: number;
  region: BudgetRegion;
  /** What the vegetation found by Sentinel-2 buries a year. */
  detected: PerHa;
  /** What all seabed with conditions for Zostera in the frame would bury; null when there is none. */
  potential: PerHa | null;
  potentialHa: number;
  validation: SiteValidation;
}

export function siteMetrics(s: SiteData, v: SiteValidation): SiteMetrics {
  const rows = s.trend.years.map(y => s.years[String(y)]).filter(r => !!r);
  const mean = (f: (r: NonNullable<(typeof rows)[number]>) => number) => (rows.length ? rows.reduce((a, r) => a + f(r!), 0) / rows.length : 0);
  const meanHa = mean(r => r.sav_ha);
  const potentialHa = v.potential_ha.zostera;
  return {
    meanHa,
    meanLo: mean(r => r.sav_lo),
    meanHi: mean(r => r.sav_hi),
    region: v.region,
    detected: budget(v.region, meanHa),
    potential: potentialHa > 0 ? budget(v.region, potentialHa) : null,
    potentialHa,
    validation: v
  };
}
