// Step 5: report outputs. results.json / results.csv / scenes.csv / consistency.csv / summary_matrix.csv,
// per-scene indicator correlations, GeoTIFF quality layers and PNG previews.
// Usage: node 05_outputs.mjs <recommendedWindow> <otherWindow> [previewYear]
import fs from "node:fs";
import path from "node:path";
import { fromFile } from "geotiff";
import { SITES, N, RES, DOCS, WORK, siteDir, readJSON, writeJSON, loadArr, writeGeoTIFF, writePNG, median, spearman, round, mkdirp } from "./lib.mjs";

const REC = process.argv[2] || "D", OTHER = process.argv[3] || "P", PYEAR = +(process.argv[4] || 2025);
const SITES_ = ["puck", "fehmarn"];
mkdirp(DOCS);
const M = {}; for (const s of SITES_) M[s] = readJSON(path.join(siteDir(s), "metrics.json"));

// ---------- results.json ----------
const strip = (r) => { const o = { ...r }; if (o.separability) o.separability = { green: o.separability.green, blue: o.separability.blue }; return o; };
const out = { generated: new Date().toISOString(), resolution_m: RES, years: M.puck.years, windows: M.puck.windows, prod_cascade: M.puck.prod_cascade,
  nechad_665: { ...M.puck.nechad, source: "Nechad, Ruddick & Neukermans 2009, Proc. SPIE 7473, 74730H, Table 2 (665.0 nm)" }, sites: {} };
for (const s of SITES_) {
  const inv = readJSON(path.join(siteDir(s), "inventory.json"));
  out.sites[s] = { frame: { tile: SITES[s].tile, epsg: SITES[s].epsg, x0: SITES[s].x0, y0: SITES[s].y0, size_m: SITES[s].size_m }, masks: M[s].masks,
    falsecloud: inv.falsecloud, validation: readJSON(path.join(siteDir(s), "validation", "summary.json")),
    inventory_jun_oct: inv.scenes.map((x) => ({ id: x.id, date: x.date, tile_cloud: round(x.tile_cloud, 2), clear_sea_scl: round(x.clear_sea_scl, 4), clear_sea_buffered: round(x.clear_sea_buf, 4), clear_shallow_pipeline: round(x.clear_shallow, 4), nodata_sea: round(x.nodata_sea, 4), pipeline_day_keep: x.pipeline_day_keep })),
    per_scene: Object.values(M[s].perScene), results: M[s].results.map(strip), consistency: M[s].consistency };
}

// ---------- CSVs ----------
const csv = (rows, cols) => [cols.join(","), ...rows.map((r) => cols.map((c) => { const v = c.split(".").reduce((a, k) => (a == null ? a : a[k]), r); return v == null ? "" : typeof v === "string" ? `"${v}"` : v; }).join(","))].join("\n");
const allRows = []; for (const s of SITES_) for (const r of M[s].results) allRows.push({ site: s, ...r });
const cols = ["site", "year", "window", "method", "scene.id", "scene.date", "n_scenes", "n_clear50", "n_clear80", "n_pool", "cov_shallow", "cov_water",
  "scl_raw_shallow.shadow3", "scl_raw_shallow.cloud8_9", "scl_raw_shallow.cirrus10", "bright_resid_share", "dark_resid_share_deep",
  "glint_b11_deep_med", "glint_b08_deep_med", "turb_b04_deep_med", "turb_nechad_deep_med", "contrast", "zos_sand.ratio",
  "spread.iqr_green_med", "spread.iqr_blue_med", "dev_from_median_green_med", "confidence_shallow_med",
  "separability.green.zos_vs_sand", "separability.blue.zos_vs_sand", "separability.green.zos_vs_rest", "separability.green.holas", "separability.blue.holas", "separability.green.points", "error"];
