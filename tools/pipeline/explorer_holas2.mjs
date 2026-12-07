/**
 * HELCOM HOLAS 2 Zostera marina distribution as 5 km squares, for the multi-source explorer.
 *
 * Source: "Zostera marina distribution (HOLAS 2)", HELCOM metadata record ca327bb1-d3cb-46c2-8316-f5f62f889090.
 * The MADS map service no longer serves this layer (MADS/Biodiversity/MapServer/6 answers 404 since at least
 * 2026-12-06), so the official download linked from the metadata record is used:
 *   https://maps.helcom.fi/website/download/HOLAS%20II%202011-2015%20indicators%20and%20assessments%20data/Zostera_marina_distribution.zip
 * It holds EC_12.tif: EPSG:3857, 1000 m pixels, 1 = presence, 0 = absence, -9999 = no data. HELCOM generalised the
 * point, polygon and modelled (Estonia) records of 1995–2016 to 5 × 5 km squares of an EPSG:3035 grid and then
 * resampled them to that raster. The squares sit on the same grid as HOLAS 3 (x origin 0, y origin 2 km; checked:
 * 943 of 947 squares are pure), so each pixel is given back to its square here and every square is traced as one
 * polygon. Unlike HOLAS 3, HOLAS 2 is not cut to depths under 10 m.
 *
 * When the HOLAS 3 raster (EC_22.tif, MADS id biodiversity130) can be fetched as well, each square also records how
 * many of its pixels HOLAS 3 assessed (depth < 10 m; value 3 = not assessed), and the summary counts the squares in
 * both assessments. Squares with no shallow pixels cannot appear in HOLAS 3 at all, whatever the seabed holds.
 *
 * Licence (metadata record): "Data can be used freely given that the source is cited as 'HELCOM HOLAS II Dataset:
 * Zostera marina distribution (2018)'."
 *
 * Usage:  node tools/pipeline/explorer_holas2.mjs
 * Output: src/assets/data/explorer/holas2_zostera.geojson, the "holas2" section of src/assets/data/explorer/stats.json;
 *         raw files in data/raw/helcom/holas2_zostera/ and data/raw/helcom/zostera_holas3/ (git-ignored)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { unzipSync } from 'fflate';
import { fromArrayBuffer } from 'geotiff';
import proj4 from 'proj4';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const RAW = path.join(ROOT, 'data', 'raw', 'helcom');
const OUT = path.join(ROOT, 'src', 'assets', 'data', 'explorer');
const HOLAS2_ZIP =
  'https://maps.helcom.fi/website/download/HOLAS%20II%202011-2015%20indicators%20and%20assessments%20data/Zostera_marina_distribution.zip';
const GP = 'https://maps.helcom.fi/arcgis/rest/services/MADS/tools/GPServer/getAndCompressDataSource/execute?id={}&f=json';
const GRID = 5000;
const OY = 2000;
const R = 6378137;

proj4.defs('EPSG:3035', '+proj=laea +lat_0=52 +lon_0=10 +x_0=4321000 +y_0=3210000 +ellps=GRS80 +units=m +no_defs');
const toLaea = proj4('EPSG:3857', 'EPSG:3035');
const toLonLat = (x, y) => [(x / R) * (180 / Math.PI), (2 * Math.atan(Math.exp(y / R)) - Math.PI / 2) * (180 / Math.PI)];

async function download(url, file) {
  if (fs.existsSync(file)) return fs.readFileSync(file);
  console.log('download', url);
  const r = await fetch(url, { headers: { 'User-Agent': 'sea-meadows-pipeline/1.0 (open-source research app)' } });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
  return buf;
}

/** The first GeoTIFF in a zip archive, as an ArrayBuffer. */
function tiffFromZip(buf, name) {
  const files = unzipSync(new Uint8Array(buf));
  const key = Object.keys(files).find(k => k.toLowerCase().endsWith(name.toLowerCase()));
  if (!key) throw new Error(`${name} not in archive: ${Object.keys(files).join(', ')}`);
  const a = files[key];
  return a.buffer.slice(a.byteOffset, a.byteOffset + a.byteLength);
}

async function readRaster(ab) {
  const im = await (await fromArrayBuffer(ab)).getImage();
  const [band] = await im.readRasters();
  const [x0, y0] = im.getOrigin();
  const [rx, ry] = im.getResolution();
  return { band, w: im.getWidth(), h: im.getHeight(), x0, y0, rx, ry };
}

