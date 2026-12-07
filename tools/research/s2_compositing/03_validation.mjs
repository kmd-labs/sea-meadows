// Step 3: reference data rasterised onto the 20 m frame grid (pixel centres).
//  * EMODnet Seabed Habitats WFS, layer helcomhub_maps_full (HELCOM HUB biotope maps; for Fehmarn the German map
//    DE005001, IOW). Zostera = hab_type LIKE '%1B7%' (AA.J1B7 sand / AA.H1B7 mud dominated by Zostera marina);
//    "bare photic sand" = AA.J3* (photic sand characterised by infauna, i.e. not macrophyte-dominated).
//    The layer seagrass_eov_poly_2025 is fetched for comparison: in this frame it re-publishes the same DE005001 polygons.
//  * HELCOM HOLAS 3 Zostera presence cells as published by the app (src/assets/data/baltic/zostera_now.geojson).
//  * GBIF Zostera marina (taxonKey 2863967) occurrences >= 2010, PRESENT, coordinate uncertainty <= 100 m or not given
//    (same filter idea as tools/pipeline/gbif_fetch.py / validation.json; licence filter CC0 / CC BY as the project).
// Usage: node 03_validation.mjs [site,site]
import fs from "node:fs";
import path from "node:path";
import { SITES, N, RES, ROOT, WORK, siteDir, saveArr, writeJSON, readJSON, rasterizeFeature, toUTM, frame, retry, mkdirp } from "./lib.mjs";

const sites = (process.argv[2] || "puck,fehmarn").split(",");
const WFS = "https://ows.emodnet-seabedhabitats.eu/geoserver/emodnet_view/wfs";
const raw = path.join(WORK, "raw", "validation"); mkdirp(raw);

async function wfs(layer, s, file) {
  if (fs.existsSync(file)) return readJSON(file);
  const b = s.bbox_wgs84, p = 0.02;
  const url = `${WFS}?service=WFS&version=2.0.0&request=GetFeature&typeNames=emodnet_view:${layer}&outputFormat=application/json&srsName=EPSG:4326&bbox=${b[1] - p},${b[0] - p},${b[3] + p},${b[2] + p},urn:ogc:def:crs:EPSG::4326`;
  const j = await retry(() => fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }));
  fs.writeFileSync(file, JSON.stringify(j)); return j;
}
async function gbif(s, file) {
  if (fs.existsSync(file)) return readJSON(file);
  const b = s.bbox_wgs84; const geom = `POLYGON((${b[0]} ${b[1]},${b[2]} ${b[1]},${b[2]} ${b[3]},${b[0]} ${b[3]},${b[0]} ${b[1]}))`;
  const res = [];
  for (let off = 0; off < 5000; off += 300) {
    const q = new URLSearchParams({ taxonKey: "2863967", geometry: geom, year: "2010,2026", hasCoordinate: "true", hasGeospatialIssue: "false",
      occurrenceStatus: "PRESENT", limit: "300", offset: String(off) });
    const j = await retry(() => fetch("https://api.gbif.org/v1/occurrence/search?" + q).then((r) => r.json()));
    res.push(...j.results); if (j.endOfRecords) break;
  }
  fs.writeFileSync(file, JSON.stringify(res)); return res;
}

