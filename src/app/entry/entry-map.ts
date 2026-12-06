/**
 * The entry screen's map of the Baltic (tools/pipeline/entry_map.py): the sea's outline and centres of squares with
 * seagrass today (HOLAS 3) and before 2000 (GBIF), with charophytes (HOLAS 3), with seabed where seagrass has the
 * conditions to grow (the model), and the northern basins too fresh for it. Drawn twice, in ink on paper for Atlas and
 * in neon on a night ground for Midnight, each on its own canvas; the screen shows the two side by side. Each card of
 * the introduction picks a scene: which of these layers show, and which stand out.
 */
export interface EntryMapData {
  sea: [number, number][][];
  fresh: [number, number][][];
  now: [number, number][];
  doubt: [number, number][];
  then: [number, number][];
  chara: [number, number][];
  cond: [number, number][];
  /** Rough coastlines around the Baltic (North Sea, Scandinavia), as open lines: only to say where we are. */
  coast?: [number, number][][];
  /** Mean surface salinity (HELCOM) on a small Web Mercator grid: bytes = PSU × k, 0 = none, base64. */
  sal?: { w: number; h: number; box: [number, number, number, number]; k: number; d: string };
}

/** Where the map may sit, in CSS px from the edges of the screen. */
export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** The layers of a scene: 1 stands out, 0.25 stays faintly in the back, 0 is left out. */
export interface Scene {
  now: number;
  then: number;
  chara: number;
  cond: number;
  fresh: number;
  /** The faint coastlines around the Baltic (1 shows them): on the choice of look. */
  coast?: number;
  /** The sea's surface salinity as the ground of the map (1 shows it). */
  sal?: number;
  /** A ring around one place, with its name, e.g. Puck Bay. */
  ring?: { at: [number, number]; label: string };
  /** A name written on the map, e.g. over the too fresh north. */
  label?: { at: [number, number]; text: string };
  /** Lines of latitude across a stretch of sea, each with a name, e.g. the northernmost meadow. */
  limits?: { lat: number; from: number; to: number; text: string; kind: 'seen' | 'model'; above: boolean }[];
}

export const SCENE_ALL: Scene = { now: 1, then: 1, chara: 0, cond: 0, fresh: 0 };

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

/** Salinity colours (PSU → colour), pale and fresh to deep and salty; clipped at SAL_MAX. The scale on the screen reads the same stops. */
export const SAL_MAX = 20;
export const SAL_RAMP = {
  paper: [
    [0, '#f3f6fa'],
    [2, '#dbe8f3'],
    [4, '#bcd6ea'],
    [6, '#98c0e0'],
    [8, '#74a8d3'],
    [12, '#4f8cc3'],
    [20, '#2f6aa8']
  ],
  night: [
    [0, '#0a1624'],
    [2, '#0c2540'],
    [4, '#0f3558'],
    [6, '#144a7a'],
    [8, '#1b6094'],
    [12, '#2b82b2'],
    [20, '#43b3cf']
  ]
} as const;

/** The ramp as a CSS gradient from 0 to SAL_MAX PSU. */
export const salGradient = (ramp: readonly (readonly [number, string])[]) =>
  `linear-gradient(to right, ${ramp.map(([v, c]) => `${c} ${((100 * v) / SAL_MAX).toFixed(1)}%`).join(', ')})`;

const PAPER = {
  sea: '#dfe8f2',
  coast: 'rgba(64, 96, 136, 0.38)',
  then: '59, 125, 224',
  now: '0, 150, 118',
  doubt: 'rgba(0, 150, 118, 0.3)',
  chara: '106, 76, 226',
  cond: '0, 150, 118',
  around: '64, 96, 136',
  aroundAlpha: 0.34,
  fresh: 'rgba(196, 150, 84, 0.2)',
  freshLine: 'rgba(160, 112, 40, 0.55)',
  ink: '#1f2a3a',
  halo: 'rgba(245, 247, 251, 0.92)',
  ring: '#d37400'
};

