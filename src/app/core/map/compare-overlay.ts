import { Map as MlMap } from 'maplibre-gl';

export const mercX = (lng: number) => (lng + 180) / 360;
export const mercY = (lat: number) => (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;
export const lngOf = (x: number) => x * 360 - 180;
export const latOf = (y: number) => (360 / Math.PI) * Math.atan(Math.exp(Math.PI * (1 - 2 * y))) - 90;

/** The map's camera as a scale and a shift of Web Mercator (rotation and pitch are off), in CSS pixels. */
export interface View {
  w: number;
  h: number;
  /** Width of the whole world in pixels. */
  world: number;
  ox: number;
  oy: number;
  /** Visible part of the world in Mercator units (0–1): x0, y0, x1, y1. */
  box: [number, number, number, number];
  zoom: number;
  dpr: number;
}

/** What one side of the divider draws. Renderers are free to keep state; `redraw` asks for a new frame (images that arrived late). */
export interface Renderer {
  draw(ctx: CanvasRenderingContext2D, view: View): void;
  attach?(redraw: () => void): void;
  dispose?(): void;
}

interface Side {
  canvas: HTMLCanvasElement;
  renderer: Renderer | null;
}

/**
 * Two layers side by side, drawn outside WebGL so the divider costs nothing. Each side is a full canvas over the map,
 * redrawn only when the camera or the canvas size changes (or a renderer asks); moving the divider changes only the CSS
 * clip of the two canvases. With no divider (split null) both sides show whole, the second over the first.
 */
export class CompareOverlay {
  private readonly sides: [Side, Side];
  private visible = false;
  private split: number | null = 0.5;
  private lastKey = '';
  private last: View | null = null;

  constructor(private readonly map: MlMap) {
    const make = (cls: string) => {
      const c = document.createElement('canvas');
      c.className = `compare-layer compare-layer--${cls}`;
      c.setAttribute('aria-hidden', 'true');
      c.style.display = 'none';
      c.style.willChange = 'clip-path';
      return c;
    };
    this.sides = [
      { canvas: make('left'), renderer: null },
      { canvas: make('right'), renderer: null }
    ];
    // right after the map canvas: above the WebGL layers, below the site labels (markers come later in the container)
    map.getCanvas().after(this.sides[0].canvas, this.sides[1].canvas);
    map.on('render', () => this.draw());
    map.on('resize', () => this.redraw());
  }

  setRenderer(side: 0 | 1, r: Renderer | null) {
    const s = this.sides[side];
    if (s.renderer === r) return;
    s.renderer?.dispose?.();
    s.renderer = r;
    r?.attach?.(() => this.redraw());
    this.redraw();
  }

  setVisible(on: boolean) {
    this.visible = on;
    for (const s of this.sides) s.canvas.style.display = on ? '' : 'none';
    if (on) {
      this.redraw();
      this.clip();
    }
  }

  /** Position of the divider as a share of the map width; null shows both sides whole. */
  setSplit(x: number | null) {
    this.split = x;
    this.clip();
  }

  getSplit() {
    return this.split;
  }

  /** The camera as last drawn (for hit tests). */
  view(): View | null {
    return this.last ?? this.measure();
  }

  redraw() {
    this.lastKey = '';
    this.draw();
  }

  private clip() {
    if (this.split === null) {
      for (const s of this.sides) s.canvas.style.clipPath = '';
      return;
    }
    const pct = this.split * 100;
    this.sides[0].canvas.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    this.sides[1].canvas.style.clipPath = `inset(0 0 0 ${pct}%)`;
  }

  private measure(): View | null {
    const m = this.map;
    const el = m.getCanvas();
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return null;
    const c = m.getCenter();
    // measured from the map itself so the scale and shift match its padding and tile size
    const p0 = m.project(c);
    const p1 = m.project([c.lng + 1, c.lat]);
    const world = (p1.x - p0.x) * 360;
    const ox = p0.x - mercX(c.lng) * world;
    const oy = p0.y - mercY(c.lat) * world;
    return {
      w,
      h,
      world,
      ox,
      oy,
      box: [-ox / world, -oy / world, (w - ox) / world, (h - oy) / world],
      zoom: m.getZoom(),
      dpr: Math.min(window.devicePixelRatio || 1, 2)
    };
  }

  private draw() {
    if (!this.visible) return;
    const m = this.map;
    const c = m.getCenter();
    const el = m.getCanvas();
    const key = `${el.clientWidth}|${el.clientHeight}|${c.lng}|${c.lat}|${m.getZoom()}`;
    if (key === this.lastKey) return;
    const v = this.measure();
    if (!v) return;
    this.lastKey = key;
    this.last = v;
    for (const side of this.sides) {
      const cv = side.canvas;
      const W = Math.round(v.w * v.dpr);
      const H = Math.round(v.h * v.dpr);
      if (cv.width !== W || cv.height !== H) {
        cv.width = W;
        cv.height = H;
      }
      const ctx = cv.getContext('2d')!;
      ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
      ctx.clearRect(0, 0, v.w, v.h);
      if (!side.renderer) continue;
      ctx.save();
      side.renderer.draw(ctx, v);
      ctx.restore();
    }
  }
}
