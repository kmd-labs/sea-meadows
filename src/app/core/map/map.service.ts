import { Injectable, NgZone, effect, inject, untracked } from '@angular/core';
import {
  AttributionControl,
  ImageSource,
  LngLat,
  LngLatBoundsLike,
  Map as MlMap,
  MapMouseEvent,
  Marker,
  NavigationControl,
  StyleSpecification,
  addProtocol,
  setWorkerUrl
} from 'maplibre-gl';
import { Protocol } from 'pmtiles';
import { ThemeService, TooltipService } from '@kmd/design-system';
import { AppState } from '../state/app.state';
import { DataService, SITE_IDS, assetUrl } from '../data/data.service';
import { AREA_BREAKS, CONDITIONS_URLS, SQUARE_NONE, SQUARE_RAMP, type AreaKind } from '../data/conditions';
import { fmt } from '../../shared/format';
import { SiteData, SiteId } from '../data/data.types';
import { I18nService } from '../i18n/i18n.service';
import { CompareOverlay } from './compare-overlay';
import { ExplorerService, meadowColor } from '../explorer/explorer.service';

/** MapLibre 6 resolves its worker next to `import.meta.url`; the bundle copies it here (angular.json). */
const WORKER_ASSET_PATH = 'assets/maplibre/maplibre-gl-worker.mjs';
/** The Baltic seen whole on phones, where the region below would be too small. */
const BALTIC_BOUNDS: LngLatBoundsLike = [
  [9.0, 53.4],
  [30.5, 66.0]
];
/** The map's region: the Baltic with the Kattegat, Skagerrak and the Scandinavian coast. The map cannot zoom out or pan
 * beyond it fitted to the screen. */