fs.writeFileSync(path.join(DOCS, "results.csv"), csv(allRows, cols));
const cons = []; for (const s of SITES_) for (const c of M[s].consistency) cons.push({ site: s, pair: c.years.join("-"), ...c });
fs.writeFileSync(path.join(DOCS, "consistency.csv"), csv(cons, ["site", "window", "method", "pair", "n_px", "share_shallow_both", "r_green", "mad_green", "r_blue", "mad_blue", "mad_rn_green"]));
const sc = []; for (const s of SITES_) for (const r of Object.values(M[s].perScene)) sc.push({ site: s, ...r });
fs.writeFileSync(path.join(DOCS, "scenes.csv"), csv(sc, ["site", "id", "date", "doy", "platform", "sun_zenith", "tile_cloud", "clear_sea_scl", "clear_shallow_pipeline", "contrast",
  "deep.scl_share.shadow3", "deep.scl_share.cloud8_9", "deep.scl_share.cirrus10", "shallow.scl_share.shadow3", "shallow.scl_share.cloud8_9", "shallow.scl_share.cirrus10",
  "deep.med_swir16", "deep.med_nir", "deep.med_red", "deep.turbidity_nechad_fnu_med", "deep.ndci_med", "deep.mci_med", "deep.scum_share_nir_gt_red", "deep.fai_pos_share",
  "shallow.med_swir16", "shallow.med_nir", "shallow.med_red", "shallow.turbidity_nechad_fnu_med", "shallow.ndci_med", "shallow.mci_med", "shallow.scum_share_nir_gt_red", "shallow.fai_pos_share",
  "bright_resid_share", "zos_sand.ratio", "separability.green.zos_vs_sand", "separability.green.zos_vs_rest", "separability.green.holas", "separability.green.points"]));

// ---------- aggregate matrix: median over site-years; consistency mean over pairs ----------
const W = ["P", ...Object.keys(M.puck.windows)], METH = ["A_single", "B_bestpixel", "C_median"];
const g = (r, k) => k.split(".").reduce((a, x) => (a == null ? a : a[x]), r);
const medOf = (rows, k) => { const v = rows.map((r) => g(r, k)).filter((x) => Number.isFinite(x)); return v.length ? round(median(v), 4) : null; };
const mean = (a) => { const v = a.filter(Number.isFinite); return v.length ? round(v.reduce((x, y) => x + y, 0) / v.length, 4) : null; };
const matrix = [];
for (const w of W) for (const m of METH) {
  const rows = allRows.filter((r) => r.window === w && r.method === m && !r.error);
  if (!rows.length) continue;
  const cs = cons.filter((c) => c.window === w && c.method === m);
  const pick = (site) => rows.filter((r) => r.site === site);
  matrix.push({ window: w, method: m, n_site_years: rows.length,
    n_scenes: medOf(rows, "n_scenes"), n_clear50: medOf(rows, "n_clear50"), n_clear80: medOf(rows, "n_clear80"),
    cov_shallow: medOf(rows, "cov_shallow"), cov_water: medOf(rows, "cov_water"),
    scl_raw_shallow_3_8_9_10: m === "A_single" ? medOf(rows.map((r) => ({ v: (r.scl_raw_shallow?.shadow3 ?? 0) + (r.scl_raw_shallow?.cloud8_9 ?? 0) + (r.scl_raw_shallow?.cirrus10 ?? 0) })), "v") : 0,
    bright_resid: medOf(rows, "bright_resid_share"), dark_resid: medOf(rows, "dark_resid_share_deep"),
    glint_b11: medOf(rows, "glint_b11_deep_med"), turb_b04: medOf(rows, "turb_b04_deep_med"), turb_nechad: medOf(rows, "turb_nechad_deep_med"),
    contrast_puck: medOf(pick("puck"), "contrast"), contrast_fehmarn: medOf(pick("fehmarn"), "contrast"),
    zos_sand_ratio_fehmarn: medOf(pick("fehmarn"), "zos_sand.ratio"),
    iqr_green: medOf(rows, "spread.iqr_green_med"), iqr_blue: medOf(rows, "spread.iqr_blue_med"), dev_from_median_green: medOf(rows, "dev_from_median_green_med"),
    r_green: mean(cs.map((c) => c.r_green)), mad_green: mean(cs.map((c) => c.mad_green)), r_blue: mean(cs.map((c) => c.r_blue)), mad_blue: mean(cs.map((c) => c.mad_blue)), mad_rn_green: mean(cs.map((c) => c.mad_rn_green)),
    auc_g_zos_sand_fehmarn: medOf(pick("fehmarn"), "separability.green.zos_vs_sand"), auc_b_zos_sand_fehmarn: medOf(pick("fehmarn"), "separability.blue.zos_vs_sand"),
    auc_g_zos_rest_fehmarn: medOf(pick("fehmarn"), "separability.green.zos_vs_rest"),
    auc_g_holas_puck: medOf(pick("puck"), "separability.green.holas"), auc_g_points_puck: medOf(pick("puck"), "separability.green.points") });
}
fs.writeFileSync(path.join(DOCS, "summary_matrix.csv"), csv(matrix, Object.keys(matrix[0])));
out.summary_matrix = matrix;

