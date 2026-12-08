// The sea outline of the entry screen's map (the "sea" rings of src/assets/data/entry_map.json), without the gaps
// between HELCOM sub-basins. entry_map.py makes the outline as the union of the 17 sub-basins simplified at 1.5 km;
// the sub-basins do not meet exactly, so their union kept thin slivers along the borders, and the map drew them as
// lines across the sea (kmd-labs/sea-meadows#4). Here every sub-basin is drawn into a 500 m grid (EPSG:3035) with its
// own label; a cell outside them that has two different sub-basins within 1.5 km lies in such a gap and becomes sea.
// Narrow land within one sub-basin (the Hel peninsula between Puck Bay and the open Gdansk Basin) is kept. The grid
// is then traced back into rings, simplified at 1.5 km and cut of parts under 4 km², as entry_map.py does.
//
// Usage: node entry_sea.mjs   (rewrites only the "sea" field of src/assets/data/entry_map.json)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import proj4 from 'proj4';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..');
const SUB = path.join(ROOT, 'src', 'assets', 'data', 'baltic', 'subbasins.geojson');
const OUT = path.join(ROOT, 'src', 'assets', 'data', 'entry_map.json');

const CELL = 500; // m
const GAP_R = 3; // cells: gaps up to about 3 km between two sub-basins close
const SIMPLIFY_M = 1500; // as entry_map.py
const MIN_AREA_KM2 = 4; // as entry_map.py
const MIN_HOLE_KM2 = 2; // islands smaller than this are dropped at this scale

proj4.defs('EPSG:3035', '+proj=laea +lat_0=52 +lon_0=10 +x_0=4321000 +y_0=3210000 +ellps=GRS80 +units=m +no_defs');
const fwd = proj4('EPSG:4326', 'EPSG:3035');

const fc = JSON.parse(fs.readFileSync(SUB, 'utf8'));
// polygons per sub-basin, in metres
const basins = fc.features.map((f, k) => {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  return { label: k + 1, name: f.properties.name, polys: polys.map(p => p.map(r => r.map(c => fwd.forward(c)))) };
});

// the grid
let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
for (const b of basins) for (const p of b.polys) for (const r of p) for (const [x, y] of r) {
  x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
}
const M = 10 * CELL;
x0 = Math.floor((x0 - M) / CELL) * CELL; y0 = Math.floor((y0 - M) / CELL) * CELL;
x1 = Math.ceil((x1 + M) / CELL) * CELL; y1 = Math.ceil((y1 + M) / CELL) * CELL;
const W = (x1 - x0) / CELL;
const H = (y1 - y0) / CELL;
const lab = new Uint8Array(W * H); // row 0 at the top (north)
console.log('grid', W, 'x', H);

// even-odd scanline fill of each polygon (its holes included) with the sub-basin's label
for (const b of basins) {
  for (const p of b.polys) {
    for (let row = 0; row < H; row++) {
      const y = y1 - (row + 0.5) * CELL;
      const xs = [];
      for (const r of p) {
        for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
          const [xi, yi] = r[i];
          const [xj, yj] = r[j];
          if (yi > y !== yj > y) xs.push(xi + ((y - yi) * (xj - xi)) / (yj - yi));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((a, c) => a - c);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const c0 = Math.max(0, Math.ceil((xs[k] - x0) / CELL - 0.5));
        const c1 = Math.min(W - 1, Math.floor((xs[k + 1] - x0) / CELL - 0.5));
        for (let c = c0; c <= c1; c++) lab[row * W + c] = b.label;
      }
    }
  }
}