const NIGHT = {
  sea: '#08121f',
  coast: 'rgba(88, 196, 255, 0.42)',
  coastGlow: 'rgba(56, 170, 255, 0.55)',
  then: '207, 230, 255',
  thenGlow: '64, 150, 255',
  now: '217, 255, 240',
  nowGlow: '24, 245, 170',
  doubt: 'rgba(24, 245, 170, 0.28)',
  chara: '228, 216, 255',
  charaGlow: '150, 110, 255',
  cond: '24, 245, 170',
  around: '88, 196, 255',
  aroundAlpha: 0.34,
  fresh: 'rgba(255, 186, 96, 0.09)',
  freshLine: 'rgba(255, 186, 96, 0.5)',
  ink: '#e8f1ff',
  halo: 'rgba(8, 18, 31, 0.9)',
  ring: '#ffb347'
};

export class EntryMap {
  private readonly sea: Float64Array[];
  private readonly fresh: Float64Array[];
  private readonly coast: Float64Array[];
  private readonly now: Float64Array;
  private readonly doubt: Float64Array;
  private readonly then: Float64Array;
  private readonly chara: Float64Array;
  private readonly cond: Float64Array;
  private readonly box: [number, number, number, number];
  private readonly sal: { paper: HTMLCanvasElement; night: HTMLCanvasElement; box: [number, number, number, number] } | null;

