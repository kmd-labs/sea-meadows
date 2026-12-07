import { Renderer, View, mercX, mercY } from '../map/compare-overlay';

export interface Feature {
  type: 'Feature';
  properties: Record<string, any>;
  geometry: { type: string; coordinates: any };
}
export interface FeatureCollection {
  type: 'FeatureCollection';
  features: Feature[];
  [k: string]: unknown;
}

// ── Squares (HELCOM 5 km grid) ───────────────────────────────────────────────

export interface SquareStyle {
  color: string;
  fill: number;
  line: number;
  /** Fill and line opacity of squares flagged `doubtful` (water too fresh for seagrass). */
  faintFill: number;
  faintLine: number;
}

interface Square {
  rings: Float64Array[];
  faint: boolean;
  bbox: [number, number, number, number];
  f: Feature;
}

/** Rings of a (Multi)Polygon in Mercator units, flattened as x0, y0, x1, y1, … */
function mercRings(g: Feature['geometry'], bbox: [number, number, number, number]): Float64Array[] {
  const polys: number[][][][] = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  return polys.flatMap(p =>
    p.map(ring => {
      const a = new Float64Array(ring.length * 2);
      ring.forEach(([lng, lat], i) => {
        const x = mercX(lng);
        const y = mercY(lat);
        a[2 * i] = x;
        a[2 * i + 1] = y;
        if (x < bbox[0]) bbox[0] = x;
        if (y < bbox[1]) bbox[1] = y;
        if (x > bbox[2]) bbox[2] = x;
        if (y > bbox[3]) bbox[3] = y;
      });
      return a;
    })
  );
}

function inRings(rings: Float64Array[], x: number, y: number) {
  let inside = false;
  for (const r of rings) {
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const xi = r[i], yi = r[i + 1], xj = r[j], yj = r[j + 1];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
  }
  return inside;
}

export class SquaresRenderer implements Renderer {
  private readonly squares: Square[];

  constructor(
    fc: FeatureCollection,
    private readonly style: SquareStyle,
    keep?: (f: Feature) => boolean
  ) {
    this.squares = fc.features
      .filter(f => !keep || keep(f))
      .map(f => {
        const bbox: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
        const rings = mercRings(f.geometry, bbox);
        return { rings, faint: f.properties['doubtful'] === true, bbox, f };
      });
  }

  get count() {
    return this.squares.length;
  }

