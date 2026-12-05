/**
 * The entry screen's map of the Baltic (tools/pipeline/entry_map.py): the sea's outline and the centres of the 5 km
 * squares with seagrass, today (HOLAS 3) and before 2000 (GBIF). Drawn twice: in ink on paper for Atlas and in neon
 * on a night ground for Midnight, each on its own canvas; the screen shows the two side by side.
 */
export interface EntryMapData {
  sea: [number, number][][];
  now: [number, number][];
  doubt: [number, number][];
  then: [number, number][];
}

/** Where the map may sit, in CSS px from the edges of the screen. */
export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** Web Mercator (0–1) to CSS px: x · k + ox. */
interface Fit {
  k: number;
  ox: number;
  oy: number;
}

const mercX = (lng: number) => (lng + 180) / 360;
const mercY = (lat: number) => (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;

const flat = (pts: [number, number][]) => {
  const a = new Float64Array(pts.length * 2);
  pts.forEach(([lng, lat], i) => {
    a[2 * i] = mercX(lng);
    a[2 * i + 1] = mercY(lat);
  });
  return a;
};

const PAPER = {
  sea: '#dfe8f2',
  coast: 'rgba(64, 96, 136, 0.38)',
  then: 'rgba(59, 125, 224, 0.7)',
  now: 'rgba(0, 150, 118, 0.92)',
  doubt: 'rgba(0, 150, 118, 0.3)'
};

const NIGHT = {
  sea: '#08121f',
  coast: 'rgba(88, 196, 255, 0.42)',
  coastGlow: 'rgba(56, 170, 255, 0.55)',
  then: '#cfe6ff',
  thenGlow: 'rgba(64, 150, 255, 0.95)',
  now: '#d9fff0',
  nowGlow: 'rgba(24, 245, 170, 0.95)',
  doubt: 'rgba(24, 245, 170, 0.28)'
};

export class EntryMap {
  private readonly sea: Float64Array[];
  private readonly now: Float64Array;
  private readonly doubt: Float64Array;
  private readonly then: Float64Array;
  private readonly box: [number, number, number, number];

  constructor(d: EntryMapData) {
    this.sea = d.sea.map(flat);
    this.now = flat(d.now);
    this.doubt = flat(d.doubt);
    this.then = flat(d.then);
    const b: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const r of this.sea)
      for (let i = 0; i < r.length; i += 2) {
        b[0] = Math.min(b[0], r[i]);
        b[1] = Math.min(b[1], r[i + 1]);
        b[2] = Math.max(b[2], r[i]);
        b[3] = Math.max(b[3], r[i + 1]);
      }
    this.box = b;
  }

  /** The map's width over its height. */
  get aspect() {
    const [x0, y0, x1, y1] = this.box;
    return (x1 - x0) / (y1 - y0);
  }

  /** Paper and night, both for a screen of w × h CSS px with the map inside the insets. */
  draw(paper: HTMLCanvasElement, night: HTMLCanvasElement, glow: HTMLCanvasElement, w: number, h: number, inset: Insets) {
    const f = this.fit(w, h, inset);
    // dots grow with the map, within limits
    const r = Math.min(2.6, Math.max(1.1, f.k / 7000));
    this.paper(this.ctx(paper, w, h), f, r);
    this.night(this.ctx(night, w, h), this.ctx(glow, w, h), f, r);
  }

  private fit(w: number, h: number, inset: Insets): Fit {
    const [x0, y0, x1, y1] = this.box;
    const aw = Math.max(40, w - inset.left - inset.right);
    const ah = Math.max(40, h - inset.top - inset.bottom);
    const k = Math.min(aw / (x1 - x0), ah / (y1 - y0));
    return {
      k,
      ox: inset.left + (aw - (x1 - x0) * k) / 2 - x0 * k,
      oy: inset.top + (ah - (y1 - y0) * k) / 2 - y0 * k
    };
  }

  private ctx(cv: HTMLCanvasElement, w: number, h: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    const x = cv.getContext('2d')!;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, w, h);
    return x;
  }

  private seaPath(f: Fit) {
    const p = new Path2D();
    for (const r of this.sea) {
      p.moveTo(r[0] * f.k + f.ox, r[1] * f.k + f.oy);
      for (let i = 2; i < r.length; i += 2) p.lineTo(r[i] * f.k + f.ox, r[i + 1] * f.k + f.oy);
      p.closePath();
    }
    return p;
  }

  private dots(x: CanvasRenderingContext2D, pts: Float64Array, f: Fit, r: number) {
    x.beginPath();
    for (let i = 0; i < pts.length; i += 2) {
      const px = pts[i] * f.k + f.ox;
      const py = pts[i + 1] * f.k + f.oy;
      x.moveTo(px + r, py);
      x.arc(px, py, r, 0, Math.PI * 2);
    }
    x.fill();
  }

  private paper(x: CanvasRenderingContext2D, f: Fit, r: number) {
    const sea = this.seaPath(f);
    x.fillStyle = PAPER.sea;
    x.fill(sea, 'evenodd');
    x.strokeStyle = PAPER.coast;
    x.lineWidth = 0.8;
    x.lineJoin = 'round';
    x.stroke(sea);
    x.fillStyle = PAPER.then;
    this.dots(x, this.then, f, r * 0.8);
    x.fillStyle = PAPER.doubt;
    this.dots(x, this.doubt, f, r);
    x.fillStyle = PAPER.now;
    this.dots(x, this.now, f, r);
  }

  private night(x: CanvasRenderingContext2D, g: CanvasRenderingContext2D, f: Fit, r: number) {
    const sea = this.seaPath(f);
    x.fillStyle = NIGHT.sea;
    x.fill(sea, 'evenodd');
    x.strokeStyle = NIGHT.coast;
    x.lineWidth = 0.8;
    x.lineJoin = 'round';
    x.stroke(sea);
    x.fillStyle = NIGHT.doubt;
    this.dots(x, this.doubt, f, r);
    x.fillStyle = NIGHT.then;
    this.dots(x, this.then, f, r * 0.7);
    x.fillStyle = NIGHT.now;
    this.dots(x, this.now, f, r * 0.8);

    // the glow, on its own layer (it flickers on like a neon tube): the coast faintly, the meadows brightly
    g.globalCompositeOperation = 'lighter';
    g.shadowColor = NIGHT.coastGlow;
    g.shadowBlur = 6;
    g.strokeStyle = NIGHT.coastGlow;
    g.lineWidth = 0.6;
    g.stroke(sea);
    g.shadowColor = NIGHT.thenGlow;
    g.shadowBlur = r * 5;
    g.fillStyle = NIGHT.thenGlow;
    this.dots(g, this.then, f, r * 0.9);
    g.shadowColor = NIGHT.nowGlow;
    g.shadowBlur = r * 6;
    g.fillStyle = NIGHT.nowGlow;
    this.dots(g, this.now, f, r);
    g.shadowBlur = 0;
    g.shadowColor = 'transparent';
  }
}
