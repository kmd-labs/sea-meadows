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
  /** Names written on the map, e.g. over the too fresh north and the too fresh eastern Gulf of Finland. */
  labels?: { at: [number, number]; text: string }[];
  /** Lines across a stretch of sea, each with a name: the northernmost meadow (a line of latitude) and the
   * easternmost one in the Gulf of Finland (a meridian). */
  limits?: Limit[];
  /** Zooms the map to this box (west, south, east, north, in degrees) inside the map's place on the screen; the edges
   * fade, so the zoom reads as a closer look rather than a crop. */
  focus?: [number, number, number, number];
  /** HELCOM sub-basins by status: the named ones (e.g. chlorophyll in good status) tinted, the rest hatched. */
  status?: { good: string[] };
  /** Numbered pins, e.g. the restoration projects of the card's list. */
  pins?: { at: [number, number]; n: string }[];
  /** A figure drawn in the map's place and in its look, instead of the map: grids of the map's squares. */
  viz?: Viz;
  /** A sketch of the broad-nosed pipefish in the map's place, with its labels. */
  fish?: { snout: string; rings: string; fin: string; pouch: string; caption: string };
  /** Europe instead of the Baltic: the squares with records of seagrass beds (EMODnet), with a legend and a note. */
  europe?: { legend: string; note: string };
}

/** Seagrass along Europe's coasts (assets/data/europe_seagrass.json, tools/pipeline/europe_seagrass.mjs): km from the
 * south-west corner of an EPSG:3035 box; cells are [column, row] of cellKm squares, land rings are [x, y] points. */
export interface EuropeData {
  size: [number, number];
  cellKm: number;
  cells: [number, number][];
  land: [number, number][][];
}

/** Grids of squares, the map's own unit, side by side: each lights `cells` squares (and `half` more, faintly, for a
 * range), out of `total` when given. Tone: `then` (the past, as the records before 2000) or `now` (as today's meadows). */
export interface Viz {
  items: { label: string; cells: number; half?: number; total?: number; cols: number; tone: 'then' | 'now' }[];
  note: string;
}

/** HELCOM sub-basins (assets/data/baltic/subbasins.geojson), by name. */
export interface SubbasinShapes {
  features: { properties: { name: string }; geometry: { type: string; coordinates: any } }[];
}

/** A line of latitude (lat, from and to as longitudes) or a meridian (lon, from and to as latitudes). The name sits
 * above or below a parallel, and beyond the north (above) or south end of a meridian. */
export type Limit = { text: string; kind: 'seen' | 'model'; above: boolean } & (
  | { lat: number; from: number; to: number }
  | { lon: number; from: number; to: number }
);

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

/** Salinity scale, clipped at SAL_MAX PSU. Most of the Baltic's surface lies between 2 and 8 PSU, so the scale is
 * stretched there: 0–10 PSU take 78% of it (SAL_AXIS), and the scale on the screen reads the same positions. */
export const SAL_MAX = 20;
const SAL_AXIS: [number, number][] = [
  [0, 0],
  [10, 0.78],
  [20, 1]
];

/** Where a salinity (PSU) sits on the scale, 0–1. */
export const salPos = (v: number) => {
  const c = Math.min(Math.max(v, 0), SAL_MAX);
  for (let i = 1; i < SAL_AXIS.length; i++) {
    const [v0, p0] = SAL_AXIS[i - 1];
    const [v1, p1] = SAL_AXIS[i];
    if (c <= v1) return p0 + ((c - v0) / (v1 - v0)) * (p1 - p0);
  }
  return 1;
};

/** Diverging around the limit of seagrass (about 6 PSU): amber where the water is too fresh, near white at 5–6 PSU,
 * blue where it is salty enough. Used in Atlas only (Midnight tints the fresh north instead). */
export const SAL_RAMP = {
  paper: [
    [0, '#9c6316'],
    [2, '#bb8530'],
    [3.5, '#d5ab5e'],
    [4.5, '#e8cd97'],
    [5.5, '#f5ead2'],
    [6, '#f2f5f8'],
    [7, '#cde1f1'],
    [8, '#a3c6e6'],
    [10, '#73a7d5'],
    [14, '#4785bf'],
    [20, '#255d9a']
  ]
} as const;