// the gaps: cells outside every sub-basin with two different sub-basins within GAP_R
const sea = new Uint8Array(W * H);
let gaps = 0;
for (let i = 0; i < sea.length; i++) sea[i] = lab[i] ? 1 : 0;
for (let row = GAP_R; row < H - GAP_R; row++) {
  for (let c = GAP_R; c < W - GAP_R; c++) {
    const i = row * W + c;
    if (lab[i]) continue;
    let first = 0;
    let two = false;
    for (let dr = -GAP_R; dr <= GAP_R && !two; dr++) {
      for (let dc = -GAP_R; dc <= GAP_R; dc++) {
        if (dr * dr + dc * dc > GAP_R * GAP_R) continue;
        const l = lab[i + dr * W + dc];
        if (!l) continue;
        if (!first) first = l;
        else if (l !== first) { two = true; break; }
      }
    }
    if (two) { sea[i] = 1; gaps++; }
  }
}
console.log('gap cells closed', gaps, '(' + Math.round((gaps * CELL * CELL) / 1e6) + ' km²)');

// connected components (4-neighbours): drop small sea parts, fill small holes (land enclosed by sea)
function components(val) {
  const comp = new Int32Array(W * H).fill(-1);
  const sizes = [];
  const touchesEdge = [];
  const stack = [];
  for (let s = 0; s < W * H; s++) {
    if (sea[s] !== val || comp[s] >= 0) continue;
    const id = sizes.length;
    let n = 0;
    let edge = false;
    comp[s] = id;
    stack.push(s);
    while (stack.length) {
      const i = stack.pop();
      n++;
      const r = (i / W) | 0;
      const c = i % W;
      if (r === 0 || c === 0 || r === H - 1 || c === W - 1) edge = true;
      for (const j of [i - W, i + W, c > 0 ? i - 1 : -1, c < W - 1 ? i + 1 : -1]) {
        if (j < 0 || j >= W * H || sea[j] !== val || comp[j] >= 0) continue;
        comp[j] = id;
        stack.push(j);
      }
    }
    sizes.push(n);
    touchesEdge.push(edge);
  }
  return { comp, sizes, touchesEdge };
}
const cellKm2 = (CELL * CELL) / 1e6;
{
  const { comp, sizes } = components(1);
  for (let i = 0; i < sea.length; i++) if (sea[i] && sizes[comp[i]] * cellKm2 < MIN_AREA_KM2) sea[i] = 0;
}
{
  const { comp, sizes, touchesEdge } = components(0);
  for (let i = 0; i < sea.length; i++) if (!sea[i] && !touchesEdge[comp[i]] && sizes[comp[i]] * cellKm2 < MIN_HOLE_KM2) sea[i] = 1;
}

// trace the boundary: directed cell edges with the sea on their left, linked into rings
// vertices are grid corners (vx 0..W, vy 0..H), keyed as vy * (W + 1) + vx
const V = W + 1;
const out = new Map(); // start vertex -> list of end vertices
const at = (r, c) => (r >= 0 && c >= 0 && r < H && c < W ? sea[r * W + c] : 0);
const add = (a, b) => {
  let l = out.get(a);
  if (!l) out.set(a, (l = []));
  l.push(b);
};
for (let r = 0; r < H; r++) {
  for (let c = 0; c < W; c++) {
    if (!sea[r * W + c]) continue;
    // corners: tl (r,c) tr (r,c+1) br (r+1,c+1) bl (r+1,c); with y downwards, counter-clockwise on screen keeps the sea on the left
    const tl = r * V + c, tr = r * V + c + 1, br = (r + 1) * V + c + 1, bl = (r + 1) * V + c;
    if (!at(r - 1, c)) add(tr, tl); // top edge, going west
    if (!at(r, c - 1)) add(tl, bl); // left edge, going south
    if (!at(r + 1, c)) add(bl, br); // bottom edge, going east
    if (!at(r, c + 1)) add(br, tr); // right edge, going north
  }
}
const rings = [];
const dirOf = (a, b) => [(b % V) - (a % V), Math.floor(b / V) - Math.floor(a / V)];
for (const [start, ends] of out) {
  while (ends.length) {
    const ring = [start];
    let prev = start;
    let cur = ends.pop();
    while (cur !== start) {
      ring.push(cur);
      const nexts = out.get(cur);
      let k = 0;
      if (nexts.length > 1) {
        // at a corner where two sea cells touch diagonally, keep to the same cell: the sharpest left turn
        const [dx, dy] = dirOf(prev, cur);
        let best = -Infinity;
        nexts.forEach((n, idx) => {
          const [ex, ey] = dirOf(cur, n);
          const cross = dx * ey - dy * ex; // screen coordinates (y down): negative = left turn
          const score = -cross * 2 + (dx * ex + dy * ey);
          if (score > best) { best = score; k = idx; }
        });
      }
      prev = cur;
      cur = nexts.splice(k, 1)[0];
    }
    rings.push(ring);
  }
}