/** HOLAS 3 Zostera raster through the MADS download tool (as helcom_fetch.py does); null when the service fails. */
async function holas3Raster() {
  const zip = path.join(RAW, 'zostera_holas3', 'biodiversity130.zip');
  try {
    if (!fs.existsSync(zip)) {
      const r = await fetch(GP.replace('{}', 'biodiversity130'), { signal: AbortSignal.timeout(600_000) });
      const res = Object.fromEntries((await r.json()).results.map(x => [x.paramName, x.value]));
      if (res.error) throw new Error(res.error);
      await download(res.output_zip.url, zip);
    }
    return await readRaster(tiffFromZip(fs.readFileSync(zip), 'EC_22.tif'));
  } catch (e) {
    console.warn('HOLAS 3 raster not available, shallow-pixel counts skipped:', e.message);
    return null;
  }
}

/**
 * Outlines of labelled cells: one set of rings per label. Each cell edge between two different labels becomes a
 * directed edge with its own label on the left (counter-clockwise exteriors in grid space, y down → clockwise on the
 * map, fixed after projection), chained into closed rings.
 */
function traceLabels(lab, w, h) {
  const out = new Map(); // label -> Map(startKey -> [ends])
  const key = (i, j) => j * (w + 1) + i;
  const add = (l, a, b) => {
    let m = out.get(l);
    if (!m) out.set(l, (m = new Map()));
    const list = m.get(a);
    if (list) list.push(b);
    else m.set(a, [b]);
  };
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const l = lab[j * w + i];
      if (!l) continue;
      // clockwise around the cell in grid space (y down): top, right, bottom, left
      if (j === 0 || lab[(j - 1) * w + i] !== l) add(l, key(i, j), key(i + 1, j));
      if (i === w - 1 || lab[j * w + i + 1] !== l) add(l, key(i + 1, j), key(i + 1, j + 1));
      if (j === h - 1 || lab[(j + 1) * w + i] !== l) add(l, key(i + 1, j + 1), key(i, j + 1));
      if (i === 0 || lab[j * w + i - 1] !== l) add(l, key(i, j + 1), key(i, j));
    }
  const rings = new Map();
  for (const [l, m] of out) {
    const list = [];
    for (const [start] of m) {
      while (m.get(start)?.length) {
        const ring = [start];
        let cur = m.get(start).pop();
        while (cur !== start) {
          ring.push(cur);
          const nexts = m.get(cur);
          if (!nexts?.length) throw new Error(`open outline of square ${l}`);
          cur = nexts.pop();
        }
        list.push(ring.map(k => [k % (w + 1), Math.floor(k / (w + 1))]));
      }
    }
    rings.set(l, list);
  }
  return rings;
}

/** Drops the vertices in the middle of straight runs (grid outlines are axis-aligned). */
function simplify(ring) {
  const n = ring.length;
  return ring.filter((p, k) => {
    const a = ring[(k - 1 + n) % n];
    const b = ring[(k + 1) % n];
    return !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1]));
  });
}

const signedArea = r => r.reduce((s, p, k) => s + (r[(k + 1) % r.length][0] - p[0]) * (r[(k + 1) % r.length][1] + p[1]), 0) / -2;
function inside([x, y], r) {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++)
    if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c;
  return c;
}

/** Rings (closed, lon/lat) into GeoJSON polygon(s): exteriors counter-clockwise, holes clockwise inside them. */
function toGeometry(rings) {
  const shells = [];
  const holes = [];
  for (const r of rings) (signedArea(r) > 0 ? shells : holes).push(r);
  const polys = shells.map(s => [s]);
  for (const hole of holes) {
    const owner = polys.find(p => inside(hole[0], p[0]));
    if (owner) owner.push(hole);
  }
  const close = r => [...r, r[0]];
  const c = polys.map(p => p.map(close));
  return c.length === 1 ? { type: 'Polygon', coordinates: c[0] } : { type: 'MultiPolygon', coordinates: c };
}

const blockOf = (X, Y) => [Math.floor(X / GRID), Math.floor((Y - OY) / GRID)];