  draw(ctx: CanvasRenderingContext2D, v: View) {
    const { world, ox, oy, box } = v;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1;
    ctx.strokeStyle = ctx.fillStyle = this.style.color;
    for (const faint of [true, false]) {
      ctx.beginPath();
      for (const sq of this.squares) {
        if (sq.faint !== faint) continue;
        const b = sq.bbox;
        if (b[2] < box[0] || b[0] > box[2] || b[3] < box[1] || b[1] > box[3]) continue;
        for (const r of sq.rings) {
          ctx.moveTo(r[0] * world + ox, r[1] * world + oy);
          for (let i = 2; i < r.length; i += 2) ctx.lineTo(r[i] * world + ox, r[i + 1] * world + oy);
          ctx.closePath();
        }
      }
      ctx.globalAlpha = faint ? this.style.faintFill : this.style.fill;
      ctx.fill('evenodd');
      ctx.globalAlpha = faint ? this.style.faintLine : this.style.line;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  /** The square under a screen point. */
  hit(px: number, py: number, v: View): Feature | null {
    const x = (px - v.ox) / v.world;
    const y = (py - v.oy) / v.world;
    return this.at(x, y);
  }

  /** The square containing a point given in Mercator units. */
  at(x: number, y: number): Feature | null {
    for (const sq of this.squares) {
      const b = sq.bbox;
      if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue;
      if (inRings(sq.rings, x, y)) return sq.f;
    }
    return null;
  }
}

// ── Points, clustered ────────────────────────────────────────────────────────

export interface PointStyle {
  kind: 'occurrence' | 'cover';
  color: string;
  font: string;
  /** Text colour on cluster discs. */
  ink: string;
  /** Outline of discs, against the basemap. */
  halo: string;
}

/** Classes of eelgrass cover (% of soft bottom), upper bounds; the first class (0 %) is drawn hollow. */
export const COVER_CLASSES = [0, 10, 25, 50, 75, 100] as const;
export const COVER_COLORS = ['#ffffff', '#cfe8c9', '#93cc8a', '#55a95a', '#287f3c', '#0b5228'] as const;
export const coverClass = (c: number) => COVER_CLASSES.findIndex(u => c <= u);

export interface Cluster {
  x: number;
  y: number;
  r: number;
  members: Feature[];
}

/** Below this zoom points are grouped on a grid of world cells (stable while panning); above it every record shows. */
const CLUSTER_MAX_ZOOM = 10.5;
const CELL_PX = 46;

export class PointsRenderer implements Renderer {
  private readonly pts: { x: number; y: number; f: Feature }[];
  private clusters: Cluster[] = [];

  constructor(
    fc: FeatureCollection,
    private readonly style: PointStyle,
    keep?: (f: Feature) => boolean
  ) {
    this.pts = fc.features
      .filter(f => f.geometry?.type === 'Point' && (!keep || keep(f)))
      .map(f => ({ x: mercX(f.geometry.coordinates[0]), y: mercY(f.geometry.coordinates[1]), f }));
  }

  get count() {
    return this.pts.length;
  }

  draw(ctx: CanvasRenderingContext2D, v: View) {
    const { world, ox, oy, box } = v;
    const pad = 30 / world;
    const cells = new Map<string, { sx: number; sy: number; members: Feature[] }>();
    const grouped = v.zoom < CLUSTER_MAX_ZOOM;
    let i = 0;
    for (const p of this.pts) {
      if (p.x < box[0] - pad || p.x > box[2] + pad || p.y < box[1] - pad || p.y > box[3] + pad) continue;
      const wx = p.x * world;
      const wy = p.y * world;
      const key = grouped ? `${Math.floor(wx / CELL_PX)}|${Math.floor(wy / CELL_PX)}` : String(i++);
      const c = cells.get(key);
      if (c) {
        c.sx += wx;
        c.sy += wy;
        c.members.push(p.f);
      } else cells.set(key, { sx: wx, sy: wy, members: [p.f] });
    }
    this.clusters = [...cells.values()].map(c => {
      const n = c.members.length;
      return { x: c.sx / n + ox, y: c.sy / n + oy, r: n === 1 ? 4.5 : Math.min(19, 7.5 + 2.8 * Math.log2(n)), members: c.members };
    });
    // small first, so large clusters stay readable on top
    this.clusters.sort((a, b) => a.members.length - b.members.length);
    ctx.font = `600 10.5px ${this.style.font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const c of this.clusters) {
      const n = c.members.length;
      let fill = this.style.color;
      let hollow = false;
      if (this.style.kind === 'cover') {
        const mean = c.members.reduce((a, f) => a + Number(f.properties['cover'] ?? 0), 0) / n;
        const k = coverClass(mean);
        fill = COVER_COLORS[Math.max(0, k)];
        hollow = k === 0;
      }
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.globalAlpha = n === 1 ? 0.95 : 0.85;
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.lineWidth = n === 1 ? 1.2 : 1.5;
      ctx.strokeStyle = hollow ? '#5b6b7a' : this.style.halo;
      ctx.stroke();
      if (n > 1) {
        ctx.fillStyle = this.style.kind === 'cover' && coverClass(Number(c.members[0].properties['cover'])) < 3 ? '#14301b' : this.style.ink;
        ctx.fillText(n > 999 ? `${Math.round(n / 100) / 10}k` : String(n), c.x, c.y + 0.5);
      }
    }
  }

  /** The cluster (or single record) under a screen point, as last drawn. */
  hit(px: number, py: number): Cluster | null {
    let best: Cluster | null = null;
    let bd = Infinity;
    for (const c of this.clusters) {
      const d = Math.hypot(c.x - px, c.y - py);
      if (d <= c.r + 5 && d < bd) {
        best = c;
        bd = d;
      }
    }
    return best;
  }

  /** Records within `km` of a point (great-circle distance). */
  near(lng: number, lat: number, km: number): Feature[] {
    const R = 6371;
    const rad = Math.PI / 180;
    return this.pts
      .map(p => p.f)
      .filter(f => {
        const [x, y] = f.geometry.coordinates;
        const dLat = (y - lat) * rad;
        const dLng = (x - lng) * rad;
        const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat * rad) * Math.cos(y * rad) * Math.sin(dLng / 2) ** 2;
        return 2 * R * Math.asin(Math.sqrt(a)) <= km;
      });
  }
}

// ── WMS images (EMODnet) ─────────────────────────────────────────────────────

export interface WmsConfig {
  url: string;
  layers: string;
  styles?: string;
  cql?: string;
  opacity: number;
}

export type LoadState = 'loading' | 'ready' | 'error';

const R_EARTH = 6378137;
const toMetersX = (x: number) => (2 * x - 1) * Math.PI * R_EARTH;
const toMetersY = (y: number) => (1 - 2 * y) * Math.PI * R_EARTH;

/**
 * A WMS layer as one image of the current view, requested a moment after the camera stops; while it moves the last
 * image is drawn scaled and shifted to where it belongs. Only the newest answer is kept.
 */
export class WmsRenderer implements Renderer {
  private img: HTMLImageElement | null = null;
  private imgBox: [number, number, number, number] | null = null;
  private wanted = '';
  private seq = 0;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private redraw: () => void = () => undefined;
  private disposed = false;

  constructor(
    private readonly cfg: WmsConfig,
    private readonly onState: (s: LoadState) => void
  ) {}

  attach(redraw: () => void) {
    this.redraw = redraw;
  }

  dispose() {
    this.disposed = true;
    if (this.timer) clearTimeout(this.timer);
  }

  /** Requests the current view again (after an error). */
  retry() {
    this.wanted = '';
    this.redraw();
  }

  draw(ctx: CanvasRenderingContext2D, v: View) {
    if (this.img && this.imgBox) {
      const [x0, y0, x1, y1] = this.imgBox;
      ctx.globalAlpha = this.cfg.opacity;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(this.img, x0 * v.world + v.ox, y0 * v.world + v.oy, (x1 - x0) * v.world, (y1 - y0) * v.world);
      ctx.globalAlpha = 1;
    }
    const key = `${v.box.map(b => b.toFixed(7)).join(',')}|${v.w}|${v.h}`;
    if (key === this.wanted) return;
    this.wanted = key;
    if (this.timer) clearTimeout(this.timer);
    const box = [...v.box] as [number, number, number, number];
    const scale = Math.min(v.dpr, 1.5);
    const W = Math.min(2048, Math.round(v.w * scale));
    const H = Math.min(2048, Math.round(v.h * scale));
    this.timer = setTimeout(() => this.fetch(box, W, H), 280);
  }

  private fetch(box: [number, number, number, number], W: number, H: number) {
    if (this.disposed) return;
    const id = ++this.seq;
    const p = new URLSearchParams({
      SERVICE: 'WMS',
      VERSION: '1.3.0',
      REQUEST: 'GetMap',
      LAYERS: this.cfg.layers,
      STYLES: this.cfg.styles ?? '',
      CRS: 'EPSG:3857',
      BBOX: [toMetersX(box[0]), toMetersY(box[3]), toMetersX(box[2]), toMetersY(box[1])].map(n => n.toFixed(2)).join(','),
      WIDTH: String(W),
      HEIGHT: String(H),
      FORMAT: 'image/png',
      TRANSPARENT: 'TRUE'
    });
    if (this.cfg.cql) p.set('CQL_FILTER', this.cfg.cql);
    const img = new Image();
    img.decoding = 'async';
    this.onState('loading');
    img.onload = () => {
      if (this.disposed || id !== this.seq) return;
      this.img = img;
      this.imgBox = box;
      this.onState('ready');
      this.redraw();
    };
    // a service exception comes back as XML, which fails to decode as an image
    img.onerror = () => {
      if (this.disposed || id !== this.seq) return;
      this.onState('error');
    };
    img.src = `${this.cfg.url}?${p}`;
  }
}

/** Point-in-polygon for a [lng, lat] point and a GeoJSON (Multi)Polygon, in degrees (fine for sub-basins). */
export function inGeometry(g: Feature['geometry'], lng: number, lat: number): boolean {
  const polys: number[][][][] = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
  for (const poly of polys) {
    let inside = false;
    for (const ring of poly) {
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i];
        const [xj, yj] = ring[j];
        if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
      }
    }
    if (inside) return true;
  }
  return false;
}

/** Centre of a feature's bounding box, [lng, lat]. */
export function centerOf(f: Feature): [number, number] {
  if (f.geometry.type === 'Point') return f.geometry.coordinates;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const walk = (c: any) => {
    if (typeof c[0] === 'number') {
      if (c[0] < x0) x0 = c[0];
      if (c[0] > x1) x1 = c[0];
      if (c[1] < y0) y0 = c[1];
      if (c[1] > y1) y1 = c[1];
    } else c.forEach(walk);
  };
  walk(f.geometry.coordinates);
  return [(x0 + x1) / 2, (y0 + y1) / 2];
}

/** Bounds of a feature, [[w, s], [e, n]]. */
export function boundsOf(f: Feature): [[number, number], [number, number]] {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const walk = (c: any) => {
    if (typeof c[0] === 'number') {
      x0 = Math.min(x0, c[0]);
      x1 = Math.max(x1, c[0]);
      y0 = Math.min(y0, c[1]);
      y1 = Math.max(y1, c[1]);
    } else c.forEach(walk);
  };
  walk(f.geometry.coordinates);
  return [
    [x0, y0],
    [x1, y1]
  ];
}
