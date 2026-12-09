// Seagrass along Europe's coasts, for the story's map: 20 km squares (ETRS89-LAEA, EPSG:3035) with at least one record
// of a seagrass bed in EMODnet Seabed Habitats' "Seagrass cover (Essential Ocean Variable) in Europe", version 2025,
// over the land of Natural Earth (1:50m, public domain).
//
// The EMODnet layers are large (about 240,000 points and 650,000 polygons; the download is 450 MB), so they are read as
// images from EMODnet's map service (WMS), rendered in EPSG:3035 at 1 km per pixel, and a square counts when any pixel
// in it is drawn. Points are limited to records whose status is "Present" (about 14,000 others, mostly absences, are
// left out); the polygons are habitat maps of seagrass beds and are all used. A drawn point symbol is a few pixels
// wide, so a record can light a neighbouring square at most a few km away: the squares mark where seagrass beds were
// recorded, at about 20 km, not their area.
//
// Usage: node tools/pipeline/europe_seagrass.mjs
// Output: src/assets/data/europe_seagrass.json; raw downloads in data/raw/europe/ (git-ignored).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import proj4 from 'proj4';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const RAW = path.join(ROOT, 'data', 'raw', 'europe');
const OUT = path.join(ROOT, 'src', 'assets', 'data', 'europe_seagrass.json');
fs.mkdirSync(RAW, { recursive: true });

proj4.defs('EPSG:3035', '+proj=laea +lat_0=52 +lon_0=10 +x_0=4321000 +y_0=3210000 +ellps=GRS80 +units=m +no_defs');
const toLaea = proj4('EPSG:4326', 'EPSG:3035');

const WMS = 'https://ows.emodnet-seabedhabitats.eu/geoserver/emodnet_view/wms';
const LAND_URL = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_land.geojson';
const CELL = 20000;
const PX = 1000;
const TILE = 2000;
// Europe from Portugal and the Canaries' latitude to the North Cape, and east to the Black Sea
const LON = [-12, 42];
const LAT = [34, 71.5];

// the box in EPSG:3035, from the projected edges of the lon/lat box, snapped to the cell grid
function laeaBox() {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i <= 40; i++) {
    const lon = LON[0] + ((LON[1] - LON[0]) * i) / 40;
    const lat = LAT[0] + ((LAT[1] - LAT[0]) * i) / 40;
    for (const [a, b] of [[lon, LAT[0]], [lon, LAT[1]], [LON[0], lat], [LON[1], lat]]) {
      const [x, y] = toLaea.forward([a, b]);
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
  }
  const snap = (v, up) => (up ? Math.ceil(v / CELL) : Math.floor(v / CELL)) * CELL;
  return [snap(x0, false), snap(y0, false), snap(x1, true), snap(y1, true)];
}

async function fetchCached(url, file) {
  const p = path.join(RAW, file);
  if (fs.existsSync(p) && fs.statSync(p).size > 0) return fs.readFileSync(p);
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(300000) });
      if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
      const buf = Buffer.from(await r.arrayBuffer());
      if (r.headers.get('content-type')?.includes('xml')) throw new Error(buf.toString('utf8').slice(0, 400));
      fs.writeFileSync(p, buf);
      return buf;
    } catch (e) {
      console.warn(`  ${file}: attempt ${attempt} failed: ${e.message}`);
      await new Promise(r => setTimeout(r, 4000 * attempt));
    }
  }
  throw new Error(`could not fetch ${url}`);
}

// ── the seagrass squares ──────────────────────────────────────────────────────
async function seagrassCells(box) {
  const [bx0, by0, bx1, by1] = box;
  const nx = (bx1 - bx0) / CELL;
  const ny = (by1 - by0) / CELL;
  const lit = new Uint8Array(nx * ny);
  const layers = [
    { name: 'seagrass_eov_points_2025', cql: "seabedstat='Present'" },
    { name: 'seagrass_eov_poly_2025', cql: null }
  ];
  const span = TILE * PX;
  for (const L of layers) {
    let n = 0;
    for (let tx = bx0; tx < bx1; tx += span) {
      for (let ty = by0; ty < by1; ty += span) {
        const w = Math.round(Math.min(span, bx1 - tx) / PX);
        const h = Math.round(Math.min(span, by1 - ty) / PX);
        const q = new URLSearchParams({
          service: 'WMS', version: '1.1.1', request: 'GetMap', layers: `emodnet_view:${L.name}`, styles: '',
          srs: 'EPSG:3035', bbox: [tx, ty, tx + w * PX, ty + h * PX].join(','), width: String(w), height: String(h),
          format: 'image/png', transparent: 'true'
        });
        if (L.cql) q.set('CQL_FILTER', L.cql);
        const buf = await fetchCached(`${WMS}?${q}`, `${L.name}_${tx}_${ty}.png`);
        const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
        for (let py = 0; py < info.height; py++) {
          for (let pxl = 0; pxl < info.width; pxl++) {
            if (data[(py * info.width + pxl) * 4 + 3] < 16) continue;
            // the pixel's centre in EPSG:3035 (rows run from the top, i.e. from the north)
            const x = tx + (pxl + 0.5) * PX;
            const y = ty + h * PX - (py + 0.5) * PX;
            const i = Math.floor((x - bx0) / CELL);
            const j = Math.floor((y - by0) / CELL);
            if (i >= 0 && i < nx && j >= 0 && j < ny && !lit[j * nx + i]) {
              lit[j * nx + i] = 1;
              n++;
            }
          }
        }
      }
    }
    console.log(`${L.name}: ${n} new squares`);
  }
  const cells = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (lit[j * nx + i]) cells.push([i, j]);
  return { nx, ny, cells };
}