  constructor(
    d: EntryMapData,
    private readonly font: string
  ) {
    this.sea = d.sea.map(flat);
    this.fresh = (d.fresh ?? []).map(flat);
    this.coast = (d.coast ?? []).map(flat);
    this.now = flat(d.now);
    this.doubt = flat(d.doubt);
    this.then = flat(d.then);
    this.chara = flat(d.chara ?? []);
    this.cond = flat(d.cond ?? []);
    const b: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const r of this.sea)
      for (let i = 0; i < r.length; i += 2) {
        b[0] = Math.min(b[0], r[i]);
        b[1] = Math.min(b[1], r[i + 1]);
        b[2] = Math.max(b[2], r[i]);
        b[3] = Math.max(b[3], r[i + 1]);
      }
    this.box = b;
    this.sal = d.sal ? this.salinity(d.sal) : null;
  }

  /** The salinity grid painted once in each look's colours (the map only scales it). */
  private salinity(s: NonNullable<EntryMapData['sal']>) {
    const bytes = Uint8Array.from(atob(s.d), c => c.charCodeAt(0));
    const paint = (stops: readonly (readonly [number, string])[]) => {
      const ramp = document.createElement('canvas');
      ramp.width = 256;
      ramp.height = 1;
      const rg = ramp.getContext('2d')!;
      const grad = rg.createLinearGradient(0, 0, 256, 0);
      for (const [v, c] of stops) grad.addColorStop(v / SAL_MAX, c);
      rg.fillStyle = grad;
      rg.fillRect(0, 0, 256, 1);
      const lut = rg.getImageData(0, 0, 256, 1).data;
      const cv = document.createElement('canvas');
      cv.width = s.w;
      cv.height = s.h;
      const cx = cv.getContext('2d')!;
      const img = cx.createImageData(s.w, s.h);
      for (let i = 0; i < bytes.length; i++) {
        const j = Math.min(255, Math.round((bytes[i] / s.k / SAL_MAX) * 255)) * 4;
        img.data.set([lut[j], lut[j + 1], lut[j + 2], 255], i * 4);
      }
      cx.putImageData(img, 0, 0);
      return cv;
    };
    const [lon0, lat0, lon1, lat1] = s.box;
    return {
      paper: paint(SAL_RAMP.paper),
      night: paint(SAL_RAMP.night),
      box: [mercX(lon0), mercY(lat1), mercX(lon1), mercY(lat0)] as [number, number, number, number]
    };
  }

  /** The salinity ground, inside the sea's outline. */
  private ground(x: CanvasRenderingContext2D, f: Fit, sea: Path2D, look: 'paper' | 'night', a: number) {
    if (!a || !this.sal) return;
    const [x0, y0, x1, y1] = this.sal.box;
    x.save();
    x.clip(sea, 'evenodd');
    x.globalAlpha = a;
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = 'high';
    x.drawImage(this.sal[look], x0 * f.k + f.ox, y0 * f.k + f.oy, (x1 - x0) * f.k, (y1 - y0) * f.k);
    x.restore();
  }

  /** The map's width over its height. */
  get aspect() {
    const [x0, y0, x1, y1] = this.box;
    return (x1 - x0) / (y1 - y0);
  }

  /** Paper and night, both for a screen of w × h CSS px with the map inside the insets. */
  draw(paper: HTMLCanvasElement, night: HTMLCanvasElement, glow: HTMLCanvasElement, w: number, h: number, inset: Insets, scene = SCENE_ALL) {
    const f = this.fit(w, h, inset);
    // dots grow with the map, within limits
    const r = Math.min(2.6, Math.max(1.1, f.k / 7000));
    this.paper(this.ctx(paper, w, h), f, r, scene);
    this.night(this.ctx(night, w, h), this.ctx(glow, w, h), f, r, scene);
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

  private path(rings: Float64Array[], f: Fit) {
    const p = new Path2D();
    for (const r of rings) {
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

  private at(f: Fit, [lng, lat]: [number, number]): [number, number] {
    return [mercX(lng) * f.k + f.ox, mercY(lat) * f.k + f.oy];
  }

  /** The coasts around: thin lines that fade away from the Baltic, so they place it without competing with it. */
  private around(x: CanvasRenderingContext2D, f: Fit, c: typeof PAPER | typeof NIGHT, a: number) {
    if (!a || !this.coast.length) return;
    const [x0, y0, x1, y1] = this.box;
    const cx = ((x0 + x1) / 2) * f.k + f.ox;
    const cy = ((y0 + y1) / 2) * f.k + f.oy;
    const size = Math.max(x1 - x0, y1 - y0) * f.k;
    const fade = x.createRadialGradient(cx, cy, size * 0.35, cx, cy, size * 1.15);
    fade.addColorStop(0, `rgba(${c.around}, ${c.aroundAlpha * a})`);
    fade.addColorStop(1, `rgba(${c.around}, 0)`);
    x.strokeStyle = fade;
    x.lineWidth = 0.8;
    x.lineJoin = 'round';
    x.beginPath();
    for (const l of this.coast) {
      x.moveTo(l[0] * f.k + f.ox, l[1] * f.k + f.oy);
      for (let i = 2; i < l.length; i += 2) x.lineTo(l[i] * f.k + f.ox, l[i + 1] * f.k + f.oy);
    }
    x.stroke();
  }

  /** The fresh north: a tint with a dashed edge. */
  private freshArea(x: CanvasRenderingContext2D, f: Fit, fill: string, line: string, a: number) {
    if (!a || !this.fresh.length) return;
    const p = this.path(this.fresh, f);
    x.globalAlpha = a;
    x.fillStyle = fill;
    x.fill(p, 'evenodd');
    x.setLineDash([4, 3]);
    x.strokeStyle = line;
    x.lineWidth = 1;
    x.stroke(p);
    x.setLineDash([]);
    x.globalAlpha = 1;
  }

  /** Names and the ring, over everything, with a halo so they read on any ground. */
  private notes(x: CanvasRenderingContext2D, f: Fit, scene: Scene, c: typeof PAPER | typeof NIGHT) {
    x.font = `600 12px ${this.font}`;
    x.textBaseline = 'middle';
    x.lineJoin = 'round';
    const write = (text: string, px: number, py: number, align: CanvasTextAlign) => {
      x.textAlign = align;
      x.strokeStyle = c.halo;
      x.lineWidth = 4;
      x.strokeText(text, px, py);
      x.fillStyle = c.ink;
      x.fillText(text, px, py);
    };
    if (scene.ring) {
      const [px, py] = this.at(f, scene.ring.at);
      const rr = Math.max(9, f.k / 2600);
      x.strokeStyle = c.ring;
      x.lineWidth = 2;
      x.beginPath();
      x.arc(px, py, rr, 0, Math.PI * 2);
      x.stroke();
      write(scene.ring.label, px + rr + 6, py, 'left');
    }
    for (const l of scene.limits ?? []) {
      const [x0, y] = this.at(f, [l.from, l.lat]);
      const [x1] = this.at(f, [l.to, l.lat]);
      x.strokeStyle = l.kind === 'seen' ? c.ring : c.ink;
      x.lineWidth = 2;
      x.setLineDash(l.kind === 'seen' ? [] : [6, 4]);
      x.beginPath();
      x.moveTo(x0, y);
      x.lineTo(x1, y);
      x.stroke();
      x.setLineDash([]);
      write(l.text, (x0 + x1) / 2, y + (l.above ? -10 : 10), 'center');
    }
    if (scene.label) {
      const [px, py] = this.at(f, scene.label.at);
      write(scene.label.text, px, py, 'center');
    }
  }

  private paper(x: CanvasRenderingContext2D, f: Fit, r: number, s: Scene) {
    const sea = this.path(this.sea, f);
    this.around(x, f, PAPER, s.coast ?? 0);
    x.fillStyle = PAPER.sea;
    x.fill(sea, 'evenodd');
    this.ground(x, f, sea, 'paper', s.sal ?? 0);
    x.strokeStyle = PAPER.coast;
    x.lineWidth = 0.8;
    x.lineJoin = 'round';
    x.stroke(sea);
    this.freshArea(x, f, PAPER.fresh, PAPER.freshLine, s.fresh);
    if (s.cond) {
      x.fillStyle = `rgba(${PAPER.cond}, ${0.22 * s.cond})`;
      this.dots(x, this.cond, f, r * 1.6);
    }
    if (s.chara) {
      x.fillStyle = `rgba(${PAPER.chara}, ${0.7 * s.chara})`;
      this.dots(x, this.chara, f, r * 0.9);
    }
    if (s.then) {
      x.fillStyle = `rgba(${PAPER.then}, ${0.85 * s.then})`;
      this.dots(x, this.then, f, r * 0.95);
    }
    if (s.now) {
      if (s.now === 1) {
        x.fillStyle = PAPER.doubt;
        this.dots(x, this.doubt, f, r);
      }
      x.fillStyle = `rgba(${PAPER.now}, ${0.92 * s.now})`;
      this.dots(x, this.now, f, r);
    }
    this.notes(x, f, s, PAPER);
  }

  private night(x: CanvasRenderingContext2D, g: CanvasRenderingContext2D, f: Fit, r: number, s: Scene) {
    const sea = this.path(this.sea, f);
    this.around(x, f, NIGHT, s.coast ?? 0);
    x.fillStyle = NIGHT.sea;
    x.fill(sea, 'evenodd');
    this.ground(x, f, sea, 'night', s.sal ?? 0);
    x.strokeStyle = NIGHT.coast;
    x.lineWidth = 0.8;
    x.lineJoin = 'round';
    x.stroke(sea);
    this.freshArea(x, f, NIGHT.fresh, NIGHT.freshLine, s.fresh);
    if (s.cond) {
      x.fillStyle = `rgba(${NIGHT.cond}, ${0.16 * s.cond})`;
      this.dots(x, this.cond, f, r * 1.6);
    }
    if (s.now === 1) {
      x.fillStyle = NIGHT.doubt;
      this.dots(x, this.doubt, f, r);
    }
    const plain: [number, Float64Array, string, number][] = [
      [s.chara, this.chara, NIGHT.chara, 0.75],
      [s.then, this.then, NIGHT.then, 0.7],
      [s.now, this.now, NIGHT.now, 0.8]
    ];
    for (const [a, pts, rgb, k] of plain) {
      if (!a) continue;
      x.fillStyle = `rgba(${rgb}, ${a})`;
      this.dots(x, pts, f, r * k);
    }

    // the glow, on its own layer (it flickers on like a neon tube): the coast faintly, the layers that stand out brightly
    g.globalCompositeOperation = 'lighter';
    g.shadowColor = NIGHT.coastGlow;
    g.shadowBlur = 6;
    g.strokeStyle = NIGHT.coastGlow;
    g.lineWidth = 0.6;
    g.stroke(sea);
    const glowing: [number, Float64Array, string, number, number][] = [
      [s.chara, this.chara, NIGHT.charaGlow, 0.8, 5],
      [s.then, this.then, NIGHT.thenGlow, 0.9, 5],
      [s.now, this.now, NIGHT.nowGlow, 1, 6]
    ];
    for (const [a, pts, rgb, k, blur] of glowing) {
      if (a < 1) continue;
      g.shadowColor = `rgba(${rgb}, 0.95)`;
      g.shadowBlur = r * blur;
      g.fillStyle = `rgba(${rgb}, 0.95)`;
      this.dots(g, pts, f, r * k);
    }
    g.shadowBlur = 0;
    g.shadowColor = 'transparent';
    g.globalCompositeOperation = 'source-over';
    this.notes(g, f, s, NIGHT);
  }
}