// grid corner -> metres
const toM = v => [x0 + (v % V) * CELL, y1 - Math.floor(v / V) * CELL];

// Douglas-Peucker on a closed ring (split at the point farthest from the first)
function dp(pts, tol) {
  const keep = new Uint8Array(pts.length);
  const seg = (a, b) => {
    const stack = [[a, b]];
    while (stack.length) {
      const [i, j] = stack.pop();
      let far = -1, fd = 0;
      const [ax, ay] = pts[i], [bx, by] = pts[j];
      const L = Math.hypot(bx - ax, by - ay) || 1;
      for (let k = i + 1; k < j; k++) {
        const d = Math.abs((bx - ax) * (ay - pts[k][1]) - (ax - pts[k][0]) * (by - ay)) / L;
        if (d > fd) { fd = d; far = k; }
      }
      if (far >= 0 && fd > tol) { keep[far] = 1; stack.push([i, far], [far, j]); }
    }
  };
  let far = 0, fd = 0;
  for (let k = 1; k < pts.length; k++) {
    const d = Math.hypot(pts[k][0] - pts[0][0], pts[k][1] - pts[0][1]);
    if (d > fd) { fd = d; far = k; }
  }
  keep[0] = keep[far] = 1;
  seg(0, far);
  const closed = [...pts, pts[0]];
  const keep2 = new Uint8Array(closed.length);
  keep2.set(keep);
  // the second half, on the closed copy
  const tmp = closed;
  const stack = [[far, closed.length - 1]];
  while (stack.length) {
    const [i, j] = stack.pop();
    let f = -1, d0 = 0;
    const [ax, ay] = tmp[i], [bx, by] = tmp[j];
    const L = Math.hypot(bx - ax, by - ay) || 1;
    for (let k = i + 1; k < j; k++) {
      const d = Math.abs((bx - ax) * (ay - tmp[k][1]) - (ax - tmp[k][0]) * (by - ay)) / L;
      if (d > d0) { d0 = d; f = k; }
    }
    if (f >= 0 && d0 > tol) { keep2[f] = 1; stack.push([i, f], [f, j]); }
  }
  return pts.filter((_, k) => keep2[k]);
}

const area = r => {
  let a = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]);
  return Math.abs(a / 2);
};

const inv = proj4('EPSG:3035', 'EPSG:4326');
const result = [];
for (const ring of rings) {
  // drop the collinear corners of the cell edges first, then simplify
  const m = ring.map(toM).filter((p, i, a) => {
    const q = a[(i - 1 + a.length) % a.length];
    const n = a[(i + 1) % a.length];
    return (p[0] - q[0]) * (n[1] - p[1]) - (p[1] - q[1]) * (n[0] - p[0]) !== 0;
  });
  if (m.length < 4) continue;
  const s = dp(m, SIMPLIFY_M);
  if (s.length < 4 || area(s) / 1e6 < MIN_HOLE_KM2) continue;
  const ll = s.map(p => inv.forward(p).map(v => Math.round(v * 1000) / 1000));
  ll.push(ll[0]);
  result.push(ll);
}
result.sort((a, b) => b.length - a.length);

const data = JSON.parse(fs.readFileSync(OUT, 'utf8'));
const before = data.sea.length;
data.sea = result;
fs.writeFileSync(OUT, JSON.stringify(data));
console.log('sea rings', before, '→', result.length, '; points', result.reduce((a, r) => a + r.length, 0));
