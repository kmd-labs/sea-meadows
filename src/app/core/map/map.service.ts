import { Injectable, NgZone, effect, inject, untracked } from '@angular/core';
import {
  AttributionControl,
  ImageSource,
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
import { ThemeService } from '@kmd/design-system';
import { AppState } from '../state/app.state';
import { DataService, SITE_IDS, assetUrl } from '../data/data.service';
import { SiteId } from '../data/data.types';
import { I18nService } from '../i18n/i18n.service';

/** MapLibre 6 resolves its worker next to `import.meta.url`; the bundle copies it here (angular.json). */
const WORKER_ASSET_PATH = 'assets/maplibre/maplibre-gl-worker.mjs';
const BALTIC_BOUNDS: LngLatBoundsLike = [
  [9.0, 53.4],
  [30.5, 66.0]
];

/** Map colours that the categorical palette (validated with the dataviz validator) and the legend share. */
export const MAP_COLORS = {
  sav: '#00b894',
  rooted: '#008a17',
  hard: '#968c78',
  holasZostera: '#ee7fac',
  holasCharophytes: '#6a4ce2',
  /** Zostera noltei records (GBIF): same hue family as Zostera marina, darker, drawn as points */
  noltei: '#b5179e',
  /** then and now: records before 2000 (left of the divider); the right side is HOLAS 3 in holasZostera pink */
  then: '#3b7de0',
  gain: '#257de0',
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
  shadow: 'rgba(20, 40, 70, 0.35)',
  highlight: 'rgba(255, 255, 255, 0.4)'
};

const DARK: Basemap = {
  land: '#1d2533',
  d0: '#28425e',
  d4: '#21384f',
  d10: '#1b2f45',
  d20: '#16273a',
  d60: '#111f30',
  d250: '#0c1726',
  subbasin: 'rgba(200, 215, 235, 0.45)',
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
  private map?: MlMap;
  private loaded = false;
  private markers: Marker[] = [];
  private onSubbasin?: (sid: number) => void;
  private onReady?: () => void;

  constructor() {
    effect(() => {
      const dark = this.theme.mode() === 'dark';
      untracked(() => this.applyTheme(dark));
    });
    effect(() => {
      this.state.view();
      this.state.balticLayers();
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
      untracked(() => this.updateSiteImages());
    });
    effect(() => {
      this.i18n.lang();
      untracked(() => this.updateMarkers());
    });
    effect(() => {
      this.state.compareX();
      this.state.balticLayers();
      untracked(() => this.updateCompare());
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
        bounds: BALTIC_BOUNDS,
        fitBoundsOptions: { padding: this.padding() },
        minZoom: 3.5,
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
        this.applyVisibility();
        this.updateSiteImages();
        this.updateMarkers();
        this.fly(this.state.view(), this.state.site(), true);
        this.map!.on('move', () => this.updateCompare());
        this.map!.once('idle', () => this.zone.run(() => this.onReady?.()));
      });
    });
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
    this.map.setPaintProperty('subbasins-line', 'line-color', c.subbasin);
  }

  private addDataLayers() {
    const m = this.map!;
    const c = this.theme.mode() === 'dark' ? DARK : LIGHT;
    m.addSource('potential', {
      type: 'raster',
      url: 'pmtiles://' + assetUrl('assets/data/baltic/potential.pmtiles'),
      tileSize: 256,
      attribution: 'HELCOM (Protect Baltic predictors, HOLAS 3, sub-basins 2022)'
    });
    m.addLayer({ id: 'potential', type: 'raster', source: 'potential', paint: { 'raster-resampling': 'nearest', 'raster-opacity': 0.92 } });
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
    m.addLayer({ id: 'holas-zostera-fill', type: 'fill', source: 'holas-zostera', paint: { 'fill-color': MAP_COLORS.holasZostera, 'fill-opacity': ['case', doubt, 0.03, 0.12] } });
    m.addLayer({ id: 'holas-zostera-line', type: 'line', source: 'holas-zostera', filter: ['!', doubt], paint: { 'line-color': MAP_COLORS.holasZostera, 'line-width': 1.4 } });
    m.addLayer({
      id: 'holas-zostera-doubt',
      type: 'line',
      source: 'holas-zostera',
      filter: doubt,
      paint: { 'line-color': MAP_COLORS.holasZostera, 'line-width': 1.2, 'line-opacity': 0.55, 'line-dasharray': [1.5, 1.5] }
    });
    m.addSource('holas-charophytes', { type: 'geojson', data: assetUrl('assets/data/baltic/holas_charophytes.geojson') });
    m.addLayer({ id: 'holas-charophytes-fill', type: 'fill', source: 'holas-charophytes', paint: { 'fill-color': MAP_COLORS.holasCharophytes, 'fill-opacity': 0.1 } });
    m.addLayer({ id: 'holas-charophytes-line', type: 'line', source: 'holas-charophytes', paint: { 'line-color': MAP_COLORS.holasCharophytes, 'line-width': 1.4, 'line-dasharray': [2, 1.5] } });

    // then and now: both as squares of the HELCOM 5 km grid; the divider splits them by the longitude of each square's centre
    m.addSource('zostera-then', { type: 'geojson', data: assetUrl('assets/data/baltic/zostera_then.geojson'), attribution: 'GBIF.org (Zostera marina, CC0 / CC BY 4.0)' });
    m.addLayer({ id: 'zostera-then-fill', type: 'fill', source: 'zostera-then', layout: { visibility: 'none' }, paint: { 'fill-color': MAP_COLORS.then, 'fill-opacity': 0.55 } });
    m.addLayer({ id: 'zostera-then-line', type: 'line', source: 'zostera-then', layout: { visibility: 'none' }, paint: { 'line-color': MAP_COLORS.then, 'line-width': 1 } });
    m.addSource('zostera-now', { type: 'geojson', data: assetUrl('assets/data/baltic/zostera_now.geojson') });
    m.addLayer({ id: 'zostera-now-fill', type: 'fill', source: 'zostera-now', layout: { visibility: 'none' }, paint: { 'fill-color': MAP_COLORS.holasZostera, 'fill-opacity': ['case', doubt, 0.15, 0.6] } });
    m.addLayer({ id: 'zostera-now-line', type: 'line', source: 'zostera-now', layout: { visibility: 'none' }, paint: { 'line-color': MAP_COLORS.holasZostera, 'line-width': 1, 'line-opacity': ['case', doubt, 0.45, 1] } });

    // polygons only for clicking; the drawn lines are the sea borders between sub-basins (none along coasts)
    m.addSource('subbasins', { type: 'geojson', data: assetUrl('assets/data/baltic/subbasins.geojson') });
    m.addLayer({ id: 'subbasins-fill', type: 'fill', source: 'subbasins', paint: { 'fill-color': '#000', 'fill-opacity': 0 } });
    m.addSource('subbasin-borders', { type: 'geojson', data: assetUrl('assets/data/baltic/subbasin_borders.geojson') });
    m.addLayer({ id: 'subbasins-line', type: 'line', source: 'subbasin-borders', paint: { 'line-color': c.subbasin, 'line-width': 1.2, 'line-dasharray': [3, 2] } });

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

    m.addSource('noltei', { type: 'geojson', data: assetUrl('assets/data/baltic/zostera_noltei.geojson'), attribution: 'GBIF.org (Zostera noltei, CC0 / CC BY 4.0)' });
    m.addLayer({
      id: 'noltei',
      type: 'circle',
      source: 'noltei',
      paint: {
        'circle-color': MAP_COLORS.noltei,
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 4, 2.5, 9, 4.5, 13, 6],
        'circle-stroke-color': '#ffffff',
        'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 4, 0.5, 9, 1.2]
      }
    });

    m.on('click', 'frames-fill', (e: MapMouseEvent & { features?: any[] }) => {
      if (this.state.view() !== 'baltic') return;
      const id = e.features?.[0]?.properties?.id as SiteId | undefined;
      if (id) this.zone.run(() => this.state.openSite(id));
    });
    m.on('click', 'subbasins-fill', (e: MapMouseEvent & { features?: any[] }) => {
      if (this.state.view() !== 'baltic') return;
      if (m.queryRenderedFeatures(e.point, { layers: ['frames-fill'] }).length) return;
      const sid = Number(e.features?.[0]?.properties?.sid);
      if (sid && this.onSubbasin) this.zone.run(() => this.onSubbasin!(sid));
    });
    for (const layer of ['frames-fill', 'subbasins-fill']) {
      m.on('mouseenter', layer, () => (m.getCanvas().style.cursor = 'pointer'));
      m.on('mouseleave', layer, () => (m.getCanvas().style.cursor = ''));
    }
  }

  private setVis(id: string, on: boolean) {
    if (this.map?.getLayer(id)) this.map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none');
  }

  private applyVisibility() {
    if (!this.map || !this.loaded) return;
    const baltic = this.state.view() === 'baltic';
    const l = this.state.balticLayers();
    this.setVis('potential', baltic && l.potential);
    this.setVis('s2-visible', baltic && l.s2Visible);
    this.setVis('clarity-gain', baltic && l.clarity);
    this.setVis('holas-zostera-fill', baltic && l.holasZostera);
    this.setVis('holas-zostera-line', baltic && l.holasZostera);
    this.setVis('holas-zostera-doubt', baltic && l.holasZostera);
    for (const id of ['zostera-then-fill', 'zostera-then-line', 'zostera-now-fill', 'zostera-now-line']) this.setVis(id, baltic && l.compare);
    this.setVis('noltei', l.noltei && this.state.view() !== 'numbers');
    this.setVis('holas-charophytes-fill', baltic && l.holasCharophytes);
    this.setVis('holas-charophytes-line', baltic && l.holasCharophytes);
    this.setVis('subbasins-line', baltic && l.subbasins);
    this.setVis('subbasins-fill', baltic && l.subbasins);
    this.setVis('frames-fill', baltic && l.frames);
    this.setVis('frames-line', !baltic || l.frames);
    this.markers.forEach(mk => (mk.getElement().style.display = baltic && l.frames ? '' : 'none'));
  }

  /** Splits the then-and-now layers at the meridian under the divider (no rotation or pitch, so it is a meridian). */
  private updateCompare() {
    const m = this.map;
    if (!m || !this.loaded || !this.state.balticLayers().compare) return;
    const canvas = m.getCanvas();
    const lng = m.unproject([this.state.compareX() * canvas.clientWidth, canvas.clientHeight / 2]).lng;
    const left: any = ['<', ['get', 'cx'], lng];
    const right: any = ['>=', ['get', 'cx'], lng];
    m.setFilter('zostera-then-fill', left);
    m.setFilter('zostera-then-line', left);
    m.setFilter('zostera-now-fill', right);
    m.setFilter('zostera-now-line', right);
  }

  /** Refit the current view after the dock changed height (details panel opened or closed). */
  refit() {
    this.fly(this.state.view(), this.state.site());
  }

  private fly(view: string, site: SiteId, instant = false) {
    if (!this.map || !this.loaded || view === 'numbers') return;
    const opts = { padding: this.padding(), duration: instant ? 0 : 1400 };
    if (view === 'baltic') {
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
    const rgb = s.assets.rgb[y];
    const layer = this.state.siteLayer();
    let ovl: string | undefined;
    if (layer === 'cls') ovl = s.assets.cls[y];
    if (layer === 'chg') ovl = s.assets.chg[`${+y - 1}-${y}`];
    if (layer === 'periods') ovl = s.assets.periods;
    const rgbSrc = this.map.getSource('site-rgb') as ImageSource;
    const ovlSrc = this.map.getSource('site-ovl') as ImageSource;
    if (rgb) rgbSrc.updateImage({ url: this.data.siteAsset(id, rgb), coordinates: s.corners });
    if (ovl) ovlSrc.updateImage({ url: this.data.siteAsset(id, ovl), coordinates: s.corners });
    this.setVis('site-rgb', sites && !!rgb);
    this.setVis('site-ovl', sites && !!ovl && layer !== 'rgb');
    this.map.setPaintProperty('site-ovl', 'raster-opacity', layer === 'periods' ? 0.95 : 0.9);
  }

  private updateMarkers() {
    if (!this.map || !this.loaded) return;
    this.markers.forEach(m => m.remove());
    const lang = this.i18n.lang();
    this.markers = SITE_IDS.map(id => {
      const s = this.data.sites()[id]!;
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'site-marker';
      el.textContent = s.name[lang];
      el.addEventListener('click', () => this.zone.run(() => this.state.openSite(id)));
      // the western frames sit close together: their labels go to different sides of the frame
      const [w, so, e, n] = s.bbox;
      const place: Record<string, { anchor: 'bottom' | 'top' | 'left' | 'right' | 'bottom-right'; at: [number, number]; offset: [number, number] }> = {
        horsens: { anchor: 'right', at: [w, (so + n) / 2], offset: [-6, 0] },
        laeso: { anchor: 'right', at: [w, (so + n) / 2], offset: [-6, 0] },
        oresund: { anchor: 'left', at: [e, (so + n) / 2], offset: [6, 0] },
        falsterbo: { anchor: 'top', at: [(w + e) / 2, so], offset: [0, 4] },
        fehmarn: { anchor: 'top', at: [(w + e) / 2, so], offset: [0, 4] }
      };
      const p = place[id] ?? { anchor: 'bottom', at: [(w + e) / 2, n], offset: [0, -4] };
      return new Marker({ element: el, anchor: p.anchor, offset: p.offset }).setLngLat(p.at).addTo(this.map!);
    });
    this.applyVisibility();
  }
}