const REGION: [[number, number], [number, number]] = [
  [2.0, 52.9],
  [33.5, 67.2]
];
/** First choices of the side for a site's name; the western frames sit close together. Other sides are tried next. */
const LABEL_SIDES: Partial<Record<SiteId, ('t' | 'r' | 'l' | 'b')[]>> = {
  horsens: ['l', 'b', 't', 'r'],
  laeso: ['l', 't', 'r', 'b'],
  oresund: ['r', 't', 'b', 'l'],
  falsterbo: ['b', 'l', 'r', 't'],
  fehmarn: ['b', 'l', 't', 'r']
};
const mercX = (lng: number) => (lng + 180) / 360;
const mercY = (lat: number) => (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;

/** The HELCOM limit of the Baltic in the Skagerrak (Skagen to the Swedish coast, focus_mask.py): its label sits at the
 * middle, turned along the line (Mercator keeps the angle). */
const LIMIT_ENDS: [[number, number], [number, number]] = [
  [10.64, 57.741],
  [11.495, 57.855]
];
const LIMIT_LABEL_AT: [number, number] = [(LIMIT_ENDS[0][0] + LIMIT_ENDS[1][0]) / 2, (LIMIT_ENDS[0][1] + LIMIT_ENDS[1][1]) / 2];
/** The (?) of the Kaliningrad note: in the sea north of the Sambia Peninsula, beside the squares it explains. */
const KALININGRAD_NOTE_AT: [number, number] = [20.15, 55.14];
const LIMIT_ANGLE =
  (Math.atan2(mercY(LIMIT_ENDS[1][1]) - mercY(LIMIT_ENDS[0][1]), mercX(LIMIT_ENDS[1][0]) - mercX(LIMIT_ENDS[0][0])) * 180) / Math.PI;
const lngOf = (x: number) => x * 360 - 180;
const latOf = (y: number) => (360 / Math.PI) * Math.atan(Math.exp(Math.PI * (1 - 2 * y))) - 90;

/** Map colours that the categorical palette (validated with the dataviz validator) and the legend share. */
export const MAP_COLORS = {
  sav: '#00b894',
  rooted: '#008a17',
  hard: '#968c78',
  /** HELCOM HOLAS 3 Zostera marina, today's meadows: the meadow green of every view (meadowColor on the map) */
  holasZostera: '#009676',
  holasCharophytes: '#6a4ce2',
  /**
   * Zostera noltei records (GBIF), drawn as points: the species' identification colour, a muted sage. It is a key for
   * the species, not a claim about the plant's colour; the one value every map, chip and legend reads.
   */
  noltei: '#a4b879',
  /** The outline of the Zostera noltei points: dark enough to hold the light sage on the light sea and on the dark one. */
  nolteiEdge: '#2f3a22',
  /** then and now: records before 2000 (left of the divider); the right side is HOLAS 3 in the meadow green */
  then: '#3b7de0',
  /** change maps and the period comparison: seabed that became vegetated (green), vegetated in both (blue) */
  gain: '#00b894',
  stable: '#257de0',
  loss: '#f47230',
  bare: '#decdaa',
  nodata: '#a0a0a0',
  frame: '#d37400',
  s2: '#f0b400',
  /** seabed that would become photic at the HELCOM clarity threshold: same hues as the potential classes, brighter */
  clarityZostera: '#00e0b4',
  clarityRooted: '#2fc24a',
  clarityHard: '#b8ab92'
} as const;

/** [relief layer, hillshade layer, source], drawn bottom to top. */
const DEM_LAYERS: [string, string, string][] = [
  ['relief-ctx', 'hillshade-ctx', 'dem-ctx'],
  ['relief', 'hillshade', 'dem']
];

interface Basemap {
  land: string;
  d0: string;
  d4: string;
  d10: string;
  d20: string;
  d60: string;
  d250: string;
  subbasin: string;
  /** The HELCOM limit of the Baltic in the Skagerrak. */
  limit: string;
  shadow: string;
  highlight: string;
}

const LIGHT: Basemap = {
  land: '#e4e2dc',
  d0: '#f3f8fb',
  d4: '#e3eef6',
  d10: '#cfe1ef',
  d20: '#b7d0e6',
  d60: '#9dbcd9',
  d250: '#7fa3c7',
  subbasin: 'rgba(30, 50, 80, 0.45)',
  limit: 'rgba(30, 50, 80, 0.8)',
  shadow: 'rgba(20, 40, 70, 0.35)',
  highlight: 'rgba(255, 255, 255, 0.4)'
};

/** The areas of the conditions view (squares or sub-basins): no fill without seabed at 1–8 m, grey with none of it
 * meeting all four conditions, else the green class of its area in km² (src/app/core/data/conditions.ts). */
const squareFill = (dark: boolean, kind: AreaKind = 'squares') => {
  const ramp = dark ? SQUARE_RAMP.dark : SQUARE_RAMP.light;
  const steps: (number | string)[] = [ramp[0]];
  AREA_BREAKS[kind].forEach((b, i) => steps.push(b, ramp[i + 1]));
  return [
    'case',
    ['==', ['get', 'all_pct'], null],
    'rgba(0, 0, 0, 0)',
    ['==', ['get', 'all_km2'], 0],
    dark ? SQUARE_NONE.dark : SQUARE_NONE.light,
    ['step', ['get', 'all_km2'], ...steps]
  ] as unknown as string;
};
/** Under the outlines of the HOLAS 3 squares: keeps them apart from the green of the conditions beneath. */
const holasCasing = (dark: boolean) => (dark ? 'rgba(8, 18, 31, 0.85)' : 'rgba(255, 255, 255, 0.9)');
/** Between the squares, a gap in the colour of the sea; the squares without seabed at 1–8 m keep only this outline. */
const squareLine = (dark: boolean) => (dark ? 'rgba(160, 185, 215, 0.45)' : 'rgba(255, 255, 255, 0.95)');
/** The layers of each kind of area: <prefix>-fill, -line, -sel, on the source <prefix>. */
const AREA_LAYERS: Record<AreaKind, string> = { squares: 'conditions', subbasins: 'conditions-sb' };
const AREA_KINDS: AreaKind[] = ['squares', 'subbasins'];

const DARK: Basemap = {
  land: '#1d2533',
  d0: '#28425e',
  d4: '#21384f',
  d10: '#1b2f45',
  d20: '#16273a',
  d60: '#111f30',
  d250: '#0c1726',
  subbasin: 'rgba(200, 215, 235, 0.45)',
  limit: 'rgba(215, 228, 245, 0.8)',
  shadow: 'rgba(0, 0, 0, 0.5)',
  highlight: 'rgba(120, 160, 210, 0.25)'
};

@Injectable({ providedIn: 'root' })
export class MapService {
  private readonly zone = inject(NgZone);
  private readonly theme = inject(ThemeService);
  private readonly state = inject(AppState);
  private readonly data = inject(DataService);
  private readonly i18n = inject(I18nService);
  private readonly tooltip = inject(TooltipService);
  private readonly explorer = inject(ExplorerService);
  /** A click on the map in the explorer or the Observatory: the place and the screen point (set by the app). */
  onInspect?: (lng: number, lat: number, x: number, y: number) => void;
  private map?: MlMap;
  private loaded = false;
  private markers: Marker[] = [];
  private limitMarker?: Marker;
  /** The (?) at the Kaliningrad Oblast, whose HOLAS 3 squares look odd. */
  private helpMarker?: Marker;
  private compare?: CompareOverlay;
  private onSubbasin?: (sid: number) => void;
  private onReady?: () => void;

  constructor() {
    effect(() => {
      const dark = this.theme.mode() === 'dark';
      untracked(() => this.applyTheme(dark));
    });
    effect(() => {
      this.state.view();
      this.state.conditionsBy();
      this.state.balticLayers();
      this.explorer.shown();
      untracked(() => this.applyVisibility());
    });
    effect(() => {
      const view = this.state.view();
      const site = this.state.site();
      // wait a frame so the dock of the new view is rendered and its height can be measured
      untracked(() => requestAnimationFrame(() => this.fly(view, site)));
    });
    effect(() => {
      this.state.site();
      this.state.year();
      this.state.siteLayer();
      this.state.view();
      this.state.yearsSel();
      untracked(() => this.updateSiteImages());
    });
    effect(() => {
      this.i18n.lang();
      untracked(() => this.updateMarkers());
    });
    // the Observatory panel compacted or minimized: the map takes the room it left (expanded, it is read over the map)
    effect(() => {
      const mode = this.state.obsPanel();
      untracked(() => {
        if (mode === 'expanded' || this.state.view() !== 'observatory') return;
        requestAnimationFrame(() => this.fly('observatory', this.state.site()));
      });
    });
    effect(() => {
      const id = this.state.square();
      untracked(() => {
        if (this.map && this.loaded) for (const k of AREA_KINDS) this.map.setFilter(`${AREA_LAYERS[k]}-sel`, ['==', ['get', 'id'], id ?? '']);
      });
    });
    effect(() => {
      const x = this.state.compareX();
      const shown = this.explorer.shown();
      // no divider in the Observatory: both layers whole
      untracked(() => this.compare?.setSplit(shown && !shown.split ? null : x));
    });
  }

  init(container: HTMLElement, onSubbasin: (sid: number) => void, onReady?: () => void) {
    this.onSubbasin = onSubbasin;
    this.onReady = onReady;
    setWorkerUrl(assetUrl(WORKER_ASSET_PATH));
    const protocol = new Protocol();
    addProtocol('pmtiles', protocol.tile);
    this.zone.runOutsideAngular(() => {
      this.map = new MlMap({
        container,
        style: this.buildStyle(this.theme.mode() === 'dark'),
        bounds: REGION,
        fitBoundsOptions: { padding: this.padding() },
        minZoom: 2,
        maxZoom: 15,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false
      });
      this.map.touchZoomRotate.disableRotation();
      this.map.addControl(new AttributionControl({ compact: true }), 'bottom-right');
      // compact attribution starts collapsed so it never sits under the dock
      this.map.once('load', () => container.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'));
      this.map.addControl(new NavigationControl({ showCompass: false }), 'top-right');
      this.map.on('load', () => {
        this.loaded = true;
        this.addDataLayers();
        // the look may have been chosen on the entry screen while the map was loading
        this.applyTheme(this.theme.mode() === 'dark');
        // the two sides of the divider; the explorer decides what each draws
        this.compare = new CompareOverlay(this.map!);
        const shown = this.explorer.shown();
        this.compare.setSplit(shown && !shown.split ? null : this.state.compareX());
        this.explorer.attach(this.map!, this.compare, b => this.fitTo(b));
        this.applyVisibility();
        this.updateSiteImages();
        this.updateMarkers();
        this.constrain();
        this.fly(this.state.view(), this.state.site(), true);
        this.map!.on('resize', () => this.constrain());
        this.map!.on('move', () => this.queueLabels());
        this.map!.on('resize', () => this.queueLabels());
        this.map!.once('idle', () => this.zone.run(() => this.onReady?.()));
      });
    });
  }

  /** The panels changed size: the site names find their place again. */
  refreshLabels() {
    this.queueLabels();
  }

  destroy() {
    this.map?.remove();
    this.map = undefined;
    this.loaded = false;
  }

  /** Keeps the fitted area clear of the header and of the dock, whose height depends on the view and screen. */
  private padding() {
    const mobile = window.innerWidth <= 640;
    const dock = document.querySelector('.dock')?.getBoundingClientRect().height ?? (mobile ? 260 : 220);
    const side = mobile ? 12 : 48;
    return { top: mobile ? 60 : 76, bottom: Math.round(dock + 28), left: side, right: side };
  }

  private buildStyle(dark: boolean): StyleSpecification {
    const c = dark ? DARK : LIGHT;
    return {
      version: 8,
      sources: {
        // ~1 km context around the HELCOM area (zooms 3–6, overzoomed beyond) under the 1/16′ Baltic detail (zooms 7–10)
        'dem-ctx': {
          type: 'raster-dem',
          url: 'pmtiles://' + assetUrl('assets/data/basemap_context.pmtiles'),
          encoding: 'terrarium',
          tileSize: 256
        },
        dem: {
          type: 'raster-dem',
          url: 'pmtiles://' + assetUrl('assets/data/basemap.pmtiles'),
          encoding: 'terrarium',
          tileSize: 256,
          attribution: 'EMODnet Bathymetry DTM (CC BY 4.0)'
        }
      },
      layers: [
        // background = land: tiles that are all land are not stored
        { id: 'bg', type: 'background', paint: { 'background-color': c.land } },
        ...DEM_LAYERS.flatMap(([relief, hillshade, source]) => [
          { id: relief, type: 'color-relief' as const, source, paint: { 'color-relief-color': this.relief(c) } },
          {
            id: hillshade,
            type: 'hillshade' as const,
            source,
            paint: {
              'hillshade-exaggeration': 0.3,
              'hillshade-shadow-color': c.shadow,
              'hillshade-highlight-color': c.highlight,
              'hillshade-accent-color': 'rgba(0,0,0,0)'
            }
          }
        ])
      ]
    };
  }

  private relief(c: Basemap): any {
    return [
      'interpolate',
      ['linear'],
      ['elevation'],
      -250, c.d250,
      -60, c.d60,
      -20, c.d20,
      -10, c.d10,
      -4, c.d4,
      -0.5, c.d0,
      0.5, c.land,
      10, c.land
    ];
  }

  private applyTheme(dark: boolean) {
    if (!this.map || !this.loaded) return;
    const c = dark ? DARK : LIGHT;
    this.map.setPaintProperty('bg', 'background-color', c.land);
    for (const [relief, hillshade] of DEM_LAYERS) {
      this.map.setPaintProperty(relief, 'color-relief-color', this.relief(c));
      this.map.setPaintProperty(hillshade, 'hillshade-shadow-color', c.shadow);
      this.map.setPaintProperty(hillshade, 'hillshade-highlight-color', c.highlight);
    }
    this.map.setPaintProperty('focus-mask', 'fill-color', c.land);
    this.map.setPaintProperty('helcom-limit', 'line-color', c.limit);
    for (const k of AREA_KINDS) {
      this.map.setPaintProperty(`${AREA_LAYERS[k]}-fill`, 'fill-color', squareFill(dark, k));
      this.map.setPaintProperty(`${AREA_LAYERS[k]}-line`, 'line-color', squareLine(dark));
    }
    for (const [id, prop] of [['holas-zostera-fill', 'fill-color'], ['holas-zostera-line', 'line-color'], ['holas-zostera-doubt', 'line-color']] as const) this.map.setPaintProperty(id, prop, meadowColor(dark));
    this.map.setPaintProperty('holas-zostera-casing', 'line-color', holasCasing(dark));
  }

  /** The map cannot zoom out beyond REGION fitted between the header and the dock, nor pan away from it. */
  private constrain() {
    const m = this.map;
    if (!m) return;
    const cam = m.cameraForBounds(REGION, { padding: this.padding() });
    if (!cam?.center || cam.zoom === undefined) return;
    const el = m.getCanvas();
    const world = 512 * Math.pow(2, cam.zoom);
    const c = LngLat.convert(cam.center);
    const hw = (el.clientWidth / 2 / world) * 1.002;
    const hh = (el.clientHeight / 2 / world) * 1.002;
    const x = mercX(c.lng);
    const y = mercY(c.lat);
    m.setMaxBounds([
      [lngOf(x - hw), latOf(y + hh)],
      [lngOf(x + hw), latOf(y - hh)]
    ]);
  }

  private addDataLayers() {
    const m = this.map!;
    const c = this.theme.mode() === 'dark' ? DARK : LIGHT;
    // seas outside the Baltic as HELCOM defines it take almost the land colour, so the Baltic is the one sea in
    // colour; its limit in the Skagerrak is a line (tools/pipeline/focus_mask.py)
    m.addSource('focus-mask', {
      type: 'geojson',
      data: assetUrl('assets/data/baltic/focus_mask.geojson'),
      attribution: 'HELCOM (HOLAS 3, sub-basins 2022) · GBIF.org (Zostera marina, Zostera noltei; CC0 / CC BY 4.0)'
    });
    m.addLayer({
      id: 'focus-mask',
      type: 'fill',
      source: 'focus-mask',
      filter: ['==', ['get', 'kind'], 'outside'],
      paint: { 'fill-color': c.land, 'fill-opacity': 0.84, 'fill-antialias': false }
    });
    // the potential classes as three layers (tools/pipeline/potential_tiles.py), so each can be switched on its own
    for (const k of ['hard', 'rooted', 'seagrass'] as const) {
      m.addSource(`potential-${k}`, {
        type: 'raster',
        url: 'pmtiles://' + assetUrl(`assets/data/baltic/potential_${k}.pmtiles`),
        tileSize: 256,
        attribution: 'HELCOM (Protect Baltic predictors, HOLAS 3, sub-basins 2022)'
      });
      m.addLayer({ id: `potential-${k}`, type: 'raster', source: `potential-${k}`, paint: { 'raster-resampling': 'nearest', 'raster-opacity': 0.92 } });
    }
    m.addSource('s2-visible', {
      type: 'raster',
      url: 'pmtiles://' + assetUrl('assets/data/baltic/s2_visible.pmtiles'),
      tileSize: 256,
      attribution: 'Contains modified Copernicus Sentinel data 2022–2026'
    });
    m.addLayer({ id: 's2-visible', type: 'raster', source: 's2-visible', layout: { visibility: 'none' }, paint: { 'raster-resampling': 'nearest' } });
    m.addSource('clarity-gain', {
      type: 'raster',
      url: 'pmtiles://' + assetUrl('assets/data/baltic/clarity_gain.pmtiles'),
      tileSize: 256,
      attribution: 'HELCOM (HOLAS 3 water clarity thresholds)'
    });
    m.addLayer({ id: 'clarity-gain', type: 'raster', source: 'clarity-gain', layout: { visibility: 'none' }, paint: { 'raster-resampling': 'nearest' } });

    m.addSource('holas-zostera', { type: 'geojson', data: assetUrl('assets/data/baltic/holas_zostera.geojson') });
    // squares where bottom salinity is below 5 PSU (too fresh for Zostera marina) are kept but drawn dashed and faint
    const doubt: any = ['==', ['get', 'doubtful'], true];
    // green like the conditions for seagrass under them, so drawn as outlines on a light (or dark) casing
    const meadow = meadowColor(this.theme.mode() === 'dark');
    m.addLayer({ id: 'holas-zostera-fill', type: 'fill', source: 'holas-zostera', paint: { 'fill-color': meadow, 'fill-opacity': ['case', doubt, 0.03, 0.08] } });
    m.addLayer({ id: 'holas-zostera-casing', type: 'line', source: 'holas-zostera', filter: ['!', doubt], paint: { 'line-color': holasCasing(this.theme.mode() === 'dark'), 'line-width': 3.4 } });
    m.addLayer({ id: 'holas-zostera-line', type: 'line', source: 'holas-zostera', filter: ['!', doubt], paint: { 'line-color': meadow, 'line-width': 1.6 } });
    m.addLayer({
      id: 'holas-zostera-doubt',
      type: 'line',
      source: 'holas-zostera',
      filter: doubt,
      paint: { 'line-color': meadow, 'line-width': 1.2, 'line-opacity': 0.55, 'line-dasharray': [1.5, 1.5] }
    });
    m.addSource('holas-charophytes', { type: 'geojson', data: assetUrl('assets/data/baltic/holas_charophytes.geojson') });
    m.addLayer({ id: 'holas-charophytes-fill', type: 'fill', source: 'holas-charophytes', paint: { 'fill-color': MAP_COLORS.holasCharophytes, 'fill-opacity': 0.1 } });
    m.addLayer({ id: 'holas-charophytes-line', type: 'line', source: 'holas-charophytes', paint: { 'line-color': MAP_COLORS.holasCharophytes, 'line-width': 1.4, 'line-dasharray': [2, 1.5] } });

    // then and now are not WebGL layers: CompareOverlay draws them on two canvases clipped at the divider

    // polygons only for clicking; the drawn lines are the sea borders between sub-basins (none along coasts)
    m.addSource('subbasins', { type: 'geojson', data: assetUrl('assets/data/baltic/subbasins.geojson') });
    m.addLayer({ id: 'subbasins-fill', type: 'fill', source: 'subbasins', paint: { 'fill-color': '#000', 'fill-opacity': 0 } });

    // the conditions view: the Baltic in 200 squares or in the 17 HELCOM sub-basins, coloured by the seabed with all
    // four conditions for seagrass
    const dark = this.theme.mode() === 'dark';
    for (const k of AREA_KINDS) {
      const id = AREA_LAYERS[k];
      m.addSource(id, { type: 'geojson', data: assetUrl(CONDITIONS_URLS[k]), promoteId: 'id' });
      m.addLayer({ id: `${id}-fill`, type: 'fill', source: id, layout: { visibility: 'none' }, paint: { 'fill-color': squareFill(dark, k), 'fill-opacity': 0.82 } });
      m.addLayer({ id: `${id}-line`, type: 'line', source: id, layout: { visibility: 'none' }, paint: { 'line-color': squareLine(dark), 'line-width': 1.5 } });
      m.addLayer({
        id: `${id}-sel`,
        type: 'line',
        source: id,
        filter: ['==', ['get', 'id'], this.state.square() ?? ''],
        layout: { visibility: 'none', 'line-join': 'round' },
        paint: { 'line-color': MAP_COLORS.frame, 'line-width': 3 }
      });
    }
    m.addLayer({
      id: 'helcom-limit',
      type: 'line',
      source: 'focus-mask',
      filter: ['==', ['get', 'kind'], 'limit'],
      layout: { 'line-cap': 'round' },
      paint: { 'line-color': c.limit, 'line-width': 1.8 }
    });

    // site imagery (below frames)
    const first = this.data.sites()['puck']!;
    for (const id of ['site-rgb', 'site-ovl']) {
      m.addSource(id, { type: 'image', url: this.data.siteAsset('puck', first.assets.rgb['2025']), coordinates: first.corners });
      m.addLayer({ id, type: 'raster', source: id, paint: { 'raster-fade-duration': 0, 'raster-resampling': id === 'site-ovl' ? 'nearest' : 'linear' } });
    }

    const frames = {
      type: 'FeatureCollection' as const,
      features: SITE_IDS.map(id => {
        const s = this.data.sites()[id]!;
        return {
          type: 'Feature' as const,
          properties: { id },
          geometry: { type: 'Polygon' as const, coordinates: [[...s.corners, s.corners[0]]] }
        };
      })
    };
    m.addSource('frames', { type: 'geojson', data: frames, attribution: 'Contains modified Copernicus Sentinel data 2017–2026' });
    m.addLayer({ id: 'frames-fill', type: 'fill', source: 'frames', paint: { 'fill-color': MAP_COLORS.frame, 'fill-opacity': 0.06 } });
    m.addLayer({ id: 'frames-line', type: 'line', source: 'frames', paint: { 'line-color': MAP_COLORS.frame, 'line-width': 2 } });

    m.addSource('noltei', { type: 'geojson', data: assetUrl('assets/data/baltic/zostera_noltei.geojson') });
    m.addLayer({
      id: 'noltei',
      type: 'circle',
      source: 'noltei',
      paint: {
        'circle-color': MAP_COLORS.noltei,
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 4, 2.5, 9, 4.5, 13, 6],
        'circle-stroke-color': MAP_COLORS.nolteiEdge,
        'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 4, 0.5, 9, 1.2]
      }
    });

    m.on('click', 'frames-fill', (e: MapMouseEvent & { features?: any[] }) => {
      if (!this.overview()) return;
      const id = e.features?.[0]?.properties?.id as SiteId | undefined;
      if (id) this.zone.run(() => this.state.openSite(id));
    });
    // in the explorer and the Observatory a click opens the area profile (which names the sub-basin) instead
    m.on('click', (e: MapMouseEvent) => {
      const v = this.state.view();
      if (v !== 'history' && v !== 'observatory') return;
      if (this.state.balticLayers().frames && m.queryRenderedFeatures(e.point, { layers: ['frames-fill'] }).length) return;
      this.zone.run(() => this.onInspect?.(e.lngLat.lng, e.lngLat.lat, e.point.x, e.point.y));
    });
    m.on('click', 'subbasins-fill', (e: MapMouseEvent & { features?: any[] }) => {
      if (this.state.view() !== 'baltic') return;
      if (m.queryRenderedFeatures(e.point, { layers: ['frames-fill'] }).length) return;
      const sid = Number(e.features?.[0]?.properties?.sid);
      if (sid && this.onSubbasin) this.zone.run(() => this.onSubbasin!(sid));
    });
    // an area: picked (again: let go); its name and area on hover
    for (const k of AREA_KINDS) {
      const fill = `${AREA_LAYERS[k]}-fill`;
      m.on('click', fill, (e: MapMouseEvent & { features?: any[] }) => {
        if (this.state.view() !== 'conditions') return;
        const id = e.features?.[0]?.properties?.id as string | undefined;
        if (id) this.zone.run(() => this.state.square.update(cur => (cur === id ? null : id)));
      });
      m.on('mousemove', fill, (e: MapMouseEvent & { features?: any[] }) => {
        const p = e.features?.[0]?.properties;
        if (!p || this.state.view() !== 'conditions' || (e.originalEvent as PointerEvent).pointerType === 'touch') return;
        const t = this.i18n.t().squares;
        const l = this.i18n.lang();
        const text = p.all_pct === null || p.all_pct === undefined ? `${p.subbasin}: ${t.noShallow}` : t.tip.replace('{sub}', p.subbasin).replace('{km2}', fmt(p.all_km2, 0, l));
        const r = m.getCanvas().getBoundingClientRect();
        this.squareTip = true;
        this.zone.run(() => this.tooltip.show(text, r.left + e.point.x, r.top + e.point.y - 12, 'top', 0));
      });
      m.on('mouseleave', fill, () => {
        this.squareTip = false;
        this.zone.run(() => this.tooltip.hide());
      });
    }
    for (const layer of ['frames-fill', 'subbasins-fill', 'conditions-fill', 'conditions-sb-fill']) {
      m.on('mouseenter', layer, () => (m.getCanvas().style.cursor = 'pointer'));
      m.on('mouseleave', layer, () => (m.getCanvas().style.cursor = ''));
    }
  }

  private setVis(id: string, on: boolean) {
    if (this.map?.getLayer(id)) this.map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none');
  }

  /** The whole-Baltic views: the Observatory, the explorer and the potential map. */
  private overview() {
    const v = this.state.view();
    return v === 'history' || v === 'baltic' || v === 'observatory';
  }

  /** Fits the map to bounds (a sub-basin, a cluster of records), or back to the whole region with null. */
  private fitTo(b: [[number, number], [number, number]] | null) {
    if (!this.map || !this.loaded) return;
    if (!b) {
      this.fly(this.state.view(), this.state.site());
      return;
    }
    this.map.fitBounds(b, { padding: this.padding(), duration: 900, maxZoom: 11 });
  }

  private applyVisibility() {
    if (!this.map || !this.loaded) return;
    const baltic = this.state.view() === 'baltic';
    const overview = this.overview();
    const l = this.state.balticLayers();
    const v = this.state.view();
    this.compare?.setVisible(v === 'history' || v === 'observatory');
    this.setVis('potential-seagrass', baltic && l.seagrass);
    this.setVis('potential-rooted', baltic && l.rooted);
    this.setVis('potential-hard', baltic && l.hard);
    this.setVis('s2-visible', baltic && l.s2Visible);
    this.setVis('clarity-gain', baltic && l.clarity);
    this.setVis('holas-zostera-fill', baltic && l.holasZostera);
    this.setVis('holas-zostera-casing', baltic && l.holasZostera);
    this.setVis('holas-zostera-line', baltic && l.holasZostera);
    this.setVis('holas-zostera-doubt', baltic && l.holasZostera);
    // dwarf eelgrass is another species: kept off the Observatory, where the records of Zostera marina are drawn
    this.setVis('noltei', l.noltei && v !== 'numbers' && v !== 'data' && v !== 'observatory' && v !== 'conditions');
    this.setVis('holas-charophytes-fill', baltic && l.holasCharophytes);
    this.setVis('holas-charophytes-line', baltic && l.holasCharophytes);
    // the sub-basins are not drawn (kmd-labs/sea-meadows#4); on the potential map a click still opens a sub-basin's figures
    this.setVis('subbasins-fill', baltic);
    this.setVis('frames-fill', overview && l.frames);
    // the yearly analyses always show their frame; the whole-Baltic views when the layer is on
    this.setVis('frames-line', v === 'sites' || (overview && l.frames));
    const squares = v === 'conditions';
    const by = this.state.conditionsBy();
    for (const k of AREA_KINDS) for (const part of ['fill', 'line', 'sel']) this.setVis(`${AREA_LAYERS[k]}-${part}`, squares && by === k);
    if (!squares && this.squareTip) {
      this.squareTip = false;
      this.tooltip.hide();
    }
    this.markers.forEach(mk => (mk.getElement().style.display = overview && l.frames ? '' : 'none'));
    // the (?) goes with the HOLAS 3 squares: then and now, or the potential map with that layer on
    const holas = !!this.explorer.shown()?.ids.includes('holas3') || (baltic && l.holasZostera);
    if (this.helpMarker) this.helpMarker.getElement().style.display = holas ? '' : 'none';
    this.queueLabels();
  }

  private fly(view: string, site: SiteId, instant = false) {
    if (!this.map || !this.loaded || view === 'numbers' || view === 'data') return;
    const opts = { padding: this.padding(), duration: instant ? 0 : 1400 };
    if (view === 'baltic' || view === 'history' || view === 'observatory' || view === 'conditions') {
      // the zoom-out limit follows the dock of the view being opened
      this.constrain();
      // the Baltic itself fills the room between the header and the dock (the region beyond stays reachable by panning)
      this.map.fitBounds(BALTIC_BOUNDS, opts);
    } else {
      const b = this.data.sites()[site]?.bbox;
      if (b) this.map.fitBounds([[b[0], b[1]], [b[2], b[3]]], opts);
    }
  }

  private updateSiteImages() {
    if (!this.map || !this.loaded) return;
    const sites = this.state.view() === 'sites';
    const id = this.state.site();
    const s = this.data.sites()[id];
    const y = String(this.state.year());
    if (!s) return;
    const layer = this.state.siteLayer();
    const mos = s.mosaic?.years[y];
    const isMosaic = layer === 'mosaic' || layer === 'mquality' || layer === 'mdate';
    // the mosaic's layers sit on the mosaic itself; a year without a mosaic shows nothing of it
    const rgb = isMosaic ? mos?.assets.rgb : s.assets.rgb[y];
    let ovl: string | undefined;
    if (layer === 'mquality') ovl = mos?.assets.quality;
    if (layer === 'mdate') ovl = mos?.assets.dates;
    if (layer === 'cls') ovl = s.assets.cls[y];
    if (layer === 'chg') ovl = s.assets.chg[`${+y - 1}-${y}`];
    if (layer === 'periods') ovl = s.assets.periods;
    if (layer === 'years') ovl = s.assets.years;
    const rgbSrc = this.map.getSource('site-rgb') as ImageSource;
    const ovlSrc = this.map.getSource('site-ovl') as ImageSource;
    if (rgb) rgbSrc.updateImage({ url: this.data.siteAsset(id, rgb), coordinates: s.corners });
    const sel = layer === 'years' ? this.state.yearsSel() : [];
    const token = ++this.yearsToken;
    if (ovl && sel.length && s.years_seen) {
      // only the seabed of the chosen numbers of years (the image is filtered in the browser)
      void this.yearsFiltered(id, s, sel).then(url => {
        if (token !== this.yearsToken || !this.map) return;
        ovlSrc.updateImage({ url, coordinates: s.corners });
        if (this.yearsUrl && this.yearsUrl !== url) URL.revokeObjectURL(this.yearsUrl);
        this.yearsUrl = url;
      });
    } else if (ovl) ovlSrc.updateImage({ url: this.data.siteAsset(id, ovl), coordinates: s.corners });
    this.setVis('site-rgb', sites && !!rgb);
    this.setVis('site-ovl', sites && !!ovl && layer !== 'rgb' && layer !== 'mosaic');
    this.map.setPaintProperty('site-ovl', 'raster-opacity', layer === 'periods' || layer === 'years' ? 0.95 : 0.9);
    // under meadow occurrence the satellite image turns grey and dimmer, so the sea is neutral and the meadows stand out
    const neutral = layer === 'years';
    this.map.setPaintProperty('site-rgb', 'raster-saturation', neutral ? -1 : 0);
    this.map.setPaintProperty('site-rgb', 'raster-brightness-max', neutral ? 0.72 : 1);
    this.map.setPaintProperty('site-rgb', 'raster-contrast', neutral ? -0.15 : 0);
  }

  /** The tooltip over the squares is up (hidden when the view changes under the cursor). */
  private squareTip = false;
  private readonly yearsCache = new Map<string, { w: number; h: number; data: Uint8ClampedArray; cls: Uint8Array; refs: number[][] }>();
  private yearsUrl: string | null = null;
  private yearsToken = 0;

  /**
   * The meadow-occurrence image with only the chosen numbers of years (and the never-vegetated seabed, as context).
   * Each pixel is read back from a canvas, where translucent colours shift slightly, so it is matched to the nearest
   * class colour with its opacity (site.json years_seen: bare and colors).
   */
  private async yearsFiltered(id: SiteId, s: SiteData, sel: number[]): Promise<string> {
    let c = this.yearsCache.get(id);
    if (!c) {
      const img = new Image();
      img.src = this.data.siteAsset(id, s.assets.years!);
      await img.decode();
      const cv = document.createElement('canvas');
      cv.width = img.naturalWidth;
      cv.height = img.naturalHeight;
      const x = cv.getContext('2d', { willReadFrequently: true })!;
      x.drawImage(img, 0, 0);
      const data = x.getImageData(0, 0, cv.width, cv.height).data;
      const rgba = (h: string, a = 255): number[] => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).concat(h.length >= 9 ? parseInt(h.slice(7, 9), 16) : a);
      const ys = s.years_seen!;
      // class 0: the never-vegetated seabed; 1..n: the numbers of years
      const refs = [rgba(ys.bare, 120), ...ys.colors.map(h => rgba(h))];
      const cls = new Uint8Array(cv.width * cv.height);
      for (let i = 0; i < cls.length; i++) {
        const j = i * 4;
        if (!data[j + 3]) {
          cls[i] = 255;
          continue;
        }
        let best = 0;
        let bd = Infinity;
        for (let k = 0; k < refs.length; k++) {
          const r = refs[k];
          const d = (r[0] - data[j]) ** 2 + (r[1] - data[j + 1]) ** 2 + (r[2] - data[j + 2]) ** 2 + (r[3] - data[j + 3]) ** 2;
          if (d < bd) {
            bd = d;
            best = k;
          }
        }
        cls[i] = best;
      }
      c = { w: cv.width, h: cv.height, data, cls, refs };
      this.yearsCache.set(id, c);
    }
    const on = new Set(sel);
    const out = new Uint8ClampedArray(c.data);
    for (let i = 0; i < c.cls.length; i++) {
      const k = c.cls[i];
      if (k === 255 || k === 0) continue;
      const j = i * 4;
      if (!on.has(k)) {
        out[j + 3] = 0;
        continue;
      }
      // a class picked on purpose is drawn opaque: the rare ones are faint in the full ramp
      const r = c.refs[k];
      out[j] = r[0];
      out[j + 1] = r[1];
      out[j + 2] = r[2];
      out[j + 3] = 255;
    }
    const cv = document.createElement('canvas');
    cv.width = c.w;
    cv.height = c.h;
    cv.getContext('2d')!.putImageData(new ImageData(out, c.w, c.h), 0, 0);
    const blob = await new Promise<Blob | null>(r => cv.toBlob(r));
    return URL.createObjectURL(blob!);
  }

  private updateMarkers() {
    if (!this.map || !this.loaded) return;
    this.markers.forEach(m => m.remove());
    const lang = this.i18n.lang();
    // the label of the HELCOM limit, in the greyed Skagerrak just above the line and along it
    this.limitMarker?.remove();
    const note = document.createElement('div');
    note.className = 'map-note';
    note.textContent = this.i18n.t().legend.helcomLimit;
    this.limitMarker = new Marker({ element: note, anchor: 'bottom', offset: [0, -3], rotation: LIMIT_ANGLE, rotationAlignment: 'map' })
      .setLngLat(LIMIT_LABEL_AT)
      .addTo(this.map);
    this.helpMarker?.remove();
    this.helpMarker = new Marker({ element: this.helpButton(), anchor: 'center' }).setLngLat(KALININGRAD_NOTE_AT).addTo(this.map);
    this.markers = SITE_IDS.map(id => {
      const s = this.data.sites()[id]!;
      // the button is a hit area over the frame, which the map draws; the name sits beside it where there is room
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'site-marker';
      el.setAttribute('aria-label', s.name[lang]);
      el.dataset['id'] = id;
      const label = document.createElement('span');
      label.className = 'site-marker__label';
      label.textContent = s.name[lang];
      el.append(label);
      el.addEventListener('click', () => this.zone.run(() => this.state.openSite(id)));
      const [w, so, e, n] = s.bbox;
      return new Marker({ element: el, anchor: 'center' }).setLngLat([(w + e) / 2, (so + n) / 2]).addTo(this.map!);
    });
    this.labelSize.clear();
    this.applyVisibility();
  }

  /** A (?) whose note shows on hover with a mouse, on focus with a keyboard and on tap (for a while) on touch. */
  private helpButton() {
    const t = this.i18n.t().mapNotes;
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'map-help';
    el.textContent = '?';
    el.setAttribute('aria-label', t.kaliningrad);
    const show = (ms = 0) => {
      const r = el.getBoundingClientRect();
      const top = r.top > window.innerHeight / 2;
      this.zone.run(() =>
        this.tooltip.show(this.i18n.t().mapNotes.kaliningrad, r.left + r.width / 2, top ? r.top - 8 : r.bottom + 8, top ? 'top' : 'bottom', ms)
      );
    };
    const hide = () => this.zone.run(() => this.tooltip.hide());
    el.addEventListener('pointerenter', e => e.pointerType === 'mouse' && show());
    el.addEventListener('pointerleave', e => e.pointerType === 'mouse' && hide());
    el.addEventListener('focus', () => show());
    el.addEventListener('blur', hide);
    el.addEventListener('click', e => {
      e.stopPropagation();
      if ((e as PointerEvent).pointerType !== 'mouse') show(9000);
    });
    return el;
  }

  /** Measured label sizes (the labels change only with the language). */
  private readonly labelSize = new Map<HTMLElement, [number, number]>();
  private labelFrame = 0;

  /** Places the site names on the next frame (camera moves come many per frame). */
  private queueLabels() {
    if (this.labelFrame) return;
    this.labelFrame = requestAnimationFrame(() => {
      this.labelFrame = 0;
      this.placeLabels();
    });
  }

  /**
   * Puts each site name on the first side of its frame where it overlaps no other name, no other frame, no panel and
   * stays on screen; a name with no such side is hidden and shows on hover or focus.
   */
  private placeLabels() {
    const m = this.map;
    if (!m) return;
    const live = this.markers.map(mk => mk.getElement()).filter(el => el.style.display !== 'none');
    if (!live.length) return;
    type Box = { x: number; y: number; w: number; h: number };
    const hit = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    const origin = m.getContainer().getBoundingClientRect();
    const hud: Box[] = ['.header__left', '.header__right', '.dock-wrap .dock', '.maplibregl-ctrl-top-right .maplibregl-ctrl']
      .flatMap(sel => Array.from(document.querySelectorAll(sel)))
      .map(e => e.getBoundingClientRect())
      .filter(r => r.width && r.height)
      .map(r => ({ x: r.left - origin.left - 4, y: r.top - origin.top - 4, w: r.width + 8, h: r.height + 8 }));
    const half = 13;
    const gap = 3;
    const pts = live.map(el => {
      const id = el.dataset['id'] as SiteId;
      const s = this.data.sites()[id]!;
      return m.project([(s.bbox[0] + s.bbox[2]) / 2, (s.bbox[1] + s.bbox[3]) / 2]);
    });
    const squares: Box[] = pts.map(p => ({ x: p.x - half, y: p.y - half, w: 2 * half, h: 2 * half }));
    // names keep clear of the (?) at Kaliningrad too
    if (this.helpMarker && this.helpMarker.getElement().style.display !== 'none') {
      const q = m.project(KALININGRAD_NOTE_AT);
      squares.push({ x: q.x - 12, y: q.y - 12, w: 24, h: 24 });
    }
    const placed: Box[] = [];
    const W = origin.width;
    const H = origin.height;
    live.forEach((el, i) => {
      const label = el.firstElementChild as HTMLElement;
      let size = this.labelSize.get(el);
      if (!size || !size[0]) {
        el.dataset['side'] = 'r';
        size = [label.offsetWidth, label.offsetHeight];
        this.labelSize.set(el, size);
      }
      const [w, h] = size;
      const p = pts[i];
      const id = el.dataset['id'] as SiteId;
      const sides = LABEL_SIDES[id] ?? ['t', 'r', 'l', 'b'];
      const box = (side: string): Box =>
        side === 'r'
          ? { x: p.x + half + gap, y: p.y - h / 2, w, h }
          : side === 'l'
            ? { x: p.x - half - gap - w, y: p.y - h / 2, w, h }
            : side === 't'
              ? { x: p.x - w / 2, y: p.y - half - gap - h, w, h }
              : { x: p.x - w / 2, y: p.y + half + gap, w, h };
      const fits = (b: Box) =>
        b.x >= 4 && b.y >= 4 && b.x + b.w <= W - 4 && b.y + b.h <= H - 4 &&
        !hud.some(o => hit(b, o)) && !placed.some(o => hit(b, o)) && !squares.some((o, j) => j !== i && hit(b, o));
      const side = sides.find(sd => fits(box(sd)));
      el.dataset['side'] = side ?? 'none';
      if (side) placed.push(box(side));
    });
  }
}
