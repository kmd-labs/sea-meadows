import { Map as MlMap } from 'maplibre-gl';

/** One square of the HELCOM 5 km grid: rings in Web Mercator units (0–1), flattened as x0, y0, x1, y1, … */
interface Square {
  rings: Float64Array[];
  doubtful: boolean;
  bbox: [number, number, number, number];
}

export interface SideStyle {
  color: string;
  fill: number;
  line: number;
  /** Fill and line opacity of squares in water too fresh for seagrass. */
  faintFill: number;
  faintLine: number;
}

interface Side {
  canvas: HTMLCanvasElement;
  squares: Square[];
  style: SideStyle;
}

const mercX = (lng: number) => (lng + 180) / 360;
const mercY = (lat: number) => (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;

/**
 * Then and now, drawn outside WebGL so the divider costs nothing.
 * Each side is a full canvas over the map, redrawn only when the camera or the canvas size changes;
 * moving the divider only changes the CSS clip of the two canvases.
 */
export class CompareOverlay {
  private readonly sides: [Side, Side];
  private visible = false;
  private split = 0.5;
  private lastKey = '';

  constructor(
    private readonly map: MlMap,
    left: SideStyle,
    right: SideStyle
  ) {
    const make = (cls: string) => {
      const c = document.createElement('canvas');
      c.className = `compare-layer compare-layer--${cls}`;
      c.setAttribute('aria-hidden', 'true');
      c.style.display = 'none';
      c.style.willChange = 'clip-path';
      return c;
    };
    this.sides = [
      { canvas: make('left'), squares: [], style: left },
      { canvas: make('right'), squares: [], style: right }
    ];
    // right after the map canvas: above the WebGL layers, below the site labels (markers come later in the container)
    map.getCanvas().after(this.sides[0].canvas, this.sides[1].canvas);
    map.on('render', () => this.draw());
    map.on('resize', () => {
      this.lastKey = '';
      this.draw();
    });
  }

  /** Loads both GeoJSON layers (5 km squares with an optional `doubtful` flag). */
  async load(leftUrl: string, rightUrl: string) {
    const [l, r] = await Promise.all([leftUrl, rightUrl].map(u => fetch(u).then(res => res.json())));
    this.sides[0].squares = this.parse(l);
    this.sides[1].squares = this.parse(r);
    this.lastKey = '';
    this.draw();
  }

  setVisible(on: boolean) {
    this.visible = on;
    for (const s of this.sides) s.canvas.style.display = on ? '' : 'none';
    if (on) {
      this.lastKey = '';
      this.draw();
      this.clip();
    }
  }

  /** Position of the divider as a share of the map width. */
  setSplit(x: number) {
    this.split = x;
    this.clip();
  }

  private clip() {
    const pct = this.split * 100;
    this.sides[0].canvas.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    this.sides[1].canvas.style.clipPath = `inset(0 0 0 ${pct}%)`;
  }

  private parse(fc: { features: { geometry: { type: string; coordinates: any }; properties: Record<string, unknown> }[] }): Square[] {
    return fc.features.map(f => {
      const polys: number[][][][] = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
      const bbox: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
      const rings = polys.flatMap(p =>
        p.map(ring => {
          const a = new Float64Array(ring.length * 2);
          ring.forEach(([lng, lat], i) => {
            const x = mercX(lng);
            const y = mercY(lat);
            a[2 * i] = x;
            a[2 * i + 1] = y;
            bbox[0] = Math.min(bbox[0], x);
            bbox[1] = Math.min(bbox[1], y);
            bbox[2] = Math.max(bbox[2], x);
            bbox[3] = Math.max(bbox[3], y);
          });
          return a;
        })
      );
      return { rings, doubtful: f.properties['doubtful'] === true, bbox };
    });
  }

  private draw() {
    if (!this.visible) return;
    const m = this.map;
    const el = m.getCanvas();
    const w = el.clientWidth;
    const h = el.clientHeight;
    const c = m.getCenter();
    const zoom = m.getZoom();
    const key = `${w}|${h}|${c.lng}|${c.lat}|${zoom}`;
    if (key === this.lastKey || !w || !h) return;
    this.lastKey = key;

    // rotation and pitch are disabled, so the projection is a scale and a shift of Web Mercator;
    // both are measured from the map itself so they match its padding and tile size
    const p0 = m.project(c);
    const p1 = m.project([c.lng + 1, c.lat]);
    const world = (p1.x - p0.x) * 360;
    const cx = mercX(c.lng);
    const cy = mercY(c.lat);
    const ox = p0.x - cx * world;
    const oy = p0.y - cy * world;
    const view: [number, number, number, number] = [-ox / world, -oy / world, (w - ox) / world, (h - oy) / world];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    for (const side of this.sides) {
      const cv = side.canvas;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }
      const ctx = cv.getContext('2d')!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.lineJoin = 'round';
      ctx.lineWidth = 1;
      ctx.strokeStyle = ctx.fillStyle = side.style.color;
      for (const faint of [true, false]) {
        ctx.beginPath();
        for (const sq of side.squares) {
          if (sq.doubtful !== faint) continue;
          const b = sq.bbox;
          if (b[2] < view[0] || b[0] > view[2] || b[3] < view[1] || b[1] > view[3]) continue;
          for (const r of sq.rings) {
            ctx.moveTo(r[0] * world + ox, r[1] * world + oy);
            for (let i = 2; i < r.length; i += 2) ctx.lineTo(r[i] * world + ox, r[i + 1] * world + oy);
            ctx.closePath();
          }
        }
        ctx.globalAlpha = faint ? side.style.faintFill : side.style.fill;
        ctx.fill('evenodd');
        ctx.globalAlpha = faint ? side.style.faintLine : side.style.line;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }
}
