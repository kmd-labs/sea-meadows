/**
 * GBIF occurrence records of Zostera marina before 2000 as individual points, for the multi-source explorer.
 *
 * Same selection as then_now.py (which puts these records on the HELCOM 5 km grid), so both layers count the same
 * records:
 *   * taxon Zostera marina L. (GBIF taxonKey 2863967), years 1800–1999, with coordinates, no geospatial issue,
 *   * the box 9–31° E, 53–66° N, then kept only within ~5 km of a HELCOM sub-basin (records are often located on
 *     the shore or to the nearest locality, so a point just on land is kept),
 *   * licences CC0 1.0 and CC BY 4.0 only (CC BY-NC records are left out, as everywhere in the app),
 *   * coordinate uncertainty ≤ 5 km or not given; datasets of environmental DNA left out.
 * Each record keeps its GBIF key (link to gbif.org/occurrence/<key>), date, basis of record, coordinate uncertainty,
 * licence, institution code and dataset; the datasets (title, publisher, licence, DOI) are listed once in the file.
 *
 * These are occurrence records: a point says the plant was recorded there, not that a meadow covered an area, and no
 * record says nothing about absence.
 *
 * Usage:  node tools/pipeline/explorer_gbif_hist.mjs
 * Output: src/assets/data/explorer/gbif_hist.geojson, the "gbif_hist" section of src/assets/data/explorer/stats.json;
 *         the raw API pages in data/raw/gbif/explorer_hist.json (git-ignored)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const RAW = path.join(ROOT, 'data', 'raw', 'gbif');
const OUT = path.join(ROOT, 'src', 'assets', 'data', 'explorer');
const API = 'https://api.gbif.org/v1';
const TAXON = 2863967;
const LICENCES = ['CC0_1_0', 'CC_BY_4_0'];
const BBOX = 'POLYGON((9 53,31 53,31 66,9 66,9 53))';
const UNC_MAX = 5000;
const EDNA = /metabarcod|eDNA|environmental DNA/i;
const HEADERS = { 'User-Agent': 'sea-meadows-pipeline/1.0 (open-source research app)' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function get(p, params = {}) {
  const url = `${API}/${p}?${new URLSearchParams(params)}`;
  for (let i = 0; i < 6; i++) {
    try {
      const r = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(60_000) });
      if (r.ok) return await r.json();
      if (![429, 500, 502, 503].includes(r.status)) throw new Error(`${url}: HTTP ${r.status}`);
    } catch (e) {
      if (i === 5) throw e;
    }
    await sleep(10_000 * (i + 1));
  }
}

async function fetchRecords() {
  const cache = path.join(RAW, 'explorer_hist.json');
  if (fs.existsSync(cache)) return JSON.parse(fs.readFileSync(cache, 'utf8'));
  const rows = [];
  for (const license of LICENCES) {
    for (let offset = 0; ; ) {
      const page = await get('occurrence/search', {
        taxonKey: TAXON, geometry: BBOX, hasCoordinate: 'true', hasGeospatialIssue: 'false',
        license, year: '1800,1999', limit: '300', offset: String(offset)
      });
      rows.push(...page.results.map(r => ({ ...r, _licence: license })));
      offset += page.results.length;
      console.log(license, offset, '/', page.count);
      if (page.endOfRecords || !page.results.length) break;
      await sleep(1500);
    }
  }
  fs.mkdirSync(RAW, { recursive: true });
  fs.writeFileSync(cache, JSON.stringify(rows));
  return rows;
}

/** Point in a (multi)polygon, even-odd over all rings. */
function inGeom([x, y], g) {
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  let c = false;
  for (const p of polys)
    for (const r of p)
      for (let i = 0, j = r.length - 1; i < r.length; j = i++)
        if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c;
  return c;
}

