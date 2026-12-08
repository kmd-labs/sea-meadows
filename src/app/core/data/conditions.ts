import { Injectable, signal } from '@angular/core';
import { assetUrl } from './data.service';

/**
 * The conditions view's areas (tools/pipeline/conditions_grid.mjs): the Baltic in 200 squares of 55 km, or in the 17
 * HELCOM sub-basins, each rated for the conditions seagrass (Zostera marina) needs in the rules of the potential map
 * (HELCOM HUB AA.J1B7). Both are counted the same way, from the same 250 m cells.
 */
export type AreaKind = 'squares' | 'subbasins';

export interface ConditionsSquare {
  /** A square's lower-left corner in ETRS89-LAEA, in km (e.g. 4845E3535N); a sub-basin's "sb-" and HELCOM number. */
  id: string;
  /** The HELCOM sub-basin: the square's (holding most of its water), or the area itself. */
  subbasin: string;
  /** A square's centre (sub-basins have none). */
  lon?: number;
  lat?: number;
  water_km2: number;
  /** Seabed at 1–8 m. */
  shallow_km2: number;
  /** Seabed at 1–8 m with all four conditions. */
  all_km2: number;
  /** Share of the area's sea at 1–8 m. */
  depth_pct: number;
  /** Shares of the seabed at 1–8 m (null where the area has none): with light, salinity above 6 PSU, soft, all four. */
  light_pct: number | null;
  salinity_pct: number | null;
  substrate_pct: number | null;
  all_pct: number | null;
}

export const CONDITIONS_URLS: Record<AreaKind, string> = {
  squares: 'assets/data/conditions/grid.geojson',
  subbasins: 'assets/data/conditions/subbasins.geojson'
};

/**
 * The class limits of the seabed with all four conditions, in km² per area: for a 55 km square (about 3,000 km²)
 * under 10, 10–50, 50–150, 150–300, 300 and more; for a sub-basin (thousands of km²) under 250, 250–500, 500–1,000,
 * 1,000–2,000, 2,000 and more. Each spreads its areas with such seabed about evenly over the classes.
 */
export const AREA_BREAKS: Record<AreaKind, readonly number[]> = {
  squares: [10, 50, 150, 300],
  subbasins: [250, 500, 1000, 2000]
};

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

/** Both sets of areas, each fetched once when the view first needs it. */
@Injectable({ providedIn: 'root' })
export class ConditionsService {
  readonly sets = signal<Record<AreaKind, Map<string, ConditionsSquare> | null>>({ squares: null, subbasins: null });
  readonly squareKm = signal(55);
  private readonly loading: Partial<Record<AreaKind, Promise<void>>> = {};

  load(kind: AreaKind): Promise<void> {
    return (this.loading[kind] ??= fetch(assetUrl(CONDITIONS_URLS[kind]))
      .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((fc: { square_km?: number; features: { properties: ConditionsSquare }[] }) => {
        if (fc.square_km) this.squareKm.set(fc.square_km);
        const map = new Map(fc.features.map(f => [f.properties.id, f.properties]));
        this.sets.update(s => ({ ...s, [kind]: map }));
      })
      .catch(() => {
        delete this.loading[kind];
      }));
  }
}