/** Block keys of the HOLAS 3 squares already published (then_now.py): the centroid of a square's cells lies in it. */
function holas3Blocks() {
  const fc = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'assets', 'data', 'baltic', 'zostera_now.geojson'), 'utf8'));
  const keys = new Set();
  const toL = proj4('EPSG:4326', 'EPSG:3035');
  for (const f of fc.features) {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    let sx = 0, sy = 0, sa = 0;
    for (const p of polys) {
      const r = p[0].map(c => toL.forward(c));
      const a = signedArea(r);
      const cx = r.reduce((s, q) => s + q[0], 0) / r.length;
      const cy = r.reduce((s, q) => s + q[1], 0) / r.length;
      sx += cx * Math.abs(a); sy += cy * Math.abs(a); sa += Math.abs(a);
    }
    const [bx, by] = blockOf(sx / sa, sy / sa);
    keys.add(`${bx}_${by}`);
  }
  return keys;
}

async function main() {
  const zip = await download(HOLAS2_ZIP, path.join(RAW, 'holas2_zostera', 'Zostera_marina_distribution.zip'));
  const h2 = await readRaster(tiffFromZip(zip, 'EC_12.tif'));
  const h3 = await holas3Raster();
  if (h3 && (h3.w !== h2.w || h3.h !== h2.h || Math.abs(h3.x0 - h2.x0) > 1 || Math.abs(h3.y0 - h2.y0) > 1))
    throw new Error('HOLAS 3 raster is not on the HOLAS 2 grid');

  // a label per 5 km square; pixels carry the label of the square their centre falls in
  const lab = new Int32Array(h2.w * h2.h);
  const blocks = new Map(); // key -> { label, bx, by, cells, shallow }
  for (let k = 0; k < h2.band.length; k++) {
    if (h2.band[k] !== 1) continue;
    const i = k % h2.w;
    const j = Math.floor(k / h2.w);
    const [X, Y] = toLaea.forward([h2.x0 + (i + 0.5) * h2.rx, h2.y0 + (j + 0.5) * h2.ry]);
    const [bx, by] = blockOf(X, Y);
    const bk = `${bx}_${by}`;
    let b = blocks.get(bk);
    if (!b) blocks.set(bk, (b = { label: blocks.size + 1, bx, by, cells: 0, shallow: h3 ? 0 : null }));
    b.cells++;
    if (h3 && h3.band[k] !== 3 && h3.band[k] !== -9999) b.shallow++;
    lab[k] = b.label;
  }
  const byLabel = new Map([...blocks.values()].map(b => [b.label, b]));
  const now = holas3Blocks();
  const rings = traceLabels(lab, h2.w, h2.h);
  const features = [];
  for (const [l, list] of rings) {
    const b = byLabel.get(l);
    const lonlat = list.map(r =>
      simplify(r).map(([i, j]) => {
        const [lon, lat] = toLonLat(h2.x0 + i * h2.rx, h2.y0 + j * h2.ry);
        return [Math.round(lon * 1e4) / 1e4, Math.round(lat * 1e4) / 1e4];
      })
    );
    // grid space has y down: the traced rings run clockwise on the map; reverse them so exteriors are counter-clockwise
    const geom = toGeometry(lonlat.map(r => r.slice().reverse()));
    const id = `E${b.bx * 5}N${b.by * 5 + OY / 1000}`;
    features.push({
      type: 'Feature',
      properties: { id, cells: b.cells, ...(b.shallow !== null ? { shallow: b.shallow } : {}), in_holas3: now.has(`${b.bx}_${b.by}`) },
      geometry: geom
    });
  }
  features.sort((a, b) => (a.properties.id < b.properties.id ? -1 : 1));
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'holas2_zostera.geojson'), JSON.stringify({ type: 'FeatureCollection', features }));

  const both = features.filter(f => f.properties.in_holas3).length;
  const deepOnly = h3 ? features.filter(f => f.properties.shallow === 0).length : null;
  const statsFile = path.join(OUT, 'stats.json');
  const stats = fs.existsSync(statsFile) ? JSON.parse(fs.readFileSync(statsFile, 'utf8')) : {};
  stats.holas2 = {
    squares: features.length,
    cells_1km: [...blocks.values()].reduce((s, b) => s + b.cells, 0),
    in_holas3: both,
    holas3_squares: now.size,
    holas3_only: now.size - both,
    holas2_only: features.length - both,
    holas2_only_no_shallow: deepOnly,
    grid: 'EPSG:3035 5 km, x origin 0, y origin 2 km (as HOLAS 3)',
    retrieved: new Date().toISOString().slice(0, 10)
  };
  fs.writeFileSync(statsFile, JSON.stringify(stats, null, 1));
  console.log(JSON.stringify(stats.holas2));
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