async function main() {
  const subbasins = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'assets', 'data', 'baltic', 'subbasins.geojson'), 'utf8')).features;
  /** The sub-basin of a point, or of the nearest of 16 points around it at 2.5 and 5 km (records located on shore). */
  const subbasinOf = (lon, lat) => {
    const tries = [[0, 0]];
    for (const km of [2.5, 5]) for (let a = 0; a < 8; a++) tries.push([km * Math.cos((a * Math.PI) / 4), km * Math.sin((a * Math.PI) / 4)]);
    for (const [dx, dy] of tries) {
      const p = [lon + dx / (111.32 * Math.cos((lat * Math.PI) / 180)), lat + dy / 110.57];
      const f = subbasins.find(s => inGeom(p, s.geometry));
      if (f) return f.properties.HELCOM_ID;
    }
    return null;
  };

  const rows = await fetchRecords();
  const seen = new Set();
  let unc = 0, outside = 0;
  const kept = [];
  for (const r of rows) {
    if (seen.has(r.key)) continue;
    seen.add(r.key);
    const u = r.coordinateUncertaintyInMeters ?? null;
    if (u !== null && u > UNC_MAX) { unc++; continue; }
    const sb = subbasinOf(r.decimalLongitude, r.decimalLatitude);
    if (!sb) { outside++; continue; }
    kept.push({ r, sb });
  }

  // datasets, with their publisher; eDNA datasets are left out
  const dsKeys = [...new Set(kept.map(k => k.r.datasetKey).filter(Boolean))].sort();
  const datasets = [];
  for (const key of dsKeys) {
    const d = await get(`dataset/${key}`);
    let publisher = null;
    if (d.publishingOrganizationKey) publisher = (await get(`organization/${d.publishingOrganizationKey}`)).title ?? null;
    datasets.push({ key, title: d.title ?? null, publisher, licence: d.license ?? null, doi: d.doi ?? null, edna: EDNA.test(d.title ?? '') });
    await sleep(800);
  }
  const edna = new Set(datasets.filter(d => d.edna).map(d => d.key));
  const ds = datasets.filter(d => !d.edna).map(({ edna: _, ...d }) => d);
  const dsIndex = new Map(ds.map((d, i) => [d.key, i]));

  const licence = { CC0_1_0: 'CC0 1.0', CC_BY_4_0: 'CC BY 4.0' };
  const features = kept
    .filter(k => !edna.has(k.r.datasetKey))
    .map(({ r, sb }) => ({
      type: 'Feature',
      properties: {
        key: r.key,
        year: r.year ?? null,
        date: r.eventDate ? String(r.eventDate).slice(0, 10) : null,
        basis: r.basisOfRecord ?? null,
        unc: r.coordinateUncertaintyInMeters ?? null,
        lic: licence[r._licence],
        inst: r.institutionCode ?? null,
        country: r.countryCode ?? null,
        ds: dsIndex.get(r.datasetKey) ?? null,
        sb
      },
      geometry: { type: 'Point', coordinates: [Math.round(r.decimalLongitude * 1e5) / 1e5, Math.round(r.decimalLatitude * 1e5) / 1e5] }
    }))
    .sort((a, b) => (a.properties.year ?? 0) - (b.properties.year ?? 0) || a.properties.key - b.properties.key);

  const retrieved = new Date().toISOString().slice(0, 10);
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(
    path.join(OUT, 'gbif_hist.geojson'),
    JSON.stringify({
      type: 'FeatureCollection',
      // foreign members (RFC 7946 §6.1): the datasets the records' "ds" index points to, and the query
      datasets: ds,
      query: { taxonKey: TAXON, years: '1800–1999', licences: Object.values(licence), uncertainty_max_m: UNC_MAX, retrieved },
      features
    })
  );
  const years = features.map(f => f.properties.year).filter(Boolean);
  const statsFile = path.join(OUT, 'stats.json');
  const stats = fs.existsSync(statsFile) ? JSON.parse(fs.readFileSync(statsFile, 'utf8')) : {};
  stats.gbif_hist = {
    records: features.length,
    api_records: seen.size,
    dropped_uncertainty: unc,
    dropped_outside_helcom: outside,
    dropped_edna: kept.length - features.length,
    datasets: ds.length,
    year_min: Math.min(...years),
    year_max: Math.max(...years),
    no_year: features.length - years.length,
    by_decade: years.reduce((m, y) => ((m[Math.floor(y / 10) * 10] = (m[Math.floor(y / 10) * 10] ?? 0) + 1), m), {}),
    retrieved
  };
  fs.writeFileSync(statsFile, JSON.stringify(stats, null, 1));
  console.log(JSON.stringify({ ...stats.gbif_hist, by_decade: undefined }));
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
