import { Injectable, NgZone, computed, effect, inject, signal, untracked } from '@angular/core';
import { Map as MlMap } from 'maplibre-gl';
import { ThemeService } from '@kmd/design-system';
import { AppState } from '../state/app.state';
import { assetUrl } from '../data/data.service';
import { CompareOverlay, Renderer } from '../map/compare-overlay';
import { DATASET, DatasetId, EMODNET_WFS, PRESETS, PresetId, comparability } from '../registry/datasets';
import {
  Cluster,
  Feature,
  FeatureCollection,
  LoadState,
  PointsRenderer,
  SquareStyle,
  SquaresRenderer,
  WmsRenderer,
  boundsOf,
  centerOf,
  inGeometry
} from './renderers';

/** Colours of the datasets the app draws itself; EMODnet layers come styled by EMODnet. */
export const DATASET_COLORS: Partial<Record<DatasetId, string>> = {
  'gbif-hist': '#3b7de0',
  'gbif-hist-grid': '#3b7de0',
  // today's meadows: the green of the Observatory and the introduction's map, in every view
  holas3: '#009676',
  holas2: '#7b61c9',
  novana: '#287f3c'
};

/** Today's meadows in the Observatory: green, as on the introduction's map (its paper ink, and a lighter green on dark). */
export const meadowColor = (dark: boolean) => (dark ? '#2fcf9f' : '#009676');

const SQUARE_STYLES: Record<'hist' | 'holas3' | 'holas2', SquareStyle> = {
  hist: { color: '#3b7de0', fill: 0.5, line: 1, faintFill: 0.5, faintLine: 1 },
  holas3: { color: '#009676', fill: 0.6, line: 1, faintFill: 0.15, faintLine: 0.45 },
  holas2: { color: '#7b61c9', fill: 0.55, line: 1, faintFill: 0.55, faintLine: 1 }
};

/** idle: nothing to draw; pending: the dataset is documented but has no data loaded (never simulated). */
export type SideState = 'idle' | 'pending' | LoadState;

export interface ExplorerStats {
  holas2?: { squares: number; in_holas3: number; holas3_squares: number; holas3_only: number; holas2_only: number; retrieved: string };
  gbif_hist?: { records: number; api_records: number; datasets: number; year_min: number; year_max: number; by_decade: Record<string, number>; retrieved: string };
  novana?: { records: number; transects: number; retrieved: string };
}

/** What a click hit on one side of the divider. */
export type Hit =
  | { kind: 'square'; id: DatasetId; feature: Feature }
  | { kind: 'cluster'; id: DatasetId; cluster: Cluster }
  | { kind: 'remote'; id: DatasetId };

/** One dataset's answer for a point. */
export type ProfileEntry =
  | { id: DatasetId; kind: 'records'; records: Feature[]; km: number }
  | { id: DatasetId; kind: 'square'; square: Feature | null }
  | { id: DatasetId; kind: 'pending' }
  | { id: DatasetId; kind: 'eov'; points: Record<string, any>[]; polygons: Record<string, any>[]; km: number }
  | { id: DatasetId; kind: 'hub'; inMapped: boolean; polygons: Record<string, any>[] }
  | { id: DatasetId; kind: 'eusm'; cls: Record<string, any> | null }
  | { id: DatasetId; kind: 'conf'; value: number | null }
  | { id: DatasetId; kind: 'error' };

/** Order of the area profile: occurrence records, assessments, field data, habitat maps, models. */
export const PROFILE_IDS: DatasetId[] = ['gbif-hist', 'gbif-hist-grid', 'holas2', 'holas3', 'novana', 'emodnet-eov', 'emodnet-hub', 'emodnet-eusm', 'emodnet-eusm-conf'];

/** Radius of the record searches around a clicked point (the size of one HELCOM square). */
export const PROFILE_KM = 5;

/** At most this many EMODnet seagrass records are fetched for a place; more are shown as "200+". */
export const EOV_MAX = 200;

/**
 * The multi-source explorer: which dataset each side of the divider shows, presets, loading states, the sub-basin
 * filter, clicks on the map and the area profile. Datasets load when first shown and stay cached.
 */
