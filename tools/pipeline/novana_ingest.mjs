/**
 * Ingestion interface for NOVANA eelgrass transect observations (Danish National Monitoring and Assessment Programme).
 *
 * STATUS (2026-12-06): no public download of the observations has been found, so the explorer shows NOVANA as
 * "pending data ingestion" and draws no points.
 *   * The reference study (Upadhyay Stæhr et al. 2026, Estuarine, Coastal and Shelf Science 338, 109934,
 *     https://doi.org/10.1016/j.ecss.2026.109934; open-access PDF CC BY 4.0 at https://zenodo.org/records/20081433)
 *     used 37,497 observations from 761 transects, 2011–2022, and states: "Data will be made available on request."
 *   * The national database the data come from (ODA, Overfladevandsdatabasen, https://odaforalle.au.dk/) opens on a
 *     login page; no documented open API or bulk download was found.
 * Nothing here invents an endpoint: the observations must be obtained from the data holders (the study's authors or
 * the Danish Environmental Protection Agency / Aarhus University for ODA) under terms that allow publication, and
 * then passed to this script as a CSV file.
 *
 * Input CSV (header row; ',' or ';' separated; with ';' a decimal comma is accepted). Column names are matched
 * case-insensitively; the aliases in brackets are accepted too.
 *   transect_id  required  transect identifier                         [transect, transekt]
 *   obs_id       optional  observation identifier within the transect  [observation, punkt, point_id]
 *   date         required  survey date, YYYY-MM-DD                      [dato, survey_date]
 *   lat, lon     required  WGS 84 decimal degrees                       [latitude/longitude, bredde/laengde]
 *   depth_m      required  observation depth in metres (positive down) [depth, dybde]
 *   cover_pct    required  eelgrass cover, % of soft substrate, 0–100  [cover, daekning, dækningsgrad]
 *   method       optional  video | diver | other                        [metode]
 *   water_body   optional  WFD water body name or code                 [vandomraade, vandområde]
 *
 * Provenance is required on the command line, so the published file always says where it came from:
 *   node tools/pipeline/novana_ingest.mjs <file.csv> --source "<holder and how obtained>" --licence "<terms>" \
 *        --url "<official record or contact>" [--retrieved YYYY-MM-DD] [--out <dir>]
 * (--out writes elsewhere than src/assets/data/explorer, e.g. to test the script on a sample without publishing it.)
 *
 * Output: src/assets/data/explorer/novana_obs.geojson (points; foreign member "provenance") and the "novana" section
 * of src/assets/data/explorer/stats.json, whose presence switches the source on in the app.
 * Rows that fail validation are reported and left out; nothing is filled in or estimated.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = path.join(ROOT, 'src', 'assets', 'data', 'explorer');
/** Danish waters, generously (Wadden Sea to Bornholm); rows outside are rejected as likely coordinate errors. */
const DK_BOX = [7.5, 54.4, 15.6, 57.9];
const ALIASES = {
  transect_id: ['transect_id', 'transect', 'transekt'],
  obs_id: ['obs_id', 'observation', 'punkt', 'point_id'],
  date: ['date', 'dato', 'survey_date'],
  lat: ['lat', 'latitude', 'bredde'],
  lon: ['lon', 'lng', 'longitude', 'laengde', 'længde'],
  depth_m: ['depth_m', 'depth', 'dybde'],
  cover_pct: ['cover_pct', 'cover', 'daekning', 'dækningsgrad', 'daekningsgrad'],
  method: ['method', 'metode'],
  water_body: ['water_body', 'vandomraade', 'vandområde']
};
const REQUIRED = ['transect_id', 'date', 'lat', 'lon', 'depth_m', 'cover_pct'];

function args() {
  const a = process.argv.slice(2);
  const opts = { file: null, source: null, licence: null, url: null, retrieved: new Date().toISOString().slice(0, 10), out: OUT };
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith('--')) opts[a[i].slice(2)] = a[++i];
    else opts.file = a[i];
  }
  if (!opts.file || !opts.source || !opts.licence || !opts.url) {
    console.error('usage: node novana_ingest.mjs <file.csv> --source "<holder>" --licence "<terms>" --url "<record>" [--retrieved YYYY-MM-DD]');
    console.error('NOVANA observations are not publicly downloadable; see the header of this script.');
    process.exit(2);
  }
  return opts;
}

