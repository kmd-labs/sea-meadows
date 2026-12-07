// The Baltic in about 200 squares, each rated for the conditions seagrass (Zostera marina) needs, from the HELCOM /
// Protect Baltic predictors at 250 m and the rules of the app's potential model (baltic_model.py, HELCOM HUB AA.J1B7):
// seabed at 1–8 m, light (depth ≤ 2.5 × mean Secchi depth), mean bottom salinity > 6 PSU, soft seabed (dominant
// substrate sand, mud or coarse sediment, not hard). Per square: the share of its seabed at 1–8 m, and of that seabed the
// shares with enough light, enough salinity, soft substrate and all of them together (higher = better conditions).
//
// Usage: node conditions_grid.mjs [target squares, default 200]
// Raw downloads: data/raw/helcom_pred/ (git-ignored). Output: src/assets/data/conditions/grid.geojson
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { unzipSync } from 'fflate';
import { fromFile } from 'geotiff';
import proj4 from 'proj4';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..');
const RAW = path.join(ROOT, 'data', 'raw', 'helcom_pred');
const OUT = path.join(ROOT, 'src', 'assets', 'data', 'conditions');
const TARGET = Number(process.argv[2] || 200);

const GP = id => `https://maps.helcom.fi/arcgis/rest/services/MADS/tools/GPServer/getAndCompressDataSource/execute?id=${id}&f=json`;
const LAYERS = {
  depth: 'background28',
  secchi: 'background57',
  salinity: 'background48',
  sand: 'background51',
  soft: 'background59',
  coarse: 'background27',
  hard: 'background32'
};
// the potential model's rules (tools/pipeline/baltic_model.py)
const PHOTIC_K = 2.5;
const SAL_MIN = 6.0;
const DMIN = 1;
const DMAX = 8;
const CELL_KM2 = 0.0625;

proj4.defs('EPSG:3035', '+proj=laea +lat_0=52 +lon_0=10 +x_0=4321000 +y_0=3210000 +ellps=GRS80 +units=m +no_defs');
const toLL = proj4('EPSG:3035', 'EPSG:4326');

async function download(key, id) {
  const dir = path.join(RAW, key);
  const tif = fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true }).find(f => /\.tif$/i.test(String(f))) : null;
  if (tif) return path.join(dir, String(tif));
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const r = await (await fetch(GP(id))).json();
      const res = Object.fromEntries(r.results.map(x => [x.paramName, x.value]));
      if (res.error) throw new Error(res.error);
      const zip = new Uint8Array(await (await fetch(res.output_zip.url)).arrayBuffer());
      const files = unzipSync(zip);
      fs.mkdirSync(dir, { recursive: true });
      for (const [name, data] of Object.entries(files)) {
        if (name.endsWith('/')) continue;
        const p = path.join(dir, name);
        fs.mkdirSync(path.dirname(p), { recursive: true });
        fs.writeFileSync(p, data);
      }
      fs.writeFileSync(path.join(dir, '_mads.json'), JSON.stringify({ mads_id: id, metadata_id: res.metadata_id, zip: res.output_zip.url.split('/').pop() }, null, 1));
      const t = fs.readdirSync(dir, { recursive: true }).find(f => /\.tif$/i.test(String(f)));
      if (!t) throw new Error('no GeoTIFF in ' + key);
      console.log('downloaded', key);
      return path.join(dir, String(t));
    } catch (e) {
      console.log('retry', key, String(e));
      await new Promise(r => setTimeout(r, 8000 * (attempt + 1)));
    }
  }
  throw new Error('download failed: ' + key);
}

function inRing(ring, x, y) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function inGeom(g, x, y) {
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  return polys.some(p => {
    if (!inRing(p[0], x, y)) return false;
    return !p.slice(1).some(h => inRing(h, x, y));
  });
}