for (const sid of sites) {
  const s = SITES[sid]; const dir = path.join(siteDir(sid), "validation"); mkdirp(dir);
  const summary = { site: sid };
  // HELCOM HUB
  const hub = await wfs("helcomhub_maps_full", s, path.join(raw, `hub_${sid}.json`));
  const zos = new Uint8Array(N * N), sand = new Uint8Array(N * N), hubAny = new Uint8Array(N * N);
  const types = {};
  for (const f of hub.features) {
    const t = f.properties.hab_type || "";
    types[t] = types[t] || { n: 0, det_mthd: new Set(), sum_conf: new Set(), gui: new Set(), det_date: new Set() };
    const T = types[t]; T.n++; T.det_mthd.add(f.properties.det_mthd); T.sum_conf.add(f.properties.sum_conf); T.gui.add(f.properties.gui); T.det_date.add(f.properties.det_date);
    rasterizeFeature(f.geometry, s, hubAny);
    if (t.includes("1B7")) rasterizeFeature(f.geometry, s, zos);
    else if (t.startsWith("AA.J3")) rasterizeFeature(f.geometry, s, sand);
  }
  for (let i = 0; i < zos.length; i++) if (zos[i]) sand[i] = 0;
  const cnt = (m) => m.reduce((a, b) => a + b, 0);
  summary.hub = { features: hub.features.length, px_zostera: cnt(zos), px_bare_sand_AAJ3: cnt(sand), px_any: cnt(hubAny),
    types: Object.fromEntries(Object.entries(types).map(([k, v]) => [k, { n: v.n, det_mthd: [...v.det_mthd], sum_conf: [...v.sum_conf], gui: [...v.gui], det_date: [...v.det_date] }])) };
  saveArr(path.join(dir, "hub_zostera.u8"), zos); saveArr(path.join(dir, "hub_bare_sand.u8"), sand); saveArr(path.join(dir, "hub_any.u8"), hubAny);
  // seagrass EOV polygons (for provenance comparison only)
  const eov = await wfs("seagrass_eov_poly_2025", s, path.join(raw, `eov_poly_${sid}.json`));
  const eovPts = await wfs("seagrass_eov_points_2025", s, path.join(raw, `eov_points_${sid}.json`));
  const eovM = new Uint8Array(N * N); for (const f of eov.features) rasterizeFeature(f.geometry, s, eovM);
  let both = 0; for (let i = 0; i < eovM.length; i++) if (eovM[i] && zos[i]) both++;
  summary.eov = { poly_features: eov.features.length, points: eovPts.features.length, map_ids: [...new Set(eov.features.map((f) => f.properties.map_id))],
    px: cnt(eovM), px_overlap_hub_zostera: both };
  // HOLAS 3 presence cells (app layer)
  const holasG = readJSON(path.join(ROOT, "src", "assets", "data", "baltic", "zostera_now.geojson"));
  const holas = new Uint8Array(N * N); let nh = 0;
  for (const f of holasG.features) if (!f.properties.doubtful) { rasterizeFeature(f.geometry, s, holas); nh++; }
  summary.holas = { features_total: holasG.features.length, px_presence: cnt(holas) };
  saveArr(path.join(dir, "holas_presence.u8"), holas);
  // GBIF
  const occ = await gbif(s, path.join(raw, `gbif_${sid}.json`));
  const P = toUTM(s); const fr = frame(s); const pts = [];
  const lic = (l) => /creativecommons\.org\/(publicdomain\/zero|licenses\/by\/4\.0)/.test(l || "");
  const ptsAll = [];   // research-only: any licence (incl. CC BY-NC); only aggregate statistics are reported, points are not redistributed
  for (const o of occ) {
    const unc = o.coordinateUncertaintyInMeters;
    if ((unc !== undefined && unc > 100) || /edna|dna/i.test(o.basisOfRecord === "MATERIAL_SAMPLE" ? (o.samplingProtocol || "") : "")) continue;
    {
      const [x, y] = P.forward([o.decimalLongitude, o.decimalLatitude]);
      const c = Math.floor((x - fr.x0) / RES), r = Math.floor((fr.y1 - y) / RES);
      if (c >= 0 && r >= 0 && c < N && r < N) ptsAll.push({ key: o.key, year: o.year, r, c, unc: unc ?? null, dataset: o.datasetName || o.datasetKey, license: o.license, basis: o.basisOfRecord });
    }
    if (!lic(o.license)) continue;
    const [x, y] = P.forward([o.decimalLongitude, o.decimalLatitude]);
    const c = Math.floor((x - fr.x0) / RES), r = Math.floor((fr.y1 - y) / RES);
    if (c < 0 || r < 0 || c >= N || r >= N) continue;
    pts.push({ key: o.key, year: o.year, r, c, unc: unc ?? null, dataset: o.datasetName || o.datasetKey, basis: o.basisOfRecord });
  }
  const dsCount = {}; for (const p of pts) dsCount[p.dataset] = (dsCount[p.dataset] || 0) + 1;
  summary.gbif = { records_api: occ.length, points_used: pts.length, datasets: dsCount,
    unique_pixels: new Set(pts.map((p) => p.r * N + p.c)).size };
  writeJSON(path.join(dir, "gbif_points.json"), pts);
  writeJSON(path.join(dir, "gbif_points_all_licences.json"), ptsAll);
  const dsAll = {}; for (const p of ptsAll) dsAll[p.dataset] = (dsAll[p.dataset] || 0) + 1;
  summary.gbif_all_licences = { points: ptsAll.length, unique_pixels: new Set(ptsAll.map((p) => p.r * N + p.c)).size, datasets: dsAll };
  writeJSON(path.join(dir, "summary.json"), summary);
  console.log(sid, JSON.stringify({ hub: { f: summary.hub.features, zos: summary.hub.px_zostera, sand: summary.hub.px_bare_sand_AAJ3 }, eov: summary.eov, holas: summary.holas, gbif: summary.gbif }));
}
