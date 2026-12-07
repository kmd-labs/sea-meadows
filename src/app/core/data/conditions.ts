import { Injectable, signal } from '@angular/core';
import { assetUrl } from './data.service';

/**
 * One square of the conditions grid (tools/pipeline/conditions_grid.mjs): the Baltic in about 100 squares, each rated
 * for the conditions seagrass (Zostera marina) needs in the rules of the potential map (HELCOM HUB AA.J1B7).
 */
export interface ConditionsSquare {
  /** The square's lower-left corner in ETRS89-LAEA, in km, e.g. 4845E3535N. */
  id: string;
  /** The HELCOM sub-basin holding most of the square's water. */
  subbasin: string;
  lon: number;
  lat: number;
  water_km2: number;
  /** Seabed at 1–8 m. */
  shallow_km2: number;
  /** Seabed at 1–8 m with all four conditions. */
  all_km2: number;
  /** Share of the square's sea at 1–8 m. */
  depth_pct: number;
  /** Shares of the seabed at 1–8 m (null where the square has none): with light, salinity above 6 PSU, soft, all four. */
  light_pct: number | null;
  salinity_pct: number | null;
  substrate_pct: number | null;
  all_pct: number | null;
}

export const CONDITIONS_URL = 'assets/data/conditions/grid.geojson';

/** The class limits of the seabed with all four conditions, in km² per square: under 25, 25–100, 100–300, 300–600, 600 and more. */
export const SQUARE_BREAKS = [25, 100, 300, 600] as const;

/**
 * One green for the classes: light to dark on the light map, dim to bright on the dark one (each checked as an ordered
 * ramp against its sea: one hue, steps apart, the first step still clear of the sea).
 */
export const SQUARE_RAMP = {
  light: ['#66b96b', '#46a058', '#2c8545', '#176a34', '#064c22'],
  dark: ['#2b7a48', '#36985a', '#4cb76e', '#74d38c', '#b4f0bb']
} as const;

/** Seabed at 1–8 m, but none of it with all four conditions. */
export const SQUARE_NONE = { light: '#a3abb5', dark: '#5b6573' } as const;

/** The class of a square's seabed with all four conditions: 0–4 (above 0 km²). */
export const squareClass = (km2: number) => SQUARE_BREAKS.filter(b => km2 >= b).length;

/** The grid, fetched once when the view first needs it. */
@Injectable({ providedIn: 'root' })
export class ConditionsService {
  readonly squares = signal<Map<string, ConditionsSquare> | null>(null);
  readonly squareKm = signal(80);
  private loading: Promise<void> | null = null;

  load(): Promise<void> {
    return (this.loading ??= fetch(assetUrl(CONDITIONS_URL))
      .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((fc: { square_km: number; features: { properties: ConditionsSquare }[] }) => {
        this.squareKm.set(fc.square_km);
        this.squares.set(new Map(fc.features.map(f => [f.properties.id, f.properties])));
      })
      .catch(() => {
        this.loading = null;
      }));
  }
}