/** A small CSV reader: quoted fields, doubled quotes, ',' or ';' (whichever the header uses more). */
function parseCsv(text) {
  const head = text.slice(0, text.indexOf('\n'));
  const sep = (head.match(/;/g) ?? []).length > (head.match(/,/g) ?? []).length ? ';' : ',';
  const rows = [];
  let row = [], field = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === sep) { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some(v => v.trim())) rows.push(row);
      row = [];
    } else field += c;
  }
  if (field || row.length) { row.push(field); if (row.some(v => v.trim())) rows.push(row); }
  return { sep, rows };
}

function main() {
  const o = args();
  const { sep, rows } = parseCsv(fs.readFileSync(o.file, 'utf8').replace(/^﻿/, ''));
  const header = rows[0].map(h => h.trim().toLowerCase());
  const col = {};
  for (const [k, names] of Object.entries(ALIASES)) col[k] = header.findIndex(h => names.includes(h));
  const missing = REQUIRED.filter(k => col[k] < 0);
  if (missing.length) {
    console.error('missing required columns:', missing.join(', '), '| header:', header.join(', '));
    process.exit(1);
  }
  const num = v => (v == null || v.trim() === '' ? NaN : Number(sep === ';' ? v.trim().replace(',', '.') : v.trim()));
  const errors = [];
  const features = [];
  rows.slice(1).forEach((r, i) => {
    const get = k => (col[k] >= 0 ? (r[col[k]] ?? '').trim() : '');
    const lat = num(get('lat')), lon = num(get('lon')), depth = num(get('depth_m')), cover = num(get('cover_pct'));
    const date = get('date');
    const line = i + 2;
    if (!get('transect_id')) return errors.push(`${line}: no transect_id`);
    const d = new Date(`${date}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== date)
      return errors.push(`${line}: date not a valid YYYY-MM-DD (${date})`);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return errors.push(`${line}: no coordinates`);
    if (lon < DK_BOX[0] || lon > DK_BOX[2] || lat < DK_BOX[1] || lat > DK_BOX[3]) return errors.push(`${line}: outside Danish waters (${lon}, ${lat})`);
    if (!Number.isFinite(depth) || depth < 0 || depth > 30) return errors.push(`${line}: depth not in 0–30 m (${get('depth_m')})`);
    if (!Number.isFinite(cover) || cover < 0 || cover > 100) return errors.push(`${line}: cover not in 0–100 % (${get('cover_pct')})`);
    features.push({
      type: 'Feature',
      properties: {
        transect: get('transect_id'),
        obs: get('obs_id') || null,
        date,
        year: Number(date.slice(0, 4)),
        depth: Math.round(depth * 100) / 100,
        cover: Math.round(cover * 10) / 10,
        method: get('method') || null,
        wb: get('water_body') || null
      },
      geometry: { type: 'Point', coordinates: [Math.round(lon * 1e5) / 1e5, Math.round(lat * 1e5) / 1e5] }
    });
  });
  if (errors.length) console.warn(`${errors.length} rows left out:\n  ` + errors.slice(0, 40).join('\n  ') + (errors.length > 40 ? '\n  …' : ''));
  if (!features.length) {
    console.error('no valid rows; nothing written');
    process.exit(1);
  }
  const provenance = { source: o.source, licence: o.licence, url: o.url, retrieved: o.retrieved, input: path.basename(o.file), rows: rows.length - 1, rejected: errors.length };
  fs.mkdirSync(o.out, { recursive: true });
  fs.writeFileSync(path.join(o.out, 'novana_obs.geojson'), JSON.stringify({ type: 'FeatureCollection', provenance, features }));
  const years = features.map(f => f.properties.year);
  const statsFile = path.join(o.out, 'stats.json');
  const stats = fs.existsSync(statsFile) ? JSON.parse(fs.readFileSync(statsFile, 'utf8')) : {};
  stats.novana = {
    observations: features.length,
    transects: new Set(features.map(f => f.properties.transect)).size,
    year_min: Math.min(...years),
    year_max: Math.max(...years),
    present_10pct: features.filter(f => f.properties.cover >= 10).length,
    ...provenance
  };
  fs.writeFileSync(statsFile, JSON.stringify(stats, null, 1));
  console.log(JSON.stringify(stats.novana));
}

main();