/** The ramp as a CSS gradient along the stretched scale. */
export const salGradient = (ramp: readonly (readonly [number, string])[]) =>
  `linear-gradient(to right, ${ramp.map(([v, c]) => `${c} ${(100 * salPos(v)).toFixed(1)}%`).join(', ')})`;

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
  ring: '#d37400',
  // a figure's squares that are not lit, and the hatching of sub-basins not in good status
  cell: 'rgba(64, 96, 136, 0.16)',
  hatch: 'rgba(64, 96, 136, 0.32)',
  border: 'rgba(64, 96, 136, 0.42)'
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
  fresh: 'rgba(255, 186, 96, 0.09)',
  freshLine: 'rgba(255, 186, 96, 0.5)',
  ink: '#e8f1ff',
  halo: 'rgba(8, 18, 31, 0.9)',
  ring: '#ffb347',
  cell: 'rgba(88, 196, 255, 0.14)',
  hatch: 'rgba(88, 196, 255, 0.3)',
  border: 'rgba(88, 196, 255, 0.4)'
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
  private readonly sal: { paper: HTMLCanvasElement; box: [number, number, number, number] } | null;
  private subbasins: { name: string; rings: Float64Array[] }[] = [];
  private europeData: EuropeData | null = null;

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

  /** Seagrass along Europe's coasts, for the card about Europe (loaded separately; optional). */
  setEurope(d: EuropeData) {
    this.europeData = d;
  }

  /** HELCOM sub-basins, for the scenes that colour them by status (loaded separately; optional). */
  setSubbasins(fc: SubbasinShapes) {
    this.subbasins = fc.features.map(ft => {
      const polys: [number, number][][][] = ft.geometry.type === 'Polygon' ? [ft.geometry.coordinates] : ft.geometry.coordinates;
      return { name: ft.properties.name, rings: polys.flatMap(p => p.map(flat)) };
    });
  }

  /** The salinity grid painted once in the Atlas colours (the map only scales it; Midnight does not show it). */
  private salinity(s: NonNullable<EntryMapData['sal']>) {
    const bytes = Uint8Array.from(atob(s.d), c => c.charCodeAt(0));
    const paint = (stops: readonly (readonly [number, string])[]) => {
      const ramp = document.createElement('canvas');
      ramp.width = 256;
      ramp.height = 1;
      const rg = ramp.getContext('2d')!;
      const grad = rg.createLinearGradient(0, 0, 256, 0);
      for (const [v, c] of stops) grad.addColorStop(salPos(v), c);
      rg.fillStyle = grad;
      rg.fillRect(0, 0, 256, 1);
      const lut = rg.getImageData(0, 0, 256, 1).data;
      const cv = document.createElement('canvas');
      cv.width = s.w;
      cv.height = s.h;
      const cx = cv.getContext('2d')!;
      const img = cx.createImageData(s.w, s.h);
      for (let i = 0; i < bytes.length; i++) {
        const j = Math.round(salPos(bytes[i] / s.k) * 255) * 4;
        img.data.set([lut[j], lut[j + 1], lut[j + 2], 255], i * 4);
      }
      cx.putImageData(img, 0, 0);
      return cv;
    };
    const [lon0, lat0, lon1, lat1] = s.box;
    return {
      paper: paint(SAL_RAMP.paper),
      box: [mercX(lon0), mercY(lat1), mercX(lon1), mercY(lat0)] as [number, number, number, number]
    };
  }

  /** The salinity ground, inside the sea's outline. */
  private ground(x: CanvasRenderingContext2D, f: Fit, sea: Path2D, look: 'paper', a: number) {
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
    const whole = this.fit(w, h, inset);
    const [bx0, by0, bx1, by1] = this.box;
    // the map's place on the screen: where the whole Baltic sits; a zoom or a figure fills the same place
    const place = { x: bx0 * whole.k + whole.ox, y: by0 * whole.k + whole.oy, w: (bx1 - bx0) * whole.k, h: (by1 - by0) * whole.k };
    const px = this.ctx(paper, w, h);
    const nx = this.ctx(night, w, h);
    const gx = this.ctx(glow, w, h);
    if (scene.viz) {
      this.figure(px, null, place, scene.viz, PAPER);
      this.figure(nx, gx, place, scene.viz, NIGHT);
      return;
    }
    if (scene.fish) {
      this.pipefish(px, null, place, scene.fish, PAPER);
      this.pipefish(nx, gx, place, scene.fish, NIGHT);
      return;
    }
    if (scene.europe) {
      // until the data are in, the place stays empty (the card's words already say what is coming)
      if (this.europeData) {
        this.europe(px, null, place, scene.europe, this.europeData, PAPER);
        this.europe(nx, gx, place, scene.europe, this.europeData, NIGHT);
      }
      return;
    }
    const f = scene.focus ? this.fitBox(place, scene.focus) : whole;
    // dots grow with the map, within limits (larger in a closer look, where a square is several pixels wide)
    const r = Math.min(scene.focus ? 4.6 : 2.6, Math.max(1.1, f.k / 7000));
    this.paper(px, f, r, scene);
    this.night(nx, gx, f, r, scene);
    if (scene.focus) for (const x of [px, nx, gx]) this.fade(x, place);
  }

  /**
   * Europe in the map's place: the land in the map's look, and the 20 km squares with records of seagrass beds in the
   * meadows' colour (glowing in Midnight); a legend line and a note on the data under it. The edges fade, as a zoom.
   */
  private europe(
    x: CanvasRenderingContext2D,
    g: CanvasRenderingContext2D | null,
    p: { x: number; y: number; w: number; h: number },
    lb: NonNullable<Scene['europe']>,
    d: EuropeData,
    c: typeof PAPER | typeof NIGHT
  ) {
    const night = c === NIGHT;
    const [W, H] = d.size;
    const textH = 50;
    // inside the Baltic's place: the part of the canvas that is always on screen (the canvas itself is offset and scaled
    // under the story, so the screen's edges are not its own)
    const room = { x: p.x, y: p.y, w: p.w, h: p.h - textH };
    const k = Math.min(room.w / W, room.h / H);
    const ox = room.x + (room.w - W * k) / 2;
    const oy = room.y + (room.h - H * k) / 2;
    const X = (v: number) => ox + v * k;
    const Y = (v: number) => oy + (H - v) * k;
    const frame = { x: ox, y: oy, w: W * k, h: H * k };
    x.save();
    x.fillStyle = c.sea;
    x.fillRect(frame.x, frame.y, frame.w, frame.h);
    const land = new Path2D();
    for (const r of d.land) {
      r.forEach(([a, b], i) => (i ? land.lineTo(X(a), Y(b)) : land.moveTo(X(a), Y(b))));
      land.closePath();
    }
    x.fillStyle = night ? 'rgba(88, 196, 255, 0.07)' : '#f5f7fb';
    x.fill(land, 'evenodd');
    x.strokeStyle = c.coast;
    x.lineWidth = 0.7;
    x.lineJoin = 'round';
    x.stroke(land);
    const s = Math.max(1.6, d.cellKm * k);
    const cells = new Path2D();
    for (const [i, j] of d.cells) cells.rect(X(i * d.cellKm), Y((j + 1) * d.cellKm), s, s);
    x.fillStyle = `rgba(${c.now}, ${night ? 0.9 : 0.92})`;
    x.fill(cells);
    x.restore();
    this.fade(x, frame);
    if (g) {
      g.globalCompositeOperation = 'lighter';
      g.shadowColor = `rgba(${NIGHT.nowGlow}, 0.9)`;
      g.shadowBlur = Math.max(4, s * 2);
      g.fillStyle = `rgba(${NIGHT.nowGlow}, 0.7)`;
      g.fill(cells);
      g.shadowBlur = 0;
      g.shadowColor = 'transparent';
      g.globalCompositeOperation = 'source-over';
      this.fade(g, frame);
    }
    // the legend line and the note, under the map, wrapped to its width
    const ink = night ? 'rgba(232, 241, 255, 0.86)' : 'rgba(31, 42, 58, 0.86)';
    const dim = night ? 'rgba(232, 241, 255, 0.66)' : 'rgba(31, 42, 58, 0.62)';
    let ty = frame.y + frame.h + 16;
    const lx = frame.x + 4;
    x.fillStyle = `rgba(${c.now}, 0.95)`;
    x.fillRect(lx, ty - 9, 9, 9);
    x.textAlign = 'left';
    const maxW = Math.max(160, frame.w - 8);
    // words wrapped to a width; returns the baseline of the last line
    const wrap = (text: string, x0: number, y0: number, width: number) => {
      let line = '';
      let y = y0;
      for (const w of text.split(' ')) {
        const t = line ? line + ' ' + w : w;
        if (x.measureText(t).width > width && line) {
          x.fillText(line, x0, y);
          y += 15;
          line = w;
        } else line = t;
      }
      if (line) x.fillText(line, x0, y);
      return y;
    };
    x.font = `500 12px ${this.font}`;
    x.fillStyle = ink;
    ty = wrap(lb.legend, lx + 15, ty, maxW - 15);
    x.font = `400 11px ${this.font}`;
    x.fillStyle = dim;
    wrap(lb.note, lx, ty + 15, maxW);
  }

  /** A box of degrees fitted into the map's place, centred. */
  private fitBox(place: { x: number; y: number; w: number; h: number }, [w, so, e, n]: [number, number, number, number]): Fit {
    const x0 = mercX(w);
    const x1 = mercX(e);
    const y0 = mercY(n);
    const y1 = mercY(so);
    const k = Math.min(place.w / (x1 - x0), place.h / (y1 - y0));
    return { k, ox: place.x + (place.w - (x1 - x0) * k) / 2 - x0 * k, oy: place.y + (place.h - (y1 - y0) * k) / 2 - y0 * k };
  }

  /** The edges of a closer look fade out, from the map's place outwards. */
  private fade(x: CanvasRenderingContext2D, p: { x: number; y: number; w: number; h: number }) {
    const m = Math.min(p.w, p.h) * 0.12;
    x.save();
    x.globalCompositeOperation = 'destination-in';
    const hz = x.createLinearGradient(p.x - m, 0, p.x + p.w + m, 0);
    const span = p.w + 2 * m;
    hz.addColorStop(0, 'rgba(0,0,0,0)');
    hz.addColorStop((2 * m) / span, 'rgba(0,0,0,1)');
    hz.addColorStop(1 - (2 * m) / span, 'rgba(0,0,0,1)');
    hz.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = hz;
    x.fillRect(0, 0, x.canvas.width, x.canvas.height);
    const vt = x.createLinearGradient(0, p.y - m, 0, p.y + p.h + m);
    const vspan = p.h + 2 * m;
    vt.addColorStop(0, 'rgba(0,0,0,0)');
    vt.addColorStop((2 * m) / vspan, 'rgba(0,0,0,1)');
    vt.addColorStop(1 - (2 * m) / vspan, 'rgba(0,0,0,1)');
    vt.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = vt;
    x.fillRect(0, 0, x.canvas.width, x.canvas.height);
    x.restore();
  }

  /**
   * Grids of squares in the map's place: each item a block of the map's squares, lit in its tone, with its label above
   * and the unit under all. Side by side where the place is wide, one above the other where it is tall.
   */
  private figure(
    x: CanvasRenderingContext2D,
    g: CanvasRenderingContext2D | null,
    p: { x: number; y: number; w: number; h: number },
    viz: Viz,
    c: typeof PAPER | typeof NIGHT
  ) {
    const items = viz.items;
    const rows = items.map(it => Math.ceil((it.total ?? it.cells + (it.half ?? 0)) / it.cols));
    const side = p.w >= p.h * 1.05;
    const gapItems = 36;
    const narrow = p.w < 520;
    const labelH = narrow ? 60 : 34;
    // the size of one square: the largest that lets every block, its label and the unit line fit in most of the place
    const n = items.length;
    const W = p.w * 0.88;
    const H = p.h * 0.86 - 32;
    const sumCols = items.reduce((a, it) => a + it.cols, 0);
    const sumRows = rows.reduce((a, r) => a + r, 0);
    let cell = side
      ? Math.min((W - gapItems * (n - 1)) / sumCols, (H - labelH) / Math.max(...rows))
      : Math.min(W / Math.max(...items.map(it => it.cols)), (H - gapItems * (n - 1) - n * labelH) / sumRows);
    cell = Math.max(3, Math.min(cell, 22));
    const gap = Math.max(1, cell * 0.18);
    const sq = cell - gap;
    const blockW = (it: Viz['items'][number]) => it.cols * cell;
    const blockH = (i: number) => rows[i] * cell + labelH;
    const totalW = side ? items.reduce((a, it) => a + blockW(it), 0) + gapItems * (items.length - 1) : Math.max(...items.map(blockW));
    const totalH = side ? Math.max(...items.map((_, i) => blockH(i))) : items.reduce((a, _, i) => a + blockH(i), 0) + gapItems * (items.length - 1);
    let ox = p.x + (p.w - totalW) / 2;
    let oy = p.y + (p.h - totalH - 24) / 2;
    const night = c === NIGHT;
    x.font = `500 ${narrow ? 12 : 13}px ${this.font}`;
    x.textBaseline = 'alphabetic';
    items.forEach((it, i) => {
      const bx = ox;
      const by = oy + labelH;
      x.textAlign = 'left';
      x.fillStyle = c.ink;
      // the label, wrapped to the block's width (at most two lines), its last line just above the squares
      // one above the other, the label may use the figure's whole width, centred over its block
      const wrapW = side ? blockW(it) : W;
      const lines: string[] = [];
      for (const word of it.label.split(' ')) {
        const last = lines[lines.length - 1];
        if (last !== undefined && x.measureText(last + ' ' + word).width <= wrapW) lines[lines.length - 1] = last + ' ' + word;
        else lines.push(word);
      }
      const shown = lines.length > 3 ? [...lines.slice(0, 2), lines.slice(2).join(' ')] : lines;
      x.textAlign = side ? 'left' : 'center';
      const tx = side ? bx : bx + blockW(it) / 2;
      shown.forEach((ln, li) => x.fillText(ln, tx, oy + labelH - 12 - (shown.length - 1 - li) * 15, wrapW));
      const rgb = it.tone === 'then' ? c.then : c.now;
      const n = it.total ?? it.cells + (it.half ?? 0);
      // the glow is one blurred fill per kind of square: a blur per square took seconds on the blocks of hundreds
      const litPath = new Path2D();
      const faintPath = new Path2D();
      for (let k = 0; k < n; k++) {
        const cx = bx + (k % it.cols) * cell;
        const cy = by + Math.floor(k / it.cols) * cell;
        const lit = k < it.cells;
        const faint = !lit && k < it.cells + (it.half ?? 0);
        x.fillStyle = lit ? `rgba(${rgb}, ${night ? 0.95 : 0.9})` : faint ? `rgba(${rgb}, 0.4)` : c.cell;
        x.fillRect(cx, cy, sq, sq);
        if (lit) litPath.rect(cx, cy, sq, sq);
        else if (faint) faintPath.rect(cx, cy, sq, sq);
      }
      if (g) {
        const glowRgb = it.tone === 'then' ? NIGHT.thenGlow : NIGHT.nowGlow;
        g.globalCompositeOperation = 'lighter';
        g.shadowBlur = Math.max(4, sq * 0.8);
        for (const [path, on] of [[litPath, true], [faintPath, false]] as const) {
          g.shadowColor = `rgba(${glowRgb}, ${on ? 0.9 : 0.4})`;
          g.fillStyle = `rgba(${glowRgb}, ${on ? 0.85 : 0.35})`;
          g.fill(path);
        }
      }
      // a block with only a square or two lit: a ring shows where they are
      if (it.cells + (it.half ?? 0) <= 3) {
        const span = (it.cells + (it.half ?? 0)) * cell - gap;
        x.strokeStyle = c.ring;
        x.lineWidth = 1.5;
        x.beginPath();
        x.arc(bx + span / 2, by + sq / 2, Math.max(9, span * 0.9), 0, Math.PI * 2);
        x.stroke();
      }
      if (side) ox += blockW(it) + gapItems;
      else oy += blockH(i) + gapItems;
    });
    if (g) {
      g.shadowBlur = 0;
      g.shadowColor = 'transparent';
      g.globalCompositeOperation = 'source-over';
    }
    // the unit, under the blocks
    x.font = `400 12px ${this.font}`;
    x.textAlign = 'center';
    x.fillStyle = night ? 'rgba(232, 241, 255, 0.7)' : 'rgba(31, 42, 58, 0.66)';
    x.fillText(viz.note, p.x + p.w / 2, (side ? oy + totalH : oy - gapItems) + 22);
  }

  /**
   * A sketch of a male broad-nosed pipefish, drawn like the map: a slender body of bony rings from the long snout to the
   * tail, a small dorsal fin, and the brood pouch under the tail with the embryos in the meadows' colour. Not to scale.
   */
  private pipefish(
    x: CanvasRenderingContext2D,
    g: CanvasRenderingContext2D | null,
    p: { x: number; y: number; w: number; h: number },
    lb: NonNullable<Scene['fish']>,
    c: typeof PAPER | typeof NIGHT
  ) {
    const night = c === NIGHT;
    const L = Math.min(p.w * 0.9, p.h * 1.6);
    const x0 = p.x + (p.w - L) / 2;
    const cy = p.y + p.h * 0.48;
    const H = L * 0.05;
    // the centre line: a gentle S, as a pipefish holds itself among the leaves
    const at = (t: number): [number, number] => [x0 + t * L, cy + Math.sin(t * Math.PI * 1.6 + 0.4) * L * 0.035];
    // half the body's depth along it: thin snout, the head, the trunk, a long tapering tail
    const half = (t: number) => {
      if (t < 0.13) return H * 0.18;
      if (t < 0.2) return H * (0.18 + ((t - 0.13) / 0.07) * 0.72);
      if (t < 0.42) return H * (0.9 + Math.sin(((t - 0.2) / 0.22) * Math.PI) * 0.12);
      return H * (0.9 - ((t - 0.42) / 0.55) * 0.78);
    };
    const N = 220;
    const top: [number, number][] = [];
    const bot: [number, number][] = [];
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * 0.97;
      const [px, py] = at(t);
      const [qx, qy] = at(Math.min(1, t + 0.002));
      const len = Math.hypot(qx - px, qy - py) || 1;
      const nx = -(qy - py) / len;
      const ny = (qx - px) / len;
      const hh = half(t);
      // the normal points down on the canvas (y grows downwards): the back is on the other side
      top.push([px - nx * hh, py - ny * hh]);
      bot.push([px + nx * hh, py + ny * hh]);
    }
    const ink = night ? 'rgba(160, 225, 255, 0.95)' : c.ink;
    const body = new Path2D();
    body.moveTo(top[0][0], top[0][1]);
    for (const q of top) body.lineTo(q[0], q[1]);
    for (let i = bot.length - 1; i >= 0; i--) body.lineTo(bot[i][0], bot[i][1]);
    body.closePath();
    x.fillStyle = night ? 'rgba(20, 44, 66, 0.9)' : '#e6eef6';
    x.fill(body);
    // the bony rings: short strokes across the body
    x.strokeStyle = night ? 'rgba(120, 200, 255, 0.45)' : 'rgba(64, 96, 136, 0.5)';
    x.lineWidth = 0.9;
    x.beginPath();
    for (let t = 0.21; t < 0.95; t += 0.017) {
      const i = Math.round((t / 0.97) * N);
      x.moveTo(top[i][0], top[i][1]);
      x.lineTo(bot[i][0], bot[i][1]);
    }
    x.stroke();
    // the brood pouch, under the front of the tail, with the embryos
    const pouch: [number, number][] = [];
    const embryos: [number, number][] = [];
    for (let t = 0.45; t <= 0.66; t += 0.003) {
      const i = Math.round((t / 0.97) * N);
      const [bx, by] = bot[i];
      const bulge = Math.sin(((t - 0.45) / 0.21) * Math.PI) * H * 0.55;
      pouch.push([bx, by + bulge]);
    }
    for (let t = 0.47; t <= 0.64; t += 0.0135) {
      const i = Math.round((t / 0.97) * N);
      const [bx, by] = bot[i];
      const bulge = Math.sin(((t - 0.45) / 0.21) * Math.PI) * H * 0.55;
      embryos.push([bx, by + bulge * 0.45]);
    }
    const pp = new Path2D();
    const iA = Math.round((0.45 / 0.97) * N);
    pp.moveTo(bot[iA][0], bot[iA][1]);
    for (const q of pouch) pp.lineTo(q[0], q[1]);
    x.fillStyle = night ? 'rgba(24, 245, 170, 0.12)' : 'rgba(0, 150, 118, 0.12)';
    x.fill(pp);
    x.strokeStyle = night ? 'rgba(24, 245, 170, 0.7)' : 'rgba(0, 150, 118, 0.8)';
    x.lineWidth = 1.2;
    x.stroke(pp);
    const er = Math.max(1.8, H * 0.13);
    x.fillStyle = night ? `rgba(${NIGHT.now}, 0.95)` : `rgba(${PAPER.now}, 0.92)`;
    x.beginPath();
    for (const [ex, ey] of embryos) {
      x.moveTo(ex + er, ey);
      x.arc(ex, ey, er, 0, Math.PI * 2);
    }
    x.fill();
    if (g) {
      g.globalCompositeOperation = 'lighter';
      g.shadowColor = `rgba(${NIGHT.nowGlow}, 0.95)`;
      g.shadowBlur = er * 3;
      g.fillStyle = `rgba(${NIGHT.nowGlow}, 0.9)`;
      g.beginPath();
      for (const [ex, ey] of embryos) {
        g.moveTo(ex + er, ey);
        g.arc(ex, ey, er, 0, Math.PI * 2);
      }
      g.fill();
      g.shadowColor = NIGHT.coastGlow;
      g.shadowBlur = 6;
      g.strokeStyle = NIGHT.coastGlow;
      g.lineWidth = 0.8;
      g.stroke(body);
      g.shadowBlur = 0;
      g.shadowColor = 'transparent';
      g.globalCompositeOperation = 'source-over';
    }
    // the dorsal fin on the back, fine rays; the small tail fin at the end
    const fin = (t0: number, t1: number, up: boolean, size: number) => {
      x.beginPath();
      for (let t = t0; t <= t1; t += (t1 - t0) / 9) {
        const i = Math.round((Math.min(t, 0.97) / 0.97) * N);
        const [bx, by] = up ? top[i] : bot[i];
        const [cx0, cy0] = at(Math.min(t, 0.97));
        const dx = bx - cx0;
        const dy = by - cy0;
        const k = size / (Math.hypot(dx, dy) || 1);
        x.moveTo(bx, by);
        x.lineTo(bx + dx * k, by + dy * k);
      }
      x.stroke();
    };
    x.strokeStyle = ink;
    x.lineWidth = 0.8;
    fin(0.3, 0.42, true, H * 0.75);
    const tail = at(0.97);
    x.beginPath();
    for (let a = -0.6; a <= 0.6; a += 0.2) {
      x.moveTo(tail[0], tail[1]);
      x.lineTo(tail[0] + Math.cos(a) * H * 0.9, tail[1] + Math.sin(a) * H * 0.9);
    }
    x.stroke();
    // the outline, the eye and the mouth
    x.strokeStyle = ink;
    x.lineWidth = 1.3;
    x.stroke(body);
    const iEye = Math.round((0.17 / 0.97) * N);
    const [ecx, ecy] = at(0.17);
    const eyeY = (ecy + top[iEye][1]) / 2;
    x.beginPath();
    x.arc(ecx, eyeY, H * 0.2, 0, Math.PI * 2);
    x.fillStyle = ink;
    x.fill();

    // the labels, with thin leader lines, above and below the fish
    x.font = `500 12px ${this.font}`;
    x.textBaseline = 'middle';
    const note = (text: string, from: [number, number], to: [number, number], align: CanvasTextAlign) => {
      x.strokeStyle = night ? 'rgba(160, 225, 255, 0.55)' : 'rgba(31, 42, 58, 0.45)';
      x.lineWidth = 0.8;
      x.beginPath();
      x.moveTo(from[0], from[1]);
      x.lineTo(to[0], to[1]);
      x.stroke();
      x.textAlign = align;
      x.fillStyle = night ? 'rgba(232, 241, 255, 0.92)' : c.ink;
      x.fillText(text, to[0] + (align === 'left' ? 4 : align === 'right' ? -4 : 0), to[1] + (align === 'center' ? (to[1] < from[1] ? -8 : 8) : 0));
    };
    const iSnout = Math.round((0.05 / 0.97) * N);
    note(lb.snout, top[iSnout], [top[iSnout][0], top[iSnout][1] - H * 2.6], 'center');
    const iFin = Math.round((0.36 / 0.97) * N);
    note(lb.fin, [top[iFin][0], top[iFin][1] - H * 0.8], [top[iFin][0], top[iFin][1] - H * 3.2], 'center');
    const iRing = Math.round((0.8 / 0.97) * N);
    note(lb.rings, top[iRing], [top[iRing][0], top[iRing][1] - H * 2.6], 'center');
    const iPouch = Math.round((0.55 / 0.97) * N);
    const pb = pouch[Math.floor(pouch.length / 2)] ?? bot[iPouch];
    note(lb.pouch, pb, [pb[0], pb[1] + H * 2.4], 'center');
    // the caption under all
    x.font = `400 12px ${this.font}`;
    x.textAlign = 'center';
    x.fillStyle = night ? 'rgba(232, 241, 255, 0.7)' : 'rgba(31, 42, 58, 0.66)';
    x.fillText(lb.caption, p.x + p.w / 2, cy + H * 6.2);
  }

  /** HELCOM sub-basins by status, inside the sea: the good ones tinted in the meadows' colour, the others hatched. */
  private statusAreas(x: CanvasRenderingContext2D, f: Fit, sea: Path2D, st: { good: string[] }, c: typeof PAPER | typeof NIGHT) {
    if (!this.subbasins.length) return;
    const good = new Set(st.good);
    x.save();
    x.clip(sea, 'evenodd');
    // the hatching, once over the not-good sub-basins
    const pat = document.createElement('canvas');
    pat.width = pat.height = 7;
    const pc = pat.getContext('2d')!;
    pc.strokeStyle = c.hatch;
    pc.lineWidth = 1;
    pc.beginPath();
    pc.moveTo(0, 7);
    pc.lineTo(7, 0);
    pc.stroke();
    const hatch = x.createPattern(pat, 'repeat')!;
    for (const sb of this.subbasins) {
      const p = this.path(sb.rings, f);
      if (good.has(sb.name)) {
        // the meadows' colour of each look: green ink on paper, the neon glow at night
        x.fillStyle = c === NIGHT ? `rgba(${NIGHT.nowGlow}, 0.26)` : `rgba(${PAPER.now}, 0.3)`;
        x.fill(p, 'evenodd');
      } else {
        x.fillStyle = hatch;
        x.fill(p, 'evenodd');
      }
      x.strokeStyle = c.border;
      x.lineWidth = 0.7;
      x.stroke(p);
    }
    x.restore();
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

  /** The coasts around: thin lines that fade away from the Baltic, so they place it without competing with it.
   * Atlas only: the Midnight look keeps its earlier colours, the Baltic alone on the dark ground. */
  private around(x: CanvasRenderingContext2D, f: Fit, c: typeof PAPER, a: number) {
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
      const [a, b] = 'lat' in l ? [this.at(f, [l.from, l.lat]), this.at(f, [l.to, l.lat])] : [this.at(f, [l.lon, l.from]), this.at(f, [l.lon, l.to])];
      x.strokeStyle = l.kind === 'seen' ? c.ring : c.ink;
      x.lineWidth = 2;
      x.setLineDash(l.kind === 'seen' ? [] : [6, 4]);
      x.beginPath();
      x.moveTo(a[0], a[1]);
      x.lineTo(b[0], b[1]);
      x.stroke();
      x.setLineDash([]);
      if ('lat' in l) write(l.text, (a[0] + b[0]) / 2, a[1] + (l.above ? -10 : 10), 'center');
      else {
        // beyond the north end (above) or the south end of the meridian
        const [top, bottom] = a[1] < b[1] ? [a, b] : [b, a];
        write(l.text, top[0], l.above ? top[1] - 10 : bottom[1] + 10, 'center');
      }
    }
    for (const lb of scene.labels ?? []) {
      const [px, py] = this.at(f, lb.at);
      write(lb.text, px, py, 'center');
    }
    // numbered pins: a small disc in the ring's colour, its number in the ground's colour
    for (const pin of scene.pins ?? []) {
      const [px, py] = this.at(f, pin.at);
      const rr = pin.n.length > 1 ? 10 : 8.5;
      x.beginPath();
      x.arc(px, py, rr, 0, Math.PI * 2);
      x.fillStyle = c.ring;
      x.fill();
      x.lineWidth = 2;
      x.strokeStyle = c.halo;
      x.stroke();
      x.font = `700 ${pin.n.length > 2 ? 9 : 10.5}px ${this.font}`;
      x.textAlign = 'center';
      x.fillStyle = c === NIGHT ? '#08121f' : '#ffffff';
      x.fillText(pin.n, px, py + 0.5);
      x.font = `600 12px ${this.font}`;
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
    if (s.status) this.statusAreas(x, f, sea, s.status, PAPER);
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
    x.fillStyle = NIGHT.sea;
    x.fill(sea, 'evenodd');
    x.strokeStyle = NIGHT.coast;
    x.lineWidth = 0.8;
    x.lineJoin = 'round';
    x.stroke(sea);
    // Midnight keeps its earlier colours: where Atlas shows the salinity ground, the fresh north has its amber tint
    this.freshArea(x, f, NIGHT.fresh, NIGHT.freshLine, Math.max(s.fresh, s.sal ?? 0));
    if (s.status) this.statusAreas(x, f, sea, s.status, NIGHT);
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
