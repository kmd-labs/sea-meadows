// Shared helpers for the S2 compositing experiment (research only; not used by the app).
// Grid: the project's 20 x 20 km site frames (tools/pipeline/sites.json, read-only) resampled to 20 m (1000 x 1000).
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { fromUrl, fromFile } from "geotiff";
import proj4 from "proj4";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, "..", "..", "..");
export const WORK = path.join(ROOT, "data", "work", "s2_compositing");
export const DOCS = path.join(ROOT, "docs", "research", "s2-compositing");
export const SITES = Object.fromEntries(
  JSON.parse(fs.readFileSync(path.join(ROOT, "tools", "pipeline", "sites.json"), "utf8")).sites.map((s) => [s.id, s]));

export const STAC = "https://earth-search.aws.element84.com/v1";
export const COLL = "sentinel-2-l2a";
export const RES = 20;                       // m; statistics resolution of this experiment
export const N = 1000;                       // 20 km / 20 m
export const BAD_SCL = [0, 1, 3, 8, 9, 10, 11];   // as tools/pipeline/common.py
export const CLOUD_MIN_PX = 25;              // 1 ha at 20 m (pipeline: 100 px at 10 m)
export const CLOUD_BUF_M = 1000;             // pipeline: 100 px at 10 m
// asset key -> [S2 band, native resolution]
export const BANDS = { blue: ["B02", 10], green: ["B03", 10], red: ["B04", 10], nir: ["B08", 10],
  rededge1: ["B05", 20], rededge2: ["B06", 20], swir16: ["B11", 20] };
export const WL = { blue: 490, green: 560, red: 665, nir: 842, rededge1: 705, rededge2: 740, swir16: 1610 };

export const mkdirp = (d) => fs.mkdirSync(d, { recursive: true });
export const readJSON = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
export const writeJSON = (f, o) => { mkdirp(path.dirname(f)); fs.writeFileSync(f, JSON.stringify(o, null, 1)); };
export const siteDir = (sid) => path.join(WORK, sid);
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// frame bounds (as common.site_bounds: x0, y0 = lower-left; top = y0 + size)
export function frame(s) { return { x0: s.x0, y0: s.y0, x1: s.x0 + s.size_m, y1: s.y0 + s.size_m, epsg: s.epsg }; }

// ---------- STAC ----------
export async function stacSearch(s, start, end, maxCloud = 80) {
  let body = { collections: [COLL], bbox: s.bbox_wgs84, datetime: `${start}T00:00:00Z/${end}T23:59:59Z`, limit: 200,
    query: { "eo:cloud_cover": { lt: maxCloud } } };
  const all = [];
  let url = `${STAC}/search`;
  for (let page = 0; page < 20; page++) {
    const r = await retry(() => fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
      .then((x) => { if (!x.ok) throw new Error("STAC " + x.status); return x.json(); }));
    all.push(...r.features);
    const next = (r.links || []).find((l) => l.rel === "next");
    if (!next) break;
    url = next.href; body = next.body || body;
  }
  return all;
}
export const itemVersion = (id) => { const m = id.match(/_(\d+)_L2A$/); return m ? +m[1] : 0; };
// Keep the frame's MGRS tile and one item per key with the highest processing version (_N_ in the id).
// mode "acq": key = platform + sensing minute (true duplicates = reprocessed versions of one acquisition);
// mode "day": key = date, exactly as s2_fetch.py (drops a second acquisition from the other relative orbit on that day).
// Items are visited in STAC return order, as pystac-client does in s2_fetch.py (ties keep the first item).
export function dedupe(items, tile, mode = "acq") {
  const by = {};
  for (const it of items) {
    if (!it.id.includes(tile)) continue;
    const p = it.properties;
    const k = mode === "day" ? p.datetime.slice(0, 10) : p.platform + "_" + p.datetime.slice(0, 16);
    if (!by[k] || itemVersion(it.id) > itemVersion(by[k].id)) by[k] = it;
  }
  return Object.values(by).sort((a, b) => a.properties.datetime.localeCompare(b.properties.datetime));
}