@Injectable({ providedIn: 'root' })
export class ExplorerService {
  private readonly state = inject(AppState);
  private readonly theme = inject(ThemeService);
  private readonly zone = inject(NgZone);

  readonly left = signal<DatasetId>('gbif-hist-grid');
  readonly right = signal<DatasetId>('holas3');
  /** HELCOM sub-basin (sid) the layers are cut to; null for the whole Baltic. */
  readonly area = signal<number | null>(null);
  readonly sideState = signal<[SideState, SideState]>(['idle', 'idle']);
  /** Features drawn on each side (after the sub-basin filter), for the legend; null for remote layers. */
  readonly counts = signal<[number | null, number | null]>([null, null]);
  readonly stats = signal<ExplorerStats | null>(null);
  readonly subbasins = signal<FeatureCollection | null>(null);

  readonly preset = computed<PresetId>(() => {
    const l = this.left();
    const r = this.right();
    for (const [k, [a, b]] of Object.entries(PRESETS)) if (a === l && b === r) return k as PresetId;
    return 'E';
  });
  readonly comparison = computed(() => comparability(this.left(), this.right()));

  /** Datasets on the two canvases in the current view: the divider in the explorer; in the Observatory HOLAS 3 alone, whole. */
  readonly shown = computed<{ ids: [DatasetId, DatasetId | null]; split: boolean; meadow?: boolean } | null>(() => {
    const v = this.state.view();
    if (v === 'history') return { ids: [this.left(), this.right()], split: true };
    if (v === 'observatory') return { ids: ['holas3', null], split: false, meadow: true };
    return null;
  });

  private map?: MlMap;
  private overlay?: CompareOverlay;
  private fit?: (b: [[number, number], [number, number]] | null) => void;
  private readonly attached = signal(false);
  private readonly cache = new Map<string, Promise<FeatureCollection>>();
  private readonly renderers = new Map<string, Promise<Renderer | null>>();
  private readonly drawn: [Renderer | null, Renderer | null] = [null, null];
  private readonly seq = [0, 0];

  constructor() {
    void this.json<ExplorerStats>('assets/data/explorer/stats.json')
      .then(s => this.stats.set(s))
      .catch(() => this.stats.set({}));
    effect(() => {
      const shown = this.shown();
      const area = this.area();
      const subs = this.subbasins();
      const dark = this.theme.mode() === 'dark';
      this.stats();
      if (!this.attached()) return;
      untracked(() => this.apply(shown, area, subs, dark));
    });
    // the view moves to the chosen sub-basin, and back to the whole map when the filter is cleared
    effect(() => {
      const sid = this.area();
      const subs = this.subbasins();
      if (!this.attached() || !this.shown()) return;
      untracked(() => {
        const f = sid === null ? null : subs?.features.find(x => Number(x.properties['sid']) === sid);
        if (sid !== null && !f) return;
        this.fit?.(f ? boundsOf(f) : null);
      });
    });
  }

  /** Called by the map once it is loaded. */
  attach(map: MlMap, overlay: CompareOverlay, fit: (b: [[number, number], [number, number]] | null) => void) {
    this.map = map;
    this.overlay = overlay;
    this.fit = fit;
    void this.loadSubbasins();
    this.attached.set(true);
  }

  /** The dataset has data in this build (NOVANA once tools/pipeline/novana_ingest.mjs has been run on real data). */
  available(id: DatasetId): boolean {
    const d = DATASET[id];
    if (d.status === 'available') return true;
    return id === 'novana' && !!this.stats()?.novana;
  }

  setSide(side: 0 | 1, id: DatasetId) {
    (side === 0 ? this.left : this.right).set(id);
  }

  setPreset(p: PresetId) {
    if (p === 'E') return;
    const [a, b] = PRESETS[p];
    this.left.set(a);
    this.right.set(b);
  }

  swap() {
    const l = this.left();
    this.left.set(this.right());
    this.right.set(l);
  }

