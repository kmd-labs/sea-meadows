/**
 * What a meadow can lock away per year: organic carbon (as CO2), nitrogen and phosphorus buried in its sediment.
 *
 * Carbon: Röhr et al. (2016), Biogeosciences 13, 6139–6153, Table 2. Organic carbon sequestration of Baltic eelgrass
 * meadows from the measured sediment stock (top 25 cm) and a sediment accumulation rate of 2.02 mm/yr (central);
 * the low and high values scale with the paper's regional totals at 0.32 and 4.20 mm/yr.
 *   - "west" (Danish meadows; HELCOM SEA-001…005: Kattegat to the Bay of Mecklenburg): 0.352 t C/ha/yr (0.056–0.539)
 *   - "east" (Finnish meadows; Arkona Basin and further east): 0.052 t C/ha/yr (0.0065–0.107)
 * Nitrogen and phosphorus: the same burial scaled by the N:C and P:C ratios of the sediment stocks of Danish eelgrass
 * meadows, Kindeberg et al. (2018), Front. Mar. Sci. 5:474: 109 g N and 17 g P per 1013 g C (top 10 cm, means).
 * CO2 = C × 44/12.
 *
 * Burial is storage in the seabed, not a cut in the load reaching the sea: part of these nutrients would settle
 * elsewhere anyway. The figures are an order of magnitude, not an inventory.
 */
export type BudgetRegion = 'west' | 'east';
export type Triple = [lo: number, mid: number, hi: number];

const C_T_HA_YR: Record<BudgetRegion, Triple> = {
  west: [0.056, 0.352, 0.539],
  east: [0.0065, 0.052, 0.107]
};
export const N_PER_C = 109 / 1013;
export const P_PER_C = 17 / 1013;
export const CO2_PER_C = 44 / 12;

/** Per hectare and year: CO2 in t, N and P in kg. */
export interface PerHa {
  co2: Triple;
  n: Triple;
  p: Triple;
}

const scale = (t: Triple, k: number): Triple => [t[0] * k, t[1] * k, t[2] * k];

export function perHa(region: BudgetRegion): PerHa {
  const c = C_T_HA_YR[region];
  return { co2: scale(c, CO2_PER_C), n: scale(c, N_PER_C * 1000), p: scale(c, P_PER_C * 1000) };
}

/** Totals for an area in hectares: CO2 in t/yr, N and P in kg/yr. */
export function budget(region: BudgetRegion, ha: number): PerHa {
  const r = perHa(region);
  return { co2: scale(r.co2, ha), n: scale(r.n, ha), p: scale(r.p, ha) };
}