// ---------- COG reading ----------
export async function retry(fn, n = 5) {
  let err;
  for (let i = 0; i < n; i++) {
    try { return await fn(); } catch (e) { err = e; await sleep(1000 * (i + 1) ** 2); }
  }
  throw err;
}
// Read one band of an Earth Search item onto the 20 m frame grid. 10 m bands come from COG overview level 1 (20 m).
export async function readBand(item, key, s) {
  const a = item.assets[key];
  const [t0, , ox, , t4, oy] = a["proj:transform"];   // [res,0,x0,0,-res,y0]
  const native = t0;
  return retry(async () => {
    const tiff = await fromUrl(a.href, { allowFullFile: false });
    const count = await tiff.getImageCount();
    let img = null;
    for (let i = 0; i < count; i++) {
      const im = await tiff.getImage(i);
      const res = (a["proj:shape"][1] * native) / im.getWidth();
      if (Math.abs(res - RES) < 0.01) { img = im; break; }
    }
    if (!img) throw new Error(`no ${RES} m level in ${a.href}`);
    const f = frame(s);
    const c0 = Math.round((f.x0 - ox) / RES), r0 = Math.round((oy - f.y1) / RES);
    if (c0 < 0 || r0 < 0 || c0 + N > img.getWidth() || r0 + N > img.getHeight()) throw new Error("frame outside tile " + item.id);
    const ras = await img.readRasters({ window: [c0, r0, c0 + N, r0 + N], interleave: false });
    return ras[0];
  });
}
export async function pool(items, n, fn) {
  const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); }
  }));
  return out;
}

// ---------- compact binary cache ----------
export function saveArr(f, arr) { mkdirp(path.dirname(f)); fs.writeFileSync(f + ".tmp", zlib.deflateSync(Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength), { level: 4 })); fs.renameSync(f + ".tmp", f); }
export function loadArr(f, Type) { const b = zlib.inflateSync(fs.readFileSync(f)); return new Type(b.buffer, b.byteOffset, b.byteLength / Type.BYTES_PER_ELEMENT); }

// ---------- bathymetry: EMODnet DTM mean via WCS (as common.site_depth), bilinear onto the 20 m grid ----------
const WCS = "https://ows.emodnet-bathymetry.eu/wcs?service=WCS&version=2.0.1&request=GetCoverage&coverageId=emodnet__mean&format=image/tiff";
export async function siteDepth(s) {
  const cache = path.join(siteDir(s.id), "depth20.f32");
  if (fs.existsSync(cache)) return loadArr(cache, Float32Array);
  const tif = path.join(WORK, "raw", "bathy", `${s.id}.tif`);
  if (!fs.existsSync(tif)) {
    const b = s.bbox_wgs84, pad = 0.05;
    const url = `${WCS}&subset=Long(${b[0] - pad},${b[2] + pad})&subset=Lat(${b[1] - pad},${b[3] + pad})`;
    const buf = Buffer.from(await (await retry(() => fetch(url))).arrayBuffer());
    mkdirp(path.dirname(tif)); fs.writeFileSync(tif, buf);
  }
  const t = await fromFile(tif); const im = await t.getImage();
  const [ox, oy] = im.getOrigin(); const rx = Math.abs(im.getResolution()[0]), ry = -Math.abs(im.getResolution()[1]);   // north-up grid
  const W = im.getWidth(), H = im.getHeight();
  const src = (await im.readRasters())[0];
  const P = proj4(utmDef(s.epsg), "EPSG:4326");
  const f = frame(s); const out = new Float32Array(N * N).fill(NaN);
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const x = f.x0 + (c + 0.5) * RES, y = f.y1 - (r + 0.5) * RES;
    const [lon, lat] = P.forward([x, y]);
    const fx = (lon - ox) / rx - 0.5, fy = (lat - oy) / ry - 0.5;
    const i0 = Math.floor(fx), j0 = Math.floor(fy), dx = fx - i0, dy = fy - j0;
    if (i0 < 0 || j0 < 0 || i0 + 1 >= W || j0 + 1 >= H) continue;
    const v = (i, j) => src[j * W + i];
    out[r * N + c] = v(i0, j0) * (1 - dx) * (1 - dy) + v(i0 + 1, j0) * dx * (1 - dy) + v(i0, j0 + 1) * (1 - dx) * dy + v(i0 + 1, j0 + 1) * dx * dy;
  }
  saveArr(cache, out);
  return out;
}
export function utmDef(epsg) { const z = epsg % 100; return `+proj=utm +zone=${z} +datum=WGS84 +units=m +no_defs`; }
export function toUTM(s) { return proj4("EPSG:4326", utmDef(s.epsg)); }

