import { SiteData, SiteValidation } from '../data/data.types';
import { BudgetRegion, PerHa, budget } from './budget';

export interface SiteMetrics {
  /** Mean vegetated area over the reliable years (ha). */
  meanHa: number;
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
  const meanHa = rows.length ? rows.reduce((a, r) => a + r!.sav_ha, 0) / rows.length : 0;
  const potentialHa = v.potential_ha.zostera;
  return {
    meanHa,
    region: v.region,
    detected: budget(v.region, meanHa),
    potential: potentialHa > 0 ? budget(v.region, potentialHa) : null,
    potentialHa,
    validation: v
  };
}