  /** Asks a remote layer for its image again (after an error). */
  retry(side: 0 | 1) {
    const r = this.drawn[side];
    if (r instanceof WmsRenderer) r.retry();
  }

  async loadSubbasins() {
    if (this.subbasins()) return this.subbasins()!;
    const fc = await this.json<FeatureCollection>('assets/data/baltic/subbasins.geojson');
    this.subbasins.set(fc);
    return fc;
  }

  json<T = FeatureCollection>(path: string): Promise<T> {
    let p = this.cache.get(path) as Promise<any> | undefined;
    if (!p) {
      p = fetch(assetUrl(path)).then(r => {
        if (!r.ok) throw new Error(`${path}: ${r.status}`);
        return r.json();
      });
      // a failed load can be tried again
      p.catch(() => this.cache.delete(path));
      this.cache.set(path, p);
    }
    return p as Promise<T>;
  }

  // ── Drawing ────────────────────────────────────────────────────────────────

  private setState(side: 0 | 1, s: SideState, count: number | null = null) {
    this.zone.run(() => {
      this.sideState.update(v => (side === 0 ? [s, v[1]] : [v[0], s]));
      this.counts.update(v => (side === 0 ? [count, v[1]] : [v[0], count]));
    });
  }

  private apply(shown: { ids: [DatasetId, DatasetId | null]; split: boolean; meadow?: boolean } | null, area: number | null, subs: FeatureCollection | null, dark: boolean) {
    const o = this.overlay;
    if (!o) return;
    if (!shown) {
      for (const side of [0, 1] as const) {
        this.seq[side]++;
        this.drawn[side] = null;
        o.setRenderer(side, null);
        this.setState(side, 'idle');
      }
      return;
    }
    const sub = area === null ? null : (subs?.features.find(f => Number(f.properties['sid']) === area) ?? null);
    for (const side of [0, 1] as const) {
      const id = shown.ids[side];
      const token = ++this.seq[side];
      if (!id) {
        this.drawn[side] = null;
        o.setRenderer(side, null);
        this.setState(side, 'idle');
        continue;
      }
      const d = DATASET[id];
      if (!this.available(id) || d.render.kind === 'none') {
        this.drawn[side] = null;
        o.setRenderer(side, null);
        this.setState(side, d.status === 'pending' ? 'pending' : 'idle');
        continue;
      }
      if (d.render.kind === 'wms') {
        // a new image renderer each time: its state belongs to this side
        const r = new WmsRenderer(d.render, s => token === this.seq[side] && this.setState(side, s));
        this.drawn[side] = r;
        o.setRenderer(side, r);
        continue;
      }
      this.setState(side, 'loading');
      const key = `${id}|${sub ? area : '-'}|${dark ? 'd' : 'l'}|${shown.meadow ? 'm' : ''}`;
      let pr = this.renderers.get(key);
      if (!pr) {
        pr = this.build(id, sub, dark, !!shown.meadow);
        pr.catch(() => this.renderers.delete(key));
        this.renderers.set(key, pr);
      }
      pr.then(
        r => {
          if (token !== this.seq[side]) return;
          this.drawn[side] = r;
          o.setRenderer(side, r);
          const n = r instanceof SquaresRenderer || r instanceof PointsRenderer ? r.count : null;
          this.setState(side, 'ready', n);
        },
        () => {
          if (token !== this.seq[side]) return;
          this.drawn[side] = null;
          o.setRenderer(side, null);
          this.setState(side, 'error');
        }
      );
    }
  }