// ---------- per-scene indicators vs contrast / separability (Spearman, scenes with >= 50 % clear shallow) ----------
const IND = ["sun_zenith", "deep.med_swir16", "deep.med_nir", "deep.med_red", "deep.turbidity_nechad_fnu_med", "deep.ndci_med", "deep.mci_med", "deep.scum_share_nir_gt_red", "deep.fai_pos_share", "deep.med_blue", "deep.med_green", "shallow.med_swir16", "shallow.ndci_med", "doy"];
const indic = {};
for (const s of SITES_) {
  const rows = Object.values(M[s].perScene).filter((r) => r.clear_shallow_pipeline >= 0.5 && r.contrast && r.contrast < 20);
  const targets = { contrast: "contrast", auc_green_holas: "separability.green.holas" };
  if (s === "fehmarn") { targets.auc_green_zos_sand = "separability.green.zos_vs_sand"; targets.auc_green_zos_rest = "separability.green.zos_vs_rest"; }
  if (s === "puck") targets.auc_green_points = "separability.green.points";
  indic[s] = { n_scenes: rows.length, rho: {} };
  for (const [tk, tp] of Object.entries(targets)) {
    indic[s].rho[tk] = {};
    for (const ik of IND) { const pr = rows.map((r) => [g(r, ik), g(r, tp)]).filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b)); indic[s].rho[tk][ik] = pr.length >= 8 ? round(spearman(pr.map((p) => p[0]), pr.map((p) => p[1])), 3) : null; }
  }
  // clear-sky scenes with low contrast (< 0.8 x site median, the app's "turbid" rule)
  const cm = median(rows.map((r) => r.contrast)); indic[s].contrast_median = round(cm, 3);
  const pick = (r) => ({ id: r.id, date: r.date, contrast: r.contrast, clear_shallow: r.clear_shallow_pipeline, b11: r.deep.med_swir16, b08: r.deep.med_nir, b04: r.deep.med_red, T: r.deep.turbidity_nechad_fnu_med, ndci: r.deep.ndci_med, mci: r.deep.mci_med, scum: r.deep.scum_share_nir_gt_red, fai_pos: r.deep.fai_pos_share, sun_zenith: r.sun_zenith, auc: r.separability.green });
  indic[s].low_contrast_clear = rows.filter((r) => r.clear_shallow_pipeline >= 0.8 && r.contrast < 0.8 * cm).map(pick);
  indic[s].high_contrast_clear = rows.filter((r) => r.clear_shallow_pipeline >= 0.8 && r.contrast >= 1.2 * cm).map(pick);
  const grp = (f) => { const a = rows.filter(f); return { n: a.length, b11: round(median(a.map((r) => r.deep.med_swir16)), 5), b04: round(median(a.map((r) => r.deep.med_red)), 5), T: round(median(a.map((r) => r.deep.turbidity_nechad_fnu_med)), 3), ndci: round(median(a.map((r) => r.deep.ndci_med)), 4), scum: round(median(a.map((r) => r.deep.scum_share_nir_gt_red)), 4) }; };
  indic[s].groups = { low_contrast: grp((r) => r.contrast < 0.8 * cm), mid: grp((r) => r.contrast >= 0.8 * cm && r.contrast < 1.2 * cm), high_contrast: grp((r) => r.contrast >= 1.2 * cm) };
}
out.indicator_analysis = indic;
writeJSON(path.join(DOCS, "results.json"), out);