async function main() {
  fs.mkdirSync(RAW, { recursive: true });
  const files = {};
  for (const [k, id] of Object.entries(LAYERS)) files[k] = await download(k, id);
  const imgs = {};
  for (const [k, f] of Object.entries(files)) imgs[k] = await (await fromFile(f)).getImage();
  const ref = imgs.depth;
  const W = ref.getWidth();
  const H = ref.getHeight();
  const [ox, oy] = ref.getOrigin();
  const [rx, ry] = ref.getResolution();
  for (const [k, im] of Object.entries(imgs)) {
    const [o2x, o2y] = im.getOrigin();
    if (im.getWidth() !== W || im.getHeight() !== H || Math.abs(o2x - ox) > 1 || Math.abs(o2y - oy) > 1) throw new Error('grid differs: ' + k);
  }
  const noData = k => {
    const v = imgs[k].getGDALNoData();
    return v === null ? null : Number(v);
  };
  const ND = Object.fromEntries(Object.keys(imgs).map(k => [k, noData(k)]));
  console.log('grid', W, 'x', H, 'cell', rx, ry, 'origin', ox, oy);

  // one pass over the rasters: per 5 km block, the counts the squares are summed from (any square size that is a
  // multiple of 5 km can then be tried quickly)
  const B = 5000;
  const bx0 = Math.floor(ox / B);
  const by1 = Math.ceil(oy / B);
  const nbx = Math.ceil((ox + W * rx) / B) - bx0;
  const nby = by1 - Math.floor((oy + H * ry) / B);
  const blocks = new Map();
  const blk = (x, y) => {
    const k = (Math.floor(x / B) - bx0) * 100000 + (by1 - 1 - Math.floor(y / B));
    let b = blocks.get(k);
    if (!b) blocks.set(k, (b = { water: 0, shallow: 0, light: 0, salinity: 0, substrate: 0, all: 0 }));
    return b;
  };
  const STRIP = 200;
  const valid = (k, v) => Number.isFinite(v) && (ND[k] === null || v !== ND[k]) && v > -1e30;
  for (let r0 = 0; r0 < H; r0 += STRIP) {
    const h = Math.min(STRIP, H - r0);
    const win = [0, r0, W, r0 + h];
    const a = {};
    for (const k of Object.keys(imgs)) a[k] = (await imgs[k].readRasters({ window: win, interleave: false }))[0];
    for (let rr = 0; rr < h; rr++) {
      const y = oy + (r0 + rr + 0.5) * ry;
      for (let c = 0; c < W; c++) {
        const i = rr * W + c;
        const d = a.depth[i];
        if (!valid('depth', d) || d <= 0) continue;
        const x = ox + (c + 0.5) * rx;
        const b = blk(x, y);
        b.water++;
        if (d < DMIN || d > DMAX) continue;
        b.shallow++;
        const s = a.secchi[i];
        const light = valid('secchi', s) && d <= PHOTIC_K * s;
        const sal = a.salinity[i];
        const salty = valid('salinity', sal) && sal > SAL_MIN;
        const st = ['sand', 'soft', 'coarse', 'hard'].map(k => (valid(k, a[k][i]) ? a[k][i] : -1));
        let best = -1;
        let arg = -1;
        st.forEach((v, q) => {
          if (v > best) {
            best = v;
            arg = q;
          }
        });
        const soft = best >= 0 && arg <= 2;
        if (light) b.light++;
        if (salty) b.salinity++;
        if (soft) b.substrate++;
        if (light && salty && soft) b.all++;
      }
    }
    if (r0 % 2000 === 0) console.log('rows', r0, '/', H);
  }

  // each 5 km block's HELCOM sub-basin (by its centre; null outside the HELCOM area or with the centre on land)
  const subs = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'assets', 'data', 'baltic', 'subbasins.geojson'), 'utf8'));
  const blockSub = new Map();
  for (const k of blocks.keys()) {
    const [lo, la] = toLL.forward([(Math.floor(k / 100000) + bx0 + 0.5) * B, (by1 - 1 - (k % 100000) + 0.5) * B]);
    blockSub.set(k, subs.features.find(f => inGeom(f.geometry, lo, la))?.properties.name ?? null);
  }

  // the square size whose sea squares come closest to the target number: squares with at least 5% water, most of it
  // in the HELCOM area (the Skagerrak and the Oslofjord are left out, as on the rest of the map); each square takes the
  // sub-basin holding most of its water
  // ox, oy: the grid shifted by whole 5 km blocks (0 … m − 1), east and south
  const squaresFor = (sizeKm, ox = 0, oy = 0) => {
    const m = sizeKm / 5;
    const sq = new Map();
    for (const [k, b] of blocks) {
      const ix = Math.floor(k / 100000);
      const iy = k % 100000;
      const qx = Math.floor((ix + ox) / m);
      const qy = Math.floor((iy + oy) / m);
      const key = qx * 100000 + qy;
      let s = sq.get(key);
      if (!s) sq.set(key, (s = { qx, qy, water: 0, shallow: 0, light: 0, salinity: 0, substrate: 0, all: 0, votes: new Map() }));
      for (const f of ['water', 'shallow', 'light', 'salinity', 'substrate', 'all']) s[f] += b[f];
      const sub = blockSub.get(k);
      if (sub && b.water) s.votes.set(sub, (s.votes.get(sub) ?? 0) + b.water);
    }
    const cellsPerSquare = ((sizeKm * 1000) / rx) ** 2;
    return [...sq.values()]
      .map(s => {
        const ranked = [...s.votes].sort((a, b) => b[1] - a[1]);
        const helcom = ranked.reduce((a, [, n]) => a + n, 0);
        return { ...s, sub: ranked[0]?.[0] ?? null, helcom };
      })
      .filter(s => s.water >= 0.05 * cellsPerSquare && s.helcom >= 0.5 * s.water);
  };
  // the size (in 5 km steps) whose unshifted grid comes closest to the target; then, for the three closest sizes, the
  // shift of the grid (in 5 km blocks) that comes closest of all, the smallest shift first on a tie
  const sizes = [];
  for (let km = 40; km <= 150; km += 5) sizes.push({ km, n: squaresFor(km).length });
  sizes.sort((a, b) => Math.abs(a.n - TARGET) - Math.abs(b.n - TARGET) || a.km - b.km);
  let best = { ...sizes[0], ox: 0, oy: 0 };
  for (const { km } of sizes.slice(0, 3)) {
    const m = km / 5;
    for (let ox = 0; ox < m; ox++)
      for (let oy = 0; oy < m; oy++) {
        const n = squaresFor(km, ox, oy).length;
        const d = Math.abs(n - TARGET);
        const bd = Math.abs(best.n - TARGET);
        if (d < bd || (d === bd && km === best.km && ox + oy < best.ox + best.oy)) best = { km, n, ox, oy };
      }
  }
  const size = best.km * 1000;
  const m = best.km / 5;
  const sq = squaresFor(best.km, best.ox, best.oy);
  console.log('square size', best.km, 'km, grid shifted by', best.ox * 5, 'km east and', best.oy * 5, 'km south →', sq.length, 'squares');

  const x0 = bx0 * B;
  const yTop = by1 * B;
  const pct = (a, b) => (b ? Math.round((1000 * a) / b) / 10 : null);
  const features = sq
    .map(s => {
      const xa = x0 + (s.qx * m - best.ox) * B;
      const xb = xa + size;
      const ya = yTop - ((s.qy + 1) * m - best.oy) * B;
      const yb = ya + size;
      // the outline, densified so it bends with the map's projection
      const ring = [];
      const N = 8;
      for (let i = 0; i < N; i++) ring.push(toLL.forward([xa + ((xb - xa) * i) / N, yb]));
      for (let i = 0; i < N; i++) ring.push(toLL.forward([xb, yb - ((yb - ya) * i) / N]));
      for (let i = 0; i < N; i++) ring.push(toLL.forward([xb - ((xb - xa) * i) / N, ya]));
      for (let i = 0; i < N; i++) ring.push(toLL.forward([xa, ya + ((yb - ya) * i) / N]));
      ring.push(ring[0]);
      const [clon, clat] = toLL.forward([(xa + xb) / 2, (ya + yb) / 2]);
      const sub = s.sub;
      return {
        type: 'Feature',
        properties: {
          id: `${Math.round(xa / 1000)}E${Math.round(ya / 1000)}N`,
          subbasin: sub,
          lon: Math.round(clon * 100) / 100,
          lat: Math.round(clat * 100) / 100,
          water_km2: Math.round(s.water * CELL_KM2),
          shallow_km2: Math.round(s.shallow * CELL_KM2 * 10) / 10,
          all_km2: Math.round(s.all * CELL_KM2 * 10) / 10,
          depth_pct: pct(s.shallow, s.water),
          light_pct: pct(s.light, s.shallow),
          salinity_pct: pct(s.salinity, s.shallow),
          substrate_pct: pct(s.substrate, s.shallow),
          all_pct: pct(s.all, s.shallow)
        },
        geometry: { type: 'Polygon', coordinates: [ring.map(([lo, la]) => [Math.round(lo * 1e4) / 1e4, Math.round(la * 1e4) / 1e4])] }
      };
    })
    .sort((a, b) => (a.properties.id < b.properties.id ? -1 : 1));
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(
    path.join(OUT, 'grid.geojson'),
    JSON.stringify({
      type: 'FeatureCollection',
      square_km: best.km,
      shift_km: [best.ox * 5, best.oy * 5],
      rules: { depth_m: [DMIN, DMAX], photic_k: PHOTIC_K, salinity_min_psu: SAL_MIN, soft: 'dominant substrate sand, mud or coarse (not hard)' },
      source: 'HELCOM / Protect Baltic predictors, 250 m (metadata d1830d19-ddd7-42c5-a9e7-335a2a7df4d8)',
      features
    })
  );
  console.log('written', features.length, 'squares of', best.km, 'km');
}

await main();