  private async build(id: DatasetId, sub: Feature | null, dark: boolean, meadow = false): Promise<Renderer | null> {
    const d = DATASET[id];
    const render = d.render;
    if (render.kind !== 'squares' && render.kind !== 'points') return null;
    const fc = await this.json(render.url);
    const code = sub?.properties['HELCOM_ID'];
    const keep = sub
      ? (f: Feature) => {
          if (typeof f.properties['sb'] === 'string') return f.properties['sb'] === code;
          const [x, y] = centerOf(f);
          return inGeometry(sub.geometry, x, y);
        }
      : undefined;
    if (render.kind === 'squares') {
      // HOLAS 3 (today's meadows) is the meadow green everywhere, lighter on the dark map
      const green = meadow || render.style === 'holas3';
      const style = green ? { ...SQUARE_STYLES[render.style], color: meadowColor(dark) } : SQUARE_STYLES[render.style];
      return new SquaresRenderer(fc, style, keep);
    }
    return new PointsRenderer(
      fc,
      {
        kind: render.style,
        color: DATASET_COLORS[id] ?? '#3b7de0',
        font: this.theme.getFontFamily(),
        ink: '#ffffff',
        halo: dark ? 'rgba(10, 20, 35, 0.9)' : '#ffffff'
      },
      keep
    );
  }

  // ── Clicks and the area profile ────────────────────────────────────────────

  /** What the drawn layers have under a screen point; the side is the one the point is on (both when there is no divider). */
  hits(px: number, py: number): { side: 0 | 1 | null; hits: Hit[] } {
    const o = this.overlay;
    const shown = this.shown();
    const v = o?.view();
    if (!o || !shown || !v) return { side: null, hits: [] };
    const split = o.getSplit();
    const side: 0 | 1 | null = split === null ? null : px / v.w < split ? 0 : 1;
    const hits: Hit[] = [];
    for (const i of side === null ? ([1, 0] as const) : [side]) {
      const r = this.drawn[i];
      const id = shown.ids[i];
      if (!id) continue;
      if (r instanceof SquaresRenderer) {
        const f = r.hit(px, py, v);
        if (f) hits.push({ kind: 'square', id, feature: f });
      } else if (r instanceof PointsRenderer) {
        const c = r.hit(px, py);
        if (c) hits.push({ kind: 'cluster', id, cluster: c });
      } else if (r instanceof WmsRenderer) hits.push({ kind: 'remote', id });
    }
    return { side, hits };
  }

  /** Zooms in on a cluster of records. */
  zoomTo(c: Cluster) {
    const pts = c.members.map(f => f.geometry.coordinates as [number, number]);
    const xs = pts.map(p => p[0]);
    const ys = pts.map(p => p[1]);
    const pad = 0.02;
    this.fit?.([
      [Math.min(...xs) - pad, Math.min(...ys) - pad],
      [Math.max(...xs) + pad, Math.max(...ys) + pad]
    ]);
  }

  async subbasinAt(lng: number, lat: number): Promise<{ sid: number; name: string; code: string } | null> {
    const fc = await this.loadSubbasins().catch(() => null);
    const f = fc?.features.find(x => inGeometry(x.geometry, lng, lat));
    return f ? { sid: Number(f.properties['sid']), name: String(f.properties['name']), code: String(f.properties['HELCOM_ID']) } : null;
  }

  /** Every dataset's answer for a point, each resolving on its own (local files first, EMODnet over the network). */
  profile(lng: number, lat: number): Record<string, Promise<ProfileEntry>> {
    const out: Record<string, Promise<ProfileEntry>> = {};
    for (const id of PROFILE_IDS) out[id] = this.entry(id, lng, lat).catch(() => ({ id, kind: 'error' }) as ProfileEntry);
    return out;
  }