// ── the land ──────────────────────────────────────────────────────────────────
function clipRing(ring, [x0, y0, x1, y1]) {
  // Sutherland–Hodgman against the four edges of the box
  const edges = [
    [p => p[0] >= x0, (a, b) => [x0, a[1] + ((b[1] - a[1]) * (x0 - a[0])) / (b[0] - a[0])]],
    [p => p[0] <= x1, (a, b) => [x1, a[1] + ((b[1] - a[1]) * (x1 - a[0])) / (b[0] - a[0])]],
    [p => p[1] >= y0, (a, b) => [a[0] + ((b[0] - a[0]) * (y0 - a[1])) / (b[1] - a[1]), y0]],
    [p => p[1] <= y1, (a, b) => [a[0] + ((b[0] - a[0]) * (y1 - a[1])) / (b[1] - a[1]), y1]]
  ];
  let out = ring;
  for (const [inside, cut] of edges) {
    const input = out;
    out = [];
    for (let k = 0; k < input.length; k++) {
      const a = input[(k + input.length - 1) % input.length];
      const b = input[k];
      if (inside(b)) {
        if (!inside(a)) out.push(cut(a, b));
        out.push(b);
      } else if (inside(a)) out.push(cut(a, b));
    }
    if (!out.length) break;
  }
  return out;
}

function simplify(pts, tol) {
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let best = -1, dmax = tol;
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
    for (let k = a + 1; k < b; k++) {
      const d = Math.abs(dy * pts[k][0] - dx * pts[k][1] + bx * ay - by * ax) / len;
      if (d > dmax) { dmax = d; best = k; }
    }
    if (best > 0) { keep[best] = 1; stack.push([a, best], [best, b]); }
  }
  return pts.filter((_, k) => keep[k]);
}

const area = r => Math.abs(r.reduce((s, p, k) => { const q = r[(k + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;

async function land(box) {
  const gj = JSON.parse((await fetchCached(LAND_URL, 'ne_50m_land.geojson')).toString('utf8'));
  const rings = [];
  for (const f of gj.features) {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const poly of polys) {
      for (const ring of poly) {
        // only rings that come near the box (in degrees, with a margin)
        if (!ring.some(([lon, lat]) => lon > LON[0] - 15 && lon < LON[1] + 15 && lat > LAT[0] - 8 && lat < LAT[1] + 8)) continue;
        // first cut to a generous window in degrees: far vertices (e.g. the east of Asia) do not project sensibly
        // GeoJSON rings repeat their first point at the end; drop it, so the ring has no zero-length closing edge
        const open = ring.length > 1 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1] ? ring.slice(0, -1) : ring;
        const near = clipRing(open, [LON[0] - 40, LAT[0] - 15, LON[1] + 60, 89.5]);
        if (near.length < 3) continue;
        const proj = near.map(c => toLaea.forward(c));
        const clipped = clipRing(proj, box);
        if (clipped.length < 3) continue;
        // as an open line: a closed ring starts and ends at one point, which would leave Douglas–Peucker no baseline
        const simple = simplify(clipped, 2500);
        if (simple.length < 3 || area(simple) < 400e6) continue;
        rings.push(simple.map(([x, y]) => [Math.round((x - box[0]) / 1000), Math.round((y - box[1]) / 1000)]));
      }
    }
  }
  return rings;
}

const box = laeaBox();
console.log('box (EPSG:3035):', box.join(', '));
const sg = await seagrassCells(box);
const rings = await land(box);
const out = {
  about:
    'Seagrass along Europe’s coasts: 20 km squares (EPSG:3035) with at least one record of a seagrass bed (points with status “Present”, and mapped polygons) in EMODnet Seabed Habitats, “Seagrass cover (Essential Ocean Variable) in Europe and the Caribbean”, version 2025 (CC BY 4.0), read from its WMS at 1 km per pixel; land from Natural Earth 1:50m (public domain). Coordinates in km from the box’s south-west corner. tools/pipeline/europe_seagrass.mjs',
  retrieved: new Date().toISOString().slice(0, 10),
  crs: 'EPSG:3035',
  box,
  cellKm: CELL / 1000,
  size: [(box[2] - box[0]) / 1000, (box[3] - box[1]) / 1000],
  cells: sg.cells,
  land: rings
};
fs.writeFileSync(OUT, JSON.stringify(out));
console.log(`${sg.cells.length} squares, ${rings.length} land rings, ${(fs.statSync(OUT).size / 1024).toFixed(0)} KB → ${path.relative(ROOT, OUT)}`);