// ---------- GeoTIFF quality layers (recommended window, best-pixel) ----------
const gtDir = path.join(WORK, "geotiff"); const written = [];
for (const s of SITES_) {
  const S = SITES[s]; const geo = { epsg: S.epsg, x0: S.x0, ytop: S.y0 + S.size_m, res: RES };
  for (const y of M[s].years) for (const [lay, ext, nodata, desc] of [["obs_count", "u8", null, "number of valid observations (0 = none)"], ["best_doy", "u16", 0, "day of year of the best-pixel observation"],
    ["cloud_dist_m", "u16", 0, "distance (m) of the selected observation to the nearest SCL 8/9 cloud >= 1 ha; 65535 = no such cloud in the frame"],
    ["confidence", "f32", "nan", "min(n,5)/5 * 1/(1+(IQR_green/0.01)^2); 0.5 spread term when n<3"], ["valid_obs_fraction", "f32", "nan", "valid observations / observations with data"]]) {
    const f = path.join(siteDir(s), "composites", `${y}_${REC}_B_bestpixel_${lay}.${ext}`);
    const T = ext === "u8" ? Uint8Array : ext === "u16" ? Uint16Array : Float32Array;
    const o = path.join(gtDir, `${s}_${y}_${REC}_${lay}.tif`);
    writeGeoTIFF(o, loadArr(f, T), { ...geo, nodata, description: desc }); written.push(o);
  }
}
// verify georeferencing of one file
const t = await fromFile(written[0]); const im = await t.getImage();
const check = { file: path.basename(written[0]), origin: im.getOrigin(), resolution: im.getResolution(), bbox: im.getBoundingBox(), epsg: im.getGeoKeys().ProjectedCSTypeGeoKey, size: [im.getWidth(), im.getHeight()] };
const ras = (await im.readRasters())[0]; const orig = loadArr(path.join(siteDir("puck"), "composites", `${M.puck.years[0]}_${REC}_B_bestpixel_obs_count.u8`), Uint8Array);
let diff = 0; for (let i = 0; i < ras.length; i++) if (ras[i] !== orig[i]) diff++;
check.pixels_differing_from_source = diff;
console.log("GeoTIFF check", JSON.stringify(check));
writeJSON(path.join(DOCS, "geotiff_check.json"), { ...check, files: written.map((f) => path.relative(path.join(WORK, ".."), f)) });

// ---------- PNG previews: true colour, same stretch for all methods ((rho/0.085)^0.6 as site_analysis.py), 40 m ----------
const pngs = [];
for (const s of SITES_) {
  const water = loadArr(path.join(siteDir(s), "water.u8"), Uint8Array);
  for (const w of [REC, OTHER]) for (const m of w === "P" ? ["A_single"] : ["A_single", "B_bestpixel", "C_median"]) {
    const band = (b) => loadArr(path.join(siteDir(s), "composites", `${PYEAR}_${w}_${m}_${b}.u16`), Uint16Array);
    const R = band("red"), G = band("green"), B = band("blue"); const H = N / 2; const rgb = new Uint8Array(H * H * 3);
    for (let r = 0; r < H; r++) for (let c = 0; c < H; c++) {
      const idx = [(2 * r) * N + 2 * c, (2 * r) * N + 2 * c + 1, (2 * r + 1) * N + 2 * c, (2 * r + 1) * N + 2 * c + 1];
      const o = (r * H + c) * 3; let nw = 0; for (const i of idx) nw += water[i];
      if (nw < 2) { rgb[o] = rgb[o + 1] = rgb[o + 2] = 200; continue; }    // land: flat grey
      let k = 0; const acc = [0, 0, 0]; for (const i of idx) if (G[i]) { acc[0] += R[i]; acc[1] += G[i]; acc[2] += B[i]; k++; }
      if (!k) { rgb[o] = 255; rgb[o + 1] = 0; rgb[o + 2] = 255; continue; }   // no valid data: magenta
      for (let ch = 0; ch < 3; ch++) rgb[o + ch] = Math.round(255 * Math.min(1, (acc[ch] / k / 10000) / 0.085) ** 0.6) & 0xfc;   // 6-bit quantisation for size
    }
    const f = path.join(DOCS, `preview_${s}_${PYEAR}_${w}_${m}.png`); const size = writePNG(f, rgb, H, H); pngs.push([path.basename(f), size]);
  }
}
console.log("PNGs", JSON.stringify(pngs));