  private async entry(id: DatasetId, lng: number, lat: number): Promise<ProfileEntry> {
    const d = DATASET[id];
    if (!this.available(id)) return { id, kind: 'pending' };
    const r = d.render;
    if (r.kind === 'points') {
      const p = new PointsRenderer(await this.json(r.url), { kind: r.style, color: '', font: '', ink: '', halo: '' });
      const records = p.near(lng, lat, PROFILE_KM).sort((a, b) => Number(b.properties['year'] ?? 0) - Number(a.properties['year'] ?? 0));
      return { id, kind: 'records', records, km: PROFILE_KM };
    }
    if (r.kind === 'squares') {
      const s = new SquaresRenderer(await this.json(r.url), SQUARE_STYLES[r.style]);
      const x = (lng + 180) / 360;
      const y = (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;
      return { id, kind: 'square', square: s.at(x, y) };
    }
    const tiny = bboxAround(lng, lat, 0.05);
    if (id === 'emodnet-eov') {
      const [points, polygons] = await Promise.all([
        wfs('seagrass_eov_points_2025', 'seabedtype,seabedstat,datasetid,shorttitle,eventdate,source', `BBOX(geom,${bboxAround(lng, lat, PROFILE_KM)},'EPSG:4326')`, EOV_MAX),
        wfs('seagrass_eov_poly_2025', 'map_id,hab_origin,helcom_cod,ospar_hab,eunis_code,determiner,det_date,source', `BBOX(geom,${tiny},'EPSG:4326')`, 10)
      ]);
      return { id, kind: 'eov', points, polygons, km: PROFILE_KM };
    }
    if (id === 'emodnet-hub') {
      const [boxes, polygons] = await Promise.all([
        wfs('habitat_boxes_helcomhub', 'gui', `gui='DE005001' AND BBOX(geom,${tiny},'EPSG:4326')`, 1),
        wfs('helcomhub_maps_full', 'gui,hab_type,det_date,comp_type', `hab_type LIKE '%1B7%' AND BBOX(geom,${tiny},'EPSG:4326')`, 5)
      ]);
      return { id, kind: 'hub', inMapped: boxes.length > 0, polygons };
    }
    if (id === 'emodnet-eusm') {
      const f = await wfs('eusm2025_helcom_full', 'salinity,energy,biozone,substrate,regionald', `BBOX(geom,${tiny},'EPSG:4326')`, 1);
      return { id, kind: 'eusm', cls: f[0] ?? null };
    }
    if (id === 'emodnet-eusm-conf') {
      const v = await featureInfo('eusm2025_msfd_bbht_and_eunis2019_conf', lng, lat);
      const g = v[0]?.['GRAY_INDEX'];
      return { id, kind: 'conf', value: typeof g === 'number' && g >= 1 && g <= 3 ? g : null };
    }
    return { id, kind: 'pending' };
  }
}

/** lon/lat box of a half-size `km` around a point, as "w,s,e,n" (the order GeoServer's CQL BBOX takes with EPSG:4326). */
function bboxAround(lng: number, lat: number, km: number) {
  const dy = km / 111.32;
  const dx = km / (111.32 * Math.cos((lat * Math.PI) / 180));
  return [lng - dx, lat - dy, lng + dx, lat + dy].map(n => n.toFixed(5)).join(',');
}

async function wfs(layer: string, props: string, cql: string, count: number): Promise<Record<string, any>[]> {
  const p = new URLSearchParams({
    service: 'WFS',
    version: '2.0.0',
    request: 'GetFeature',
    typeNames: `emodnet_view:${layer}`,
    outputFormat: 'application/json',
    propertyName: props,
    count: String(count),
    CQL_FILTER: cql
  });
  const r = await fetch(`${EMODNET_WFS}?${p}`);
  if (!r.ok) throw new Error(`${layer}: ${r.status}`);
  const j = await r.json();
  return (j.features ?? []).map((f: Feature) => f.properties);
}

async function featureInfo(layer: string, lng: number, lat: number): Promise<Record<string, any>[]> {
  const R = 6378137;
  const X = ((lng * Math.PI) / 180) * R;
  const Y = Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * R;
  const d = 500;
  const p = new URLSearchParams({
    SERVICE: 'WMS',
    VERSION: '1.3.0',
    REQUEST: 'GetFeatureInfo',
    LAYERS: layer,
    QUERY_LAYERS: layer,
    STYLES: '',
    CRS: 'EPSG:3857',
    BBOX: [X - d, Y - d, X + d, Y + d].join(','),
    WIDTH: '101',
    HEIGHT: '101',
    I: '50',
    J: '50',
    INFO_FORMAT: 'application/json',
    FEATURE_COUNT: '1'
  });
  const r = await fetch(`${EMODNET_WFS.replace(/wfs$/, 'wms')}?${p}`);
  if (!r.ok) throw new Error(`${layer}: ${r.status}`);
  const j = await r.json();
  return (j.features ?? []).map((f: Feature) => f.properties);
}
