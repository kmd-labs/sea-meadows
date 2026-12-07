// Anonymous read of a Copernicus Marine ARCO Zarr (v2, blosc) over plain HTTPS, for a bbox and time window.
// No login, no copernicusmarine toolbox: only fetch() + numcodecs (Blosc wasm).
//
// usage:
//   node zarr_subset.mjs <zarrUrl> <VAR> <lonMin,latMin,lonMax,latMax> <startISO> <endISO> [outJson]
// example (Puck Bay, OLCI 300 m CHL + CYANOBLOOM, summer 2018):
//   node zarr_subset.mjs https://s3.waw3-1.cloudferro.com/mdl-arco-geo-052/arco/OCEANCOLOUR_BAL_BGC_L3_MY_009_133/cmems_obs-oc_bal_bgc-plankton_my_l3-olci-300m_P1D-m_202506/geoChunked.zarr CHL 18.40,54.62,18.72,54.80 2018-06-01 2018-09-30
import fs from 'node:fs';
import { Blosc } from 'numcodecs';

const [url, VAR, bboxArg, startArg, endArg, outJson] = process.argv.slice(2);
const [lonMin, latMin, lonMax, latMax] = bboxArg.split(',').map(Number);
let bytesFetched = 0, chunksFetched = 0, chunksMissing = 0;

async function getJson(u) {
  const r = await fetch(u);
  if (!r.ok) throw new Error(`${r.status} ${u}`);
  return JSON.parse(await r.text());
}
async function getChunk(u) {
  const r = await fetch(u);
  if (r.status === 404 || r.status === 403) { chunksMissing++; return null; } // absent chunk = all fill
  if (!r.ok) throw new Error(`${r.status} ${u}`);
  const buf = new Uint8Array(await r.arrayBuffer());
  bytesFetched += buf.length; chunksFetched++;
  return buf;
}
const codecCache = new Map();
async function decode(meta, buf) {
  if (!meta.compressor) return buf;
  if (meta.compressor.id !== 'blosc') throw new Error('unsupported codec ' + meta.compressor.id);
  const key = JSON.stringify(meta.compressor);
  if (!codecCache.has(key)) codecCache.set(key, Blosc.fromConfig(meta.compressor));
  return codecCache.get(key).decode(buf);
}
function typed(dtype, u8) {
  const ab = u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength);
  switch (dtype) {
    case '<f4': return new Float32Array(ab);
    case '<f8': return new Float64Array(ab);
    case '<i4': return new Int32Array(ab);
    case '<i2': return new Int16Array(ab);
    case '|i1': return new Int8Array(ab);
    case '|u1': return new Uint8Array(ab);
    case '<i8': return new BigInt64Array(ab);
    default: throw new Error('dtype ' + dtype);
  }
}
async function read1d(name, meta) {
  const m = meta[name + '/.zarray'];
  const n = m.shape[0], c = m.chunks[0];
  const out = [];
  for (let i = 0; i * c < n; i++) {
    const buf = await getChunk(`${url}/${name}/${i}`);
    const arr = typed(m.dtype, await decode(m, buf));
    for (let k = 0; k < c && i * c + k < n; k++) out.push(Number(arr[k]));
  }
  return out;
}

const zm = (await getJson(`${url}/.zmetadata`)).metadata;
const lat = await read1d('latitude', zm);
const lon = await read1d('longitude', zm);
const time = await read1d('time', zm);
const tUnits = zm['time/.zattrs'].units; // e.g. "seconds since 1981-01-01"
const [unit, , epochStr] = tUnits.split(' ');
const epoch = Date.parse(epochStr.length === 10 ? epochStr + 'T00:00:00Z' : epochStr.replace(' ', 'T') + 'Z');
const mult = { seconds: 1e3, minutes: 6e4, hours: 3.6e6, days: 8.64e7 }[unit];
const dates = time.map(t => new Date(epoch + t * mult).toISOString().slice(0, 10));

const idx = (arr, lo, hi) => arr.map((v, i) => [v, i]).filter(([v]) => v >= lo && v <= hi).map(([, i]) => i);
const iy = idx(lat, latMin, latMax), ix = idx(lon, lonMin, lonMax);
const it = dates.map((d, i) => [d, i]).filter(([d]) => d >= startArg && d <= endArg).map(([, i]) => i);
const m = zm[VAR + '/.zarray'];
const [ct, cy, cx] = m.chunks;
const fill = m.fill_value;
console.error(`${VAR}: dims ${m.shape} chunks ${m.chunks}; rows ${iy[0]}..${iy.at(-1)} (${iy.length}) cols ${ix[0]}..${ix.at(-1)} (${ix.length}) times ${it.length} (${dates[it[0]]}..${dates[it.at(-1)]})`);

const res = []; // per date summary + raw grid
const grids = new Map(it.map(t => [t, new Float32Array(iy.length * ix.length).fill(NaN)]));
const tChunks = [...new Set(it.map(t => Math.floor(t / ct)))];
const yChunks = [...new Set(iy.map(y => Math.floor(y / cy)))];
const xChunks = [...new Set(ix.map(x => Math.floor(x / cx)))];
for (const tc of tChunks) for (const yc of yChunks) for (const xc of xChunks) {
  const buf = await getChunk(`${url}/${VAR}/${tc}.${yc}.${xc}`);
  if (!buf) continue;
  const arr = typed(m.dtype, await decode(m, buf));
  for (const t of it) {
    if (Math.floor(t / ct) !== tc) continue;
    const g = grids.get(t);
    for (let a = 0; a < iy.length; a++) {
      const y = iy[a]; if (Math.floor(y / cy) !== yc) continue;
      for (let b = 0; b < ix.length; b++) {
        const x = ix[b]; if (Math.floor(x / cx) !== xc) continue;
        const v = Number(arr[((t - tc * ct) * cy + (y - yc * cy)) * cx + (x - xc * cx)]);
        g[a * ix.length + b] = (v === fill || Number.isNaN(v)) ? NaN : v;
      }
    }
  }
}
for (const t of it) {
  const g = grids.get(t); const v = Array.from(g).filter(Number.isFinite).sort((p, q) => p - q);
  const hist = {}; if (VAR === 'CYANOBLOOM' || VAR === 'SENSORMASK') for (const x of v) hist[x] = (hist[x] || 0) + 1;
  res.push({ date: dates[t], valid: v.length, of: g.length, min: v[0] ?? null, median: v.length ? v[Math.floor(v.length / 2)] : null, max: v.at(-1) ?? null, ...(Object.keys(hist).length ? { hist } : {}) });
}
console.error(`fetched ${chunksFetched} chunks, ${(bytesFetched / 1e6).toFixed(2)} MB; ${chunksMissing} absent`);
const withData = res.filter(r => r.valid > 0);
console.log(JSON.stringify({ url, VAR, bbox: [lonMin, latMin, lonMax, latMax], nDates: res.length, nDatesWithData: withData.length, rows: withData }, null, 0).replace(/\},\{/g, '},\n{'));
if (outJson) fs.writeFileSync(outJson, JSON.stringify({ url, VAR, lat: iy.map(i => lat[i]), lon: ix.map(i => lon[i]), summary: res, grids: Object.fromEntries(it.map(t => [dates[t], Array.from(grids.get(t)).map(x => Number.isFinite(x) ? +x.toFixed(4) : null)])) }));