// ---------- raster ops on N x N grids ----------
// squared Euclidean distance transform (Felzenszwalb & Huttenlocher); feature = true pixels; returns distance in px
export function edt(feature, W = N, H = N) {
  const INF = 1e20; const f = new Float64Array(Math.max(W, H)); const d = new Float64Array(Math.max(W, H));
  const v = new Int32Array(Math.max(W, H)); const z = new Float64Array(Math.max(W, H) + 1);
  const g = new Float64Array(W * H);
  for (let i = 0; i < W * H; i++) g[i] = feature[i] ? 0 : INF;
  const pass = (n) => {
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < n; q++) {
      let s_;
      while (true) { const p = v[k]; s_ = ((f[q] + q * q) - (f[p] + p * p)) / (2 * q - 2 * p); if (s_ <= z[k]) { k--; } else break; }
      k++; v[k] = q; z[k] = s_; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const p = v[k]; d[q] = (q - p) * (q - p) + f[p]; }
  };
  for (let c = 0; c < W; c++) { for (let r = 0; r < H; r++) f[r] = g[r * W + c]; pass(H); for (let r = 0; r < H; r++) g[r * W + c] = d[r]; }
  const out = new Float32Array(W * H);
  for (let r = 0; r < H; r++) { for (let c = 0; c < W; c++) f[c] = g[r * W + c]; pass(W); for (let c = 0; c < W; c++) out[r * W + c] = Math.sqrt(d[c]); }
  return out;
}
// 4-connected components (scipy.ndimage.label default); returns {lab: Int32Array, sizes: Int32Array (index = label)}
export function label(mask, W = N, H = N) {
  const lab = new Int32Array(W * H); const sizes = [0]; const stack = new Int32Array(W * H);
  let n = 0;
  for (let i = 0; i < W * H; i++) {
    if (!mask[i] || lab[i]) continue;
    n++; let sp = 0; stack[sp++] = i; lab[i] = n; let cnt = 0;
    while (sp) {
      const p = stack[--sp]; cnt++; const r = (p / W) | 0, c = p - r * W;
      if (c > 0 && mask[p - 1] && !lab[p - 1]) { lab[p - 1] = n; stack[sp++] = p - 1; }
      if (c < W - 1 && mask[p + 1] && !lab[p + 1]) { lab[p + 1] = n; stack[sp++] = p + 1; }
      if (r > 0 && mask[p - W] && !lab[p - W]) { lab[p - W] = n; stack[sp++] = p - W; }
      if (r < H - 1 && mask[p + W] && !lab[p + W]) { lab[p + W] = n; stack[sp++] = p + W; }
    }
    sizes.push(cnt);
  }
  return { lab, sizes: Int32Array.from(sizes), n };
}
export function dilate(mask, iters, W = N, H = N) {
  let a = Uint8Array.from(mask);
  for (let k = 0; k < iters; k++) {
    const b = Uint8Array.from(a);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const i = r * W + c; if (a[i]) continue;
      if ((c > 0 && a[i - 1]) || (c < W - 1 && a[i + 1]) || (r > 0 && a[i - W]) || (r < H - 1 && a[i + W])) b[i] = 1;
    }
    a = b;
  }
  return a;
}

