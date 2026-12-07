import { Injectable, computed, signal } from '@angular/core';
import { BalticStats, SiteData, SiteId, Validation } from './data.types';

/** West to east along the salinity gradient: Belt Sea and the Sound, then the Baltic Proper and the gulfs. */
/** West to east, so the dropdown, the cards and the tables read along the coast. */
/** Every analysed site, west to east (their data stay in assets/data/sites/). */
export const ALL_SITE_IDS: SiteId[] = ['horsens', 'laeso', 'fehmarn', 'oresund', 'falsterbo', 'karlskrona', 'gryt', 'puck', 'vainameri', 'hanko'];
/**
 * The sites shown: those with all their data, including the quality-screened annual mosaic (tools/pipeline/s2_mosaic.mjs).
 * The others are hidden until their mosaics are made (decision of 2026-12-07); add a site here when it has one.
 */
export const SITE_IDS: SiteId[] = ['fehmarn', 'puck'];
export const YEARS = [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];

/** Resolves an asset path against `<base href>` so it stays correct under `/sea-meadows/` on GitHub Pages. */
export function assetUrl(path: string): string {
  return new URL(path, document.baseURI).href;
}

/** Loads the static data produced by `tools/pipeline` (site.json per site, Baltic statistics). */
@Injectable({ providedIn: 'root' })
export class DataService {
  readonly sites = signal<Partial<Record<SiteId, SiteData>>>({});
  readonly baltic = signal<BalticStats | null>(null);
  readonly validation = signal<Validation | null>(null);
  readonly ready = computed(() => SITE_IDS.every(id => this.sites()[id]) && this.baltic() !== null && this.validation() !== null);
  readonly error = signal<string | null>(null);
  /** Zostera noltei records (GBIF) as [lon, lat]; optional, the map draws the same file. */
  readonly noltei = signal<[number, number][]>([]);

  async load(): Promise<void> {
    try {
      const [sites, baltic, validation] = await Promise.all([
        Promise.all(SITE_IDS.map(id => this.json<SiteData>(`assets/data/sites/${id}/site.json`))),
        this.json<BalticStats>('assets/data/baltic/stats.json'),
        this.json<Validation>('assets/data/validation.json')
      ]);
      const map: Partial<Record<SiteId, SiteData>> = {};
      sites.forEach(s => (map[s.id] = s));
      this.sites.set(map);
      this.baltic.set(baltic);
      this.validation.set(validation);
      this.json<{ features: { geometry: { coordinates: [number, number] } }[] }>('assets/data/baltic/zostera_noltei.geojson')
        .then(fc => this.noltei.set(fc.features.map(f => f.geometry.coordinates)))
        .catch(() => undefined);
    } catch (e) {
      this.error.set(String(e));
    }
  }

  siteAsset(id: SiteId, file: string): string {
    return assetUrl(`assets/data/sites/${id}/${file}`);
  }

  private async json<T>(path: string): Promise<T> {
    const r = await fetch(assetUrl(path), { cache: 'no-cache' });
    if (!r.ok) throw new Error(`${path}: ${r.status}`);
    return (await r.json()) as T;
  }
}