// ---------- statistics ----------
export function quantile(arr, q) {   // arr: plain array or typed array (will be copied & sorted), NaN removed
  const a = Float64Array.from(arr).filter((x) => Number.isFinite(x)).sort();
  if (!a.length) return NaN;
  const pos = (a.length - 1) * q, lo = Math.floor(pos), hi = Math.min(lo + 1, a.length - 1);
  return a[lo] + (a[hi] - a[lo]) * (pos - lo);   // numpy 'linear' interpolation
}
export const median = (a) => quantile(a, 0.5);
export function pick(arr, mask) { const o = []; for (let i = 0; i < mask.length; i++) if (mask[i]) o.push(arr[i]); return o; }
export function pearson(x, y) {
  const n = x.length; if (n < 3) return NaN;
  let mx = 0, my = 0; for (let i = 0; i < n; i++) { mx += x[i]; my += y[i]; } mx /= n; my /= n;
  let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { const a = x[i] - mx, b = y[i] - my; sxy += a * b; sxx += a * a; syy += b * b; }
  return sxy / Math.sqrt(sxx * syy);
}
export function ranks(x) {
  const idx = Array.from(x.keys()).sort((a, b) => x[a] - x[b]); const r = new Float64Array(x.length);
  for (let i = 0; i < idx.length;) { let j = i; while (j + 1 < idx.length && x[idx[j + 1]] === x[idx[i]]) j++; const rk = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[idx[k]] = rk; i = j + 1; }
  return r;
}
export const spearman = (x, y) => pearson(ranks(x), ranks(y));
// Mann-Whitney AUC = P(score_pos > score_neg) + 0.5 P(tie)
export function auc(pos, neg) {
  const np = pos.length, nn = neg.length; if (!np || !nn) return { auc: NaN, n_pos: np, n_neg: nn };
  const all = new Float64Array(np + nn); all.set(pos); all.set(neg, np);
  const r = ranks(all); let sp = 0; for (let i = 0; i < np; i++) sp += r[i];
  return { auc: (sp - np * (np + 1) / 2) / (np * nn), n_pos: np, n_neg: nn };
}
export const round = (x, d = 4) => (x === null || x === undefined || !Number.isFinite(x) ? null : +x.toFixed(d));

// ---------- writers ----------
// Minimal GeoTIFF writer (single band, deflate-compressed strips, projected UTM CRS). geotiff.js 2.x writeArrayBuffer
// casts all values to 8-bit (encodeImage uses new Uint8Array(values)), so float/uint16 layers need this.
export function writeGeoTIFF(file, arr, { epsg, x0, ytop, res, nodata = null, description = "" }) {
  const W = N, H = N;
  const fmt = arr instanceof Float32Array ? [3, 32] : arr instanceof Uint16Array ? [1, 16] : arr instanceof Int16Array ? [2, 16] : [1, 8];
  const bps = fmt[1] / 8; const RPS = 16; const nStrips = Math.ceil(H / RPS);
  const bytes = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength);
  const strips = []; for (let s = 0; s < nStrips; s++) strips.push(zlib.deflateSync(bytes.subarray(s * RPS * W * bps, Math.min(H, (s + 1) * RPS) * W * bps)));
  const geokeys = [1, 1, 0, 4, 1024, 0, 1, 1, 1025, 0, 1, 1, 3072, 0, 1, epsg, 3076, 0, 1, 9001];
  const ascii = (str) => Buffer.from(str + "\0", "latin1");
  const tags = [
    [256, 4, [W]], [257, 4, [H]], [258, 3, [fmt[1]]], [259, 3, [8]], [262, 3, [1]],
    ...(description ? [[270, 2, ascii(description)]] : []),
    [273, 4, new Array(nStrips).fill(0)], [277, 3, [1]], [278, 4, [RPS]], [279, 4, strips.map((b) => b.length)],
    [284, 3, [1]], [339, 3, [fmt[0]]],
    [33550, 12, [res, res, 0]], [33922, 12, [0, 0, 0, x0, ytop, 0]], [34735, 3, geokeys],
    ...(nodata !== null ? [[42113, 2, ascii(String(nodata))]] : []),
  ].sort((a, b) => a[0] - b[0]);
  const size = { 2: 1, 3: 2, 4: 4, 12: 8 };
  const ifdSize = 2 + tags.length * 12 + 4; let off = 8 + ifdSize;
  const extra = [];   // [tagIndex, offset, buffer]
  const valBuf = (t) => {
    const [, type, vals] = t; if (type === 2) return vals;
    const b = Buffer.alloc(vals.length * size[type]);
    vals.forEach((v, i) => type === 3 ? b.writeUInt16LE(v, i * 2) : type === 4 ? b.writeUInt32LE(v, i * 4) : b.writeDoubleLE(v, i * 8));
    return b;
  };
  const bufs = tags.map(valBuf);
  bufs.forEach((b, i) => { if (b.length > 4) { extra.push([i, off]); off += b.length + (b.length % 2); } });
  const stripOff = []; for (const s of strips) { stripOff.push(off); off += s.length; }
  const iSO = tags.findIndex((t) => t[0] === 273); tags[iSO][2] = stripOff; bufs[iSO] = valBuf(tags[iSO]);
  const head = Buffer.alloc(8 + ifdSize); head.write("II", 0, "latin1"); head.writeUInt16LE(42, 2); head.writeUInt32LE(8, 4);
  head.writeUInt16LE(tags.length, 8);
  tags.forEach((t, i) => {
    const p = 10 + i * 12; const b = bufs[i]; const cnt = t[1] === 2 ? b.length : t[2].length;
    head.writeUInt16LE(t[0], p); head.writeUInt16LE(t[1], p + 2); head.writeUInt32LE(cnt, p + 4);
    if (b.length <= 4) b.copy(head, p + 8); else head.writeUInt32LE(extra.find((e) => e[0] === i)[1], p + 8);
  });
  head.writeUInt32LE(0, 10 + tags.length * 12);
  const parts = [head]; for (const [i] of extra) { parts.push(bufs[i]); if (bufs[i].length % 2) parts.push(Buffer.alloc(1)); }
  parts.push(...strips);
  mkdirp(path.dirname(file)); fs.writeFileSync(file, Buffer.concat(parts));
}

// Minimal RGB PNG writer (filter: per-row best of None/Sub/Up/Paeth by sum of abs).
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf) { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
export function writePNG(file, rgb, W, H) {
  const bpp = 3, stride = W * bpp; const raw = Buffer.alloc((stride + 1) * H);
  const prev = new Uint8Array(stride); const cand = [0, 1, 2, 4].map(() => new Uint8Array(stride));
  for (let r = 0; r < H; r++) {
    const row = rgb.subarray(r * stride, (r + 1) * stride); const up = r ? rgb.subarray((r - 1) * stride, r * stride) : prev;
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? row[i - bpp] : 0, b = up[i], c = i >= bpp ? up[i - bpp] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      const pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      cand[0][i] = row[i]; cand[1][i] = (row[i] - a) & 255; cand[2][i] = (row[i] - b) & 255; cand[3][i] = (row[i] - pr) & 255;
    }
    let best = 0, bs = Infinity;
    cand.forEach((cnd, k) => { let s = 0; for (let i = 0; i < stride; i++) s += cnd[i] < 128 ? cnd[i] : 256 - cnd[i]; if (s < bs) { bs = s; best = k; } });
    raw[r * (stride + 1)] = [0, 1, 2, 4][best]; Buffer.from(cand[best]).copy(raw, r * (stride + 1) + 1);
  }
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type, "latin1"), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, crc]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
  mkdirp(path.dirname(file)); fs.writeFileSync(file, png); return png.length;
}

// ---------- polygon rasterisation (even-odd, pixel centres) ----------
// rings: array of rings in UTM metres; returns Uint8Array mask
export function rasterizeRings(rings, s, mask = new Uint8Array(N * N)) {
  const f = frame(s);
  for (let r = 0; r < N; r++) {
    const y = f.y1 - (r + 0.5) * RES; const xs = [];
    for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) / (yj - yi) * (xj - xi));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const c0 = Math.max(0, Math.ceil((xs[k] - f.x0) / RES - 0.5)), c1 = Math.min(N - 1, Math.floor((xs[k + 1] - f.x0) / RES - 0.5));
      for (let c = c0; c <= c1; c++) mask[r * N + c] ^= 1;   // even-odd across all rings of one polygon
    }
  }
  return mask;
}
// rasterise a GeoJSON (Multi)Polygon feature (lon/lat) onto the frame; polygons OR-ed together
export function rasterizeFeature(geom, s, out) {
  const P = toUTM(s); const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.type === "MultiPolygon" ? geom.coordinates : [];
  for (const poly of polys) {
    const m = rasterizeRings(poly.map((ring) => ring.map(([lon, lat]) => P.forward([lon, lat]))), s);
    for (let i = 0; i < m.length; i++) if (m[i]) out[i] = 1;
  }
  return out;
}
export const doy = (d) => { const t = new Date(d + "T00:00:00Z"); return Math.round((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5) + 1; };
