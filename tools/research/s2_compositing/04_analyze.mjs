// Step 4: per-scene indicators, composites (single best scene / best-pixel / median) per seasonal window, metrics.
// Usage: node 04_analyze.mjs [site,site] [year,year,...] [--scenes-only]
// Output: data/work/s2_compositing/<site>/metrics.json, composites/*.u16|*.f32 (inputs of 05_outputs.mjs)
import fs from "node:fs";
import path from "node:path";
import { SITES, N, RES, BAD_SCL, CLOUD_BUF_M, WL, siteDir, readJSON, writeJSON, loadArr, saveArr, siteDepth, edt, label, dilate,
  quantile, median, pearson, auc, round, doy } from "./lib.mjs";
import { selectionMasks, cloudDistance, falseCloud } from "./01_inventory.mjs";

const sites = (process.argv[2] || "puck,fehmarn").split(",");
const YEARS = (process.argv[3] || "2024,2025,2026").split(",").map(Number);
const SCENES_ONLY = process.argv.includes("--scenes-only");

// Seasonal windows (month-day, inclusive). E = narrow window chosen after the per-scene contrast pass (see experiment.md).
export const WINDOWS = {
  A: ["06-01", "07-31"], B: ["07-01", "08-31"], C: ["08-01", "09-30"], D: ["07-15", "09-30"], E: ["07-20", "08-20"],
};
const PROD = [["08-01", "08-31"], ["09-01", "09-30"], ["07-15", "07-31"]];   // s2_fetch.py cascade
const CB = ["blue", "green", "red", "nir", "swir16"];                          // bands composited
// Nechad et al. (2009, Proc. SPIE 7473, 74730H, Table 2) generic turbidity algorithm at 665.0 nm:
// T = A_T * rho_w / (1 - rho_w / C_T), A_T = 282.95 FNU, C_T = 0.23; applied to L2A BOA reflectance of B04 => proxy only.
const NECHAD = { A: 282.95, C: 0.23 };
const turb = (r) => NECHAD.A * r / (1 - r / NECHAD.C);
const DATE_TARGET = "08-15", DATE_SIGMA = 30;     // best-pixel date term (days)

const md = (d) => d.slice(5, 10);
const inWin = (d, w) => md(d) >= w[0] && md(d) <= w[1];

function depthStratifiedAUC(vals, valid, pos, neg, depth, lo = 1, hi = 6, maxPer = 20000) {
  // P(reference-Zostera pixel darker than reference-other pixel of the same 1 m depth bin); score = -reflectance
  let num = 0, den = 0, nP = 0, nN = 0; const per = [];
  for (let d = lo; d < hi; d++) {
    const P = [], Q = [];
    for (let i = 0; i < vals.length; i++) {
      if (!valid[i]) continue; const z = -depth[i]; if (!(z >= d && z < d + 1)) continue;
      const v = vals[i]; if (!Number.isFinite(v)) continue;
      if (pos[i]) P.push(-v); else if (neg[i]) Q.push(-v);
    }
    if (P.length < 20 || Q.length < 20) continue;
    const sub = (a) => { if (a.length <= maxPer) return a; const st = a.length / maxPer; const o = []; for (let k = 0; k < maxPer; k++) o.push(a[Math.floor(k * st)]); return o; };
    const r = auc(sub(P), sub(Q)); const w = P.length * Q.length;
    num += r.auc * w; den += w; nP += P.length; nN += Q.length; per.push([d, round(r.auc, 3), P.length, Q.length]);
  }
  return { auc: den ? round(num / den, 4) : null, n_pos: nP, n_neg: nN, bins: per };
}

async function runSite(sid) {
  const s = SITES[sid]; const dir = siteDir(sid);
  const inv = readJSON(path.join(dir, "inventory.json"));
  const depth = await siteDepth(s);
  const M = selectionMasks(depth);
  const fc = loadArr(path.join(dir, "falsecloud.u8"), Uint8Array);
  const vdir = path.join(dir, "validation");
  const ref = {
    zos: fs.existsSync(path.join(vdir, "hub_zostera.u8")) ? loadArr(path.join(vdir, "hub_zostera.u8"), Uint8Array) : null,
    sand: fs.existsSync(path.join(vdir, "hub_bare_sand.u8")) ? loadArr(path.join(vdir, "hub_bare_sand.u8"), Uint8Array) : null,
    holas: loadArr(path.join(vdir, "holas_presence.u8"), Uint8Array),
  };
  if (ref.zos && !ref.zos.some((v) => v)) ref.zos = null;
  const scenes = inv.scenes.filter((sc) => YEARS.includes(+sc.date.slice(0, 4)));
  const hasBands = (sc) => fs.existsSync(path.join(dir, "bands", sc.id, "swir16.u16"));
  const loadScene = (sc, keys = Object.keys(WL)) => {
    const b = {}; for (const k of keys) { const a = loadArr(path.join(dir, "bands", sc.id, k + ".u16"), Uint16Array); const f = new Float32Array(N * N); for (let i = 0; i < f.length; i++) f[i] = a[i] ? a[i] / 10000 : NaN; b[k] = f; }
    return b;
  };
  const loadSCL = (sc) => loadArr(path.join(dir, "scl", sc.id + ".u8"), Uint8Array);

  // ---------- water mask: median NDWI (green, B08) > 0.15 over clear observations (as site_analysis.py) ----------
  const wfile = path.join(dir, "water.u8");
  let WATER;
  if (fs.existsSync(wfile)) WATER = loadArr(wfile, Uint8Array);
  else {
    const use = inv.scenes.filter((sc) => hasBands(sc) && sc.clear_sea_scl >= 0.5);
    const nd = use.map((sc) => {
      const g = loadArr(path.join(dir, "bands", sc.id, "green.u16"), Uint16Array), n = loadArr(path.join(dir, "bands", sc.id, "nir.u16"), Uint16Array), scl = loadSCL(sc);
      const o = new Int8Array(N * N).fill(-128);
      for (let i = 0; i < o.length; i++) if (g[i] && n[i] && !BAD_SCL.includes(scl[i])) o[i] = Math.round(100 * (g[i] - n[i]) / (g[i] + n[i]));
      return o;
    });
    WATER = new Uint8Array(N * N); const tmp = new Float32Array(nd.length);
    for (let i = 0; i < WATER.length; i++) { let k = 0; for (const a of nd) if (a[i] !== -128) tmp[k++] = a[i]; if (!k) continue; const v = tmp.subarray(0, k).sort(); const m = k % 2 ? v[(k - 1) / 2] : (v[k / 2 - 1] + v[k / 2]) / 2; WATER[i] = m > 15 ? 1 : 0; }
    saveArr(wfile, WATER);
    console.log(sid, "water mask from", use.length, "scenes");
  }
  const { lab } = label(WATER); const seaLab = new Set(); for (let i = 0; i < lab.length; i++) if (lab[i] && depth[i] < -5) seaLab.add(lab[i]);
  const SEA = new Uint8Array(N * N); for (let i = 0; i < SEA.length; i++) SEA[i] = seaLab.has(lab[i]) ? 1 : 0;
  const LAND = WATER.map((v) => 1 - v); const NEAR = dilate(LAND, 2); const DISTL = edt(LAND);
  const SHALLOW = new Uint8Array(N * N), DEEPW = new Uint8Array(N * N), DEEPISH = new Uint8Array(N * N), COMP = dilate(SEA, 3);
  for (let i = 0; i < SEA.length; i++) {
    if (SEA[i] && !NEAR[i] && depth[i] > -10 && depth[i] < -0.5) SHALLOW[i] = 1;
    if (SEA[i] && M.deep[i]) DEEPW[i] = 1;
    if (SEA[i] && depth[i] < -3 && DISTL[i] > 5) DEEPISH[i] = 1;     // water > 3 m deep, > 100 m from land: bottom NIR negligible
  }
  const cnt = (m) => m.reduce((a, b) => a + b, 0);
  const masks = { sea_px: cnt(SEA), shallow_px: cnt(SHALLOW), deep_px: cnt(DEEPW), deep_threshold_m: M.dthr, bright_sel_px: cnt(M.bright), deep_sel_px: cnt(M.deep) };
  // reference masks restricted to the analysis zone
  const zoneRef = {};
  if (ref.zos) { zoneRef.zos = ref.zos.map((v, i) => v && SHALLOW[i]); zoneRef.sand = ref.sand.map((v, i) => v && SHALLOW[i]); zoneRef.rest = SHALLOW.map((v, i) => v && !ref.zos[i]); }
  zoneRef.holas = ref.holas.map((v, i) => v && SHALLOW[i]); zoneRef.noholas = SHALLOW.map((v, i) => v && !ref.holas[i]);
  // GBIF / survey points (all licences, research-only aggregate use): positives = point pixels; background = shallow pixels > 100 m away
  const pts = readJSON(path.join(vdir, "gbif_points_all_licences.json"));
  const ptMask = new Uint8Array(N * N); for (const p of pts) ptMask[p.r * N + p.c] = 1;
  const ptNear = dilate(ptMask, 5);
  const ptPos = ptMask.map((v, i) => v && SHALLOW[i]), ptBg = SHALLOW.map((v, i) => v && !ptNear[i]);
  masks.ref_px = { zos: zoneRef.zos ? cnt(zoneRef.zos) : 0, sand: zoneRef.sand ? cnt(zoneRef.sand) : 0, holas: cnt(zoneRef.holas), noholas: cnt(zoneRef.noholas), points: cnt(ptPos) };
  for (const [k, m] of Object.entries({ zos: zoneRef.zos, sand: zoneRef.sand, holas: zoneRef.holas, noholas: zoneRef.noholas, points: ptPos })) {
    if (!m) continue; let n16 = 0; for (let i = 0; i < m.length; i++) if (m[i] && depth[i] <= -1 && depth[i] > -6) n16++; masks.ref_px[k + "_1_6m"] = n16;
  }
  console.log(sid, "masks", JSON.stringify(masks));

  function separability(vals, valid) {
    const out = {};
    if (zoneRef.zos) {
      out.zos_vs_sand = depthStratifiedAUC(vals, valid, zoneRef.zos, zoneRef.sand, depth);
      out.zos_vs_rest = depthStratifiedAUC(vals, valid, zoneRef.zos, zoneRef.rest, depth);
    }
    out.holas = depthStratifiedAUC(vals, valid, zoneRef.holas, zoneRef.noholas, depth);
    if (cnt(ptPos) >= 20) out.points = depthStratifiedAUC(vals, valid, ptPos, ptBg, depth, 1, 6, 20000);
    return out;
  }
  const sepSummary = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.auc]));

  // contrast metric of s2_fetch.py: p95 green of bright sand / median green of deep water (bathymetry-only sets)
  function contrast(green, valid) {
    const sb = [], dw = [];
    for (let i = 0; i < green.length; i++) { if (!valid[i]) continue; if (M.bright[i]) sb.push(green[i]); if (M.deep[i]) dw.push(green[i]); }
    if (sb.length < 50 || dw.length < 50) return { contrast: null, sand_p95: null, deep_med: null, n_bright: sb.length, n_deep: dw.length };
    const sand = quantile(sb, 0.95), d = median(dw);
    return { contrast: d > 0.005 ? sand / d : null, sand_p95: sand, deep_med: d, n_bright: sb.length, n_deep: dw.length };
  }

  function zoneStats(b, valid, scl, zone) {
    let nz = 0, nv = 0; const sh = { 0: 0, 3: 0, 8: 0, 9: 0, 10: 0 };
    const v = { blue: [], green: [], red: [], nir: [], rededge1: [], rededge2: [], swir16: [] }, T = [], ndci = [], mci = [], fai = [];
    let scum = 0, faiPos = 0;
    for (let i = 0; i < zone.length; i++) {
      if (!zone[i]) continue; nz++;
      if (scl && sh[scl[i]] !== undefined) sh[scl[i]]++;
      if (!valid[i]) continue; nv++;
      for (const k in v) v[k].push(b[k][i]);
      const r4 = b.red[i], r5 = b.rededge1[i], r6 = b.rededge2[i], r8 = b.nir[i], r11 = b.swir16[i];
      T.push(turb(r4)); ndci.push((r5 - r4) / (r5 + r4));
      mci.push(r5 - r4 - (r6 - r4) * (WL.rededge1 - WL.red) / (WL.rededge2 - WL.red));
      const f = r8 - (r4 + (r11 - r4) * (WL.nir - WL.red) / (WL.swir16 - WL.red)); fai.push(f);
      if (r8 > r4) scum++; if (f > 0) faiPos++;
    }
    const o = { n_zone: nz, valid_share: round(nv / nz, 4),
      scl_share: { nodata0: round(sh[0] / nz, 4), shadow3: round(sh[3] / nz, 4), cloud8_9: round((sh[8] + sh[9]) / nz, 4), cirrus10: round(sh[10] / nz, 4) } };
    if (nv >= 50) {
      for (const k in v) o["med_" + k] = round(median(v[k]), 5);
      o.p90_swir16 = round(quantile(v.swir16, 0.9), 5);
      o.turbidity_nechad_fnu_med = round(median(T), 3);
      o.ndci_med = round(median(ndci), 4); o.mci_med = round(median(mci), 5); o.fai_med = round(median(fai), 5);
      o.scum_share_nir_gt_red = round(scum / nv, 4); o.fai_pos_share = round(faiPos / nv, 4);
    }
    return o;
  }

  // ---------- per-scene table ----------
  const perScene = {}; const sceneInfo = {};
  const bandScenes = scenes.filter(hasBands);
  console.log(sid, "band scenes", bandScenes.length, "of", scenes.length);
  const cacheF = path.join(dir, "metrics_scenes.json");
  const cached = !SCENES_ONLY && fs.existsSync(cacheF) ? readJSON(cacheF).perScene : null;
  for (const sc of bandScenes) {
    if (cached && cached[sc.id]) { perScene[sc.id] = cached[sc.id]; sceneInfo[sc.id] = { contrast: cached[sc.id].contrast }; continue; }
    const b = loadScene(sc); const scl = loadSCL(sc);
    const cd = cloudDistance(scl, fc);
    const valid = new Uint8Array(N * N);
    for (let i = 0; i < valid.length; i++) valid[i] = !BAD_SCL.includes(scl[i]) && (!cd || cd[i] > CLOUD_BUF_M) && b.blue[i] > 0 && b.green[i] > 0 && b.red[i] > 0 && b.nir[i] > 0 && b.swir16[i] > 0 ? 1 : 0;
    const c = contrast(b.green, valid);
    const rec = { id: sc.id, date: sc.date, doy: doy(sc.date), sun_zenith: round(sc.sun_zenith, 2), tile_cloud: round(sc.tile_cloud, 2), platform: sc.platform,
      baseline: sc.baseline, boa_offset_applied: sc.boa_offset_applied, clear_shallow_pipeline: round(sc.clear_shallow, 4), clear_sea_scl: round(sc.clear_sea_scl, 4),
      contrast: round(c.contrast, 3), sand_p95: round(c.sand_p95, 5), deep_med_green: round(c.deep_med, 5),
      deep: zoneStats(b, valid, scl, DEEPW), shallow: zoneStats(b, valid, scl, SHALLOW) };
    // unmasked bright residue: water > 3 m deep with B08 > 0.03 among valid pixels
    let nb = 0, nd = 0; for (let i = 0; i < valid.length; i++) if (DEEPISH[i] && valid[i]) { nd++; if (b.nir[i] > 0.03) nb++; }
    rec.bright_resid_share = nd ? round(nb / nd, 5) : null;
    const sep = { green: separability(b.green, valid), blue: separability(b.blue, valid) };
    rec.separability = { green: sepSummary(sep.green), blue: sepSummary(sep.blue), n: Object.fromEntries(Object.entries(sep.green).map(([k, v]) => [k, [v.n_pos, v.n_neg]])) };
    // Zostera vs bare-sand green contrast (HUB, 1-6 m)
    if (zoneRef.zos) {
      const zz = [], ss = []; for (let i = 0; i < valid.length; i++) { if (!valid[i] || !(depth[i] <= -1 && depth[i] > -6)) continue; if (zoneRef.zos[i]) zz.push(b.green[i]); else if (zoneRef.sand[i]) ss.push(b.green[i]); }
      rec.zos_sand = zz.length >= 50 && ss.length >= 50 ? { green_zos_med: round(median(zz), 5), green_sand_med: round(median(ss), 5), ratio: round(median(ss) / median(zz), 4), n: [zz.length, ss.length] } : null;
    }
    perScene[sc.id] = rec;
    sceneInfo[sc.id] = { contrast: c.contrast };
    process.stdout.write(".");
  }
  console.log("");
  if (SCENES_ONLY) { writeJSON(path.join(dir, "metrics_scenes.json"), { site: sid, masks, perScene }); return; }

  // ---------- composites per year and window ----------
  const results = []; const keep = {};   // keep[window|method][year] = {green, blue, valid}
  for (const year of YEARS) {
    const yScenes = bandScenes.filter((sc) => sc.date.startsWith(String(year)) && md(sc.date) <= "09-30");
    // load all scenes of the year once (5 composited bands + validity + cloud distance)
    const L = {};
    for (const sc of yScenes) {
      const b = loadScene(sc, CB); const scl = loadSCL(sc); const cd = cloudDistance(scl, fc);
      const valid = new Uint8Array(N * N), hasData = new Uint8Array(N * N);
      for (let i = 0; i < valid.length; i++) { hasData[i] = scl[i] !== 0 && b.green[i] > 0 ? 1 : 0; valid[i] = !BAD_SCL.includes(scl[i]) && (!cd || cd[i] > CLOUD_BUF_M) && b.blue[i] > 0 && b.green[i] > 0 && b.red[i] > 0 && b.nir[i] > 0 && b.swir16[i] > 0 ? 1 : 0; }
      L[sc.id] = { sc, b, scl, cd, valid, hasData, doy: doy(sc.date), contrast: sceneInfo[sc.id].contrast };
    }
    const evalComposite = (comp, valid, extra = {}) => {
      // comp: {blue, green, red, nir, swir16} Float32 (NaN = no data); valid Uint8
      let vs = 0, vw = 0; for (let i = 0; i < valid.length; i++) { if (valid[i] && SHALLOW[i]) vs++; if (valid[i] && SEA[i]) vw++; }
      const dv = [], d8 = [], d4 = [], dT = [], dBlue = [];
      for (let i = 0; i < valid.length; i++) if (valid[i] && DEEPW[i]) { dv.push(comp.swir16[i]); d8.push(comp.nir[i]); d4.push(comp.red[i]); dT.push(turb(comp.red[i])); dBlue.push(comp.blue[i]); }
      let nb = 0, nd = 0; for (let i = 0; i < valid.length; i++) if (DEEPISH[i] && valid[i]) { nd++; if (comp.nir[i] > 0.03) nb++; }
      // dark (shadow-like) residue over optically deep water: blue below deep median - max(4 robust SD, 0.005)
      const mb = median(dBlue); const mad = 1.4826 * median(dBlue.map((x) => Math.abs(x - mb))); const thr = mb - Math.max(4 * mad, 0.005);
      let ndk = 0; for (const x of dBlue) if (x < thr) ndk++;
      const c = contrast(comp.green, valid);
      const sep = { green: separability(comp.green, valid), blue: separability(comp.blue, valid) };
      let zs = null;
      if (zoneRef.zos) { const zz = [], ss = []; for (let i = 0; i < valid.length; i++) { if (!valid[i] || !(depth[i] <= -1 && depth[i] > -6)) continue; if (zoneRef.zos[i]) zz.push(comp.green[i]); else if (zoneRef.sand[i]) ss.push(comp.green[i]); } if (zz.length >= 50 && ss.length >= 50) zs = { green_zos_med: round(median(zz), 5), green_sand_med: round(median(ss), 5), ratio: round(median(ss) / median(zz), 4) }; }
      return { cov_shallow: round(vs / masks.shallow_px, 4), cov_water: round(vw / masks.sea_px, 4),
        glint_b11_deep_med: round(median(dv), 5), glint_b08_deep_med: round(median(d8), 5), turb_b04_deep_med: round(median(d4), 5), turb_nechad_deep_med: round(median(dT), 3),
        bright_resid_share: nd ? round(nb / nd, 5) : null, dark_resid_share_deep: dBlue.length ? round(ndk / dBlue.length, 5) : null,
        contrast: round(c.contrast, 3), sand_p95: round(c.sand_p95, 5), deep_med_green: round(c.deep_med, 5), zos_sand: zs,
        separability: { green: sepSummary(sep.green), blue: sepSummary(sep.blue), detail: { green: sep.green, blue: sep.blue } }, ...extra };
    };
    const saveComp = (tag, comp, valid, layers = {}) => {
      const cdir = path.join(dir, "composites");
      for (const k of ["blue", "green", "red", "nir", "swir16"]) { const u = new Uint16Array(N * N); for (let i = 0; i < u.length; i++) u[i] = valid[i] && comp[k][i] > 0 ? Math.min(65535, Math.round(comp[k][i] * 10000)) : 0; saveArr(path.join(cdir, `${year}_${tag}_${k}.u16`), u); }
      for (const [k, a] of Object.entries(layers)) saveArr(path.join(cdir, `${year}_${tag}_${k}.${a instanceof Float32Array ? "f32" : a instanceof Uint16Array ? "u16" : "u8"}`), a);
    };
    const remember = (key, comp, valid) => { keep[key] = keep[key] || {}; keep[key][year] = { green: comp.green, blue: comp.blue, valid, contrast: contrast(comp.green, valid) }; };

    // ----- method A: single best scene by the s2_fetch.py rule -----
    function pickBest(cands, label_) {
      for (const clearMin of [0.8, 0.5]) {
        for (const w of label_.windows) {
          let c = cands.filter((sc) => inWin(sc.date, w) && sc.clear_shallow >= clearMin && sc.n_deep >= 50 && sc.n_bright >= 50);
          c = c.sort((a, b) => b.clear_shallow - a.clear_shallow).slice(0, 6);
          const ok = c.filter((sc) => L[sc.id] && L[sc.id].contrast && L[sc.id].contrast < 20);
          if (ok.length) {
            const best = clearMin === 0.8 ? ok.reduce((a, b) => (L[b.id].contrast > L[a.id].contrast ? b : a)) : ok.reduce((a, b) => (b.clear_shallow > a.clear_shallow ? b : a));
            return { sc: best, rule: `window ${w[0]}..${w[1]}, clear_shallow >= ${clearMin}, ${clearMin === 0.8 ? "max contrast" : "max clear_shallow"} among top-6 clearest`, n_eval: c.length };
          }
        }
      }
      return null;
    }
    const methodA = (key, pick, poolInfo) => {
      if (!pick) { results.push({ year, window: key, method: "A_single", error: "no eligible scene", ...poolInfo }); return; }
      const Ls = L[pick.sc.id]; const comp = Ls.b;
      const valid = Ls.valid; const comp2 = {}; for (const k of CB) { comp2[k] = comp[k]; }
      // raw SCL 3/8/9/10 share in the zone (before masking) of the chosen scene
      let s3 = 0, s89 = 0, s10 = 0, w3 = 0, w89 = 0, w10 = 0;
      for (let i = 0; i < valid.length; i++) { const v = Ls.scl[i]; if (SHALLOW[i]) { if (v === 3) s3++; if (v === 8 || v === 9) s89++; if (v === 10) s10++; } if (SEA[i]) { if (v === 3) w3++; if (v === 8 || v === 9) w89++; if (v === 10) w10++; } }
      const r = evalComposite(comp2, valid, { scene: { id: pick.sc.id, date: pick.sc.date, rule: pick.rule, contrast: round(Ls.contrast, 3), clear_shallow: round(pick.sc.clear_shallow, 4), tile_cloud: pick.sc.tile_cloud },
        scl_raw_shallow: { shadow3: round(s3 / masks.shallow_px, 4), cloud8_9: round(s89 / masks.shallow_px, 4), cirrus10: round(s10 / masks.shallow_px, 4) },
        scl_raw_water: { shadow3: round(w3 / masks.sea_px, 4), cloud8_9: round(w89 / masks.sea_px, 4), cirrus10: round(w10 / masks.sea_px, 4) }, ...poolInfo });
      results.push({ year, window: key, method: "A_single", ...r });
      remember(`${key}|A_single`, comp2, valid);
      saveComp(`${key}_A_single`, comp2, valid);
      return Ls;
    };
    // production cascade (reproduces the app): pipeline per-day dedupe pool, tile cloud < 60
    const prodPool = scenes.filter((sc) => sc.date.startsWith(String(year)) && sc.pipeline_day_keep);
    const pP = pickBest(prodPool, { windows: PROD });
    methodA("P", pP, { pool_note: "s2_fetch.py cascade Aug -> Sep -> Jul 15-31; per-day dedupe; tile cloud < 60" });

    for (const [wk, w] of Object.entries(WINDOWS)) {
      const inW = scenes.filter((sc) => sc.date.startsWith(String(year)) && inWin(sc.date, w));
      const poolInfo = { n_scenes: inW.length, n_clear50: inW.filter((x) => x.clear_shallow >= 0.5).length, n_clear80: inW.filter((x) => x.clear_shallow >= 0.8).length };
      // A: current rule inside this window (per-acquisition pool, tile cloud < 60 as the pipeline search)
      const pick = pickBest(inW.filter((sc) => sc.tile_cloud < 60), { windows: [w] });
      methodA(wk, pick, poolInfo);
      // B and C: all band scenes of the window
      const pool = inW.map((sc) => L[sc.id]).filter(Boolean);
      const cvals = pool.map((p) => p.contrast).filter((c) => c && c < 20);
      const cmax = cvals.length ? Math.max(...cvals) : null, cmed = cvals.length ? median(cvals) : null;
      const lo = doy(`${year}-${w[0]}`), hi = doy(`${year}-${w[1]}`), tgt = Math.min(hi, Math.max(lo, doy(`${year}-${DATE_TARGET}`)));
      const qScene = pool.map((p) => ({
        clar: cmax ? (p.contrast && p.contrast < 20 ? p.contrast : cmed) / cmax : 1,
        date: Math.exp(-0.5 * ((p.doy - tgt) / DATE_SIGMA) ** 2),
      }));
      const P = pool.length;
      const med = {}, best = {}; for (const k of CB) { med[k] = new Float32Array(N * N).fill(NaN); best[k] = new Float32Array(N * N).fill(NaN); }
      const nObs = new Uint8Array(N * N), nData = new Uint8Array(N * N), bestDoy = new Uint16Array(N * N), bestScore = new Float32Array(N * N);
      const bestCd = new Float32Array(N * N).fill(NaN), iqrG = new Float32Array(N * N).fill(NaN), iqrB = new Float32Array(N * N).fill(NaN);
      const devA = null; const contrib = new Array(P).fill(0);
      const tmp = {}; for (const k of CB) tmp[k] = new Float32Array(P);
      const q = (a, k, f) => { const pos = (k - 1) * f, l = Math.floor(pos), h = Math.min(l + 1, k - 1); return a[l] + (a[h] - a[l]) * (pos - l); };
      for (let i = 0; i < N * N; i++) {
        if (!COMP[i]) continue;
        let k = 0, bi = -1, bs = -1;
        for (let j = 0; j < P; j++) {
          const p = pool[j]; if (p.hasData[i]) nData[i]++;
          if (!p.valid[i]) continue;
          for (const key of CB) tmp[key][k] = p.b[key][i];
          const d = p.cd ? p.cd[i] : Infinity;
          const sc = Math.min(1, d / 3000) * Math.exp(-Math.max(0, p.b.swir16[i] - 0.005) / 0.01) * qScene[j].clar * qScene[j].date;
          if (sc > bs) { bs = sc; bi = j; }
          k++;
        }
        nObs[i] = k; if (!k) continue;
        const pb = pool[bi];
        for (const key of CB) best[key][i] = pb.b[key][i];
        bestDoy[i] = pb.doy; bestScore[i] = bs; bestCd[i] = pb.cd ? pb.cd[i] * 1 : Infinity; contrib[bi]++;
        for (const key of CB) { const a = tmp[key].subarray(0, k).sort(); med[key][i] = q(a, k, 0.5); if (k >= 3 && key === "green") iqrG[i] = q(a, k, 0.75) - q(a, k, 0.25); if (k >= 3 && key === "blue") iqrB[i] = q(a, k, 0.75) - q(a, k, 0.25); }
      }
      const validBC = nObs.map((v) => (v ? 1 : 0));
      // spread of the observation pool in the shallow zone (property of the window: same pool for B and C)
      const sg = [], sb = [], devB = [], devAg = []; let n3 = 0, nsv = 0;
      const Apick = pick ? L[pick.sc.id] : null;
      for (let i = 0; i < N * N; i++) {
        if (!SHALLOW[i] || !nObs[i]) continue; nsv++;
        if (nObs[i] >= 3) { n3++; sg.push(iqrG[i]); sb.push(iqrB[i]); devB.push(Math.abs(best.green[i] - med.green[i])); if (Apick && Apick.valid[i]) devAg.push(Math.abs(Apick.b.green[i] - med.green[i])); }
      }
      const spread = { iqr_green_med: round(median(sg), 5), iqr_blue_med: round(median(sb), 5), share_shallow_n_ge3: round(n3 / Math.max(nsv, 1), 4) };
      // compositing confidence: min(n,5)/5 * 1/(1+(IQR_green/0.01)^2)  (spread term = 0.5 when n < 3)
      const conf = new Float32Array(N * N).fill(NaN), vfrac = new Float32Array(N * N).fill(NaN);
      for (let i = 0; i < N * N; i++) { if (!nObs[i]) continue; const fs_ = nObs[i] >= 3 ? 1 / (1 + (iqrG[i] / 0.01) ** 2) : 0.5; conf[i] = Math.min(nObs[i], 5) / 5 * fs_; vfrac[i] = nData[i] ? nObs[i] / nData[i] : NaN; }
      let confSh = []; for (let i = 0; i < N * N; i++) if (SHALLOW[i] && nObs[i]) confSh.push(conf[i]);
      const scenesUsed = pool.map((p, j) => ({ id: p.sc.id, date: p.sc.date, contrast: round(p.contrast, 3), q_clar: round(qScene[j].clar, 3), q_date: round(qScene[j].date, 3), best_pixel_share_water: round(contrib[j] / Math.max(masks.sea_px, 1), 4) }));
      const rB = evalComposite(best, validBC, { ...poolInfo, n_pool: P, spread, dev_from_median_green_med: round(median(devB), 5), confidence_shallow_med: round(median(confSh), 4), scenes_used: scenesUsed,
        best_doy_shallow: { p10: round(quantile(Array.from(bestDoy).filter((d, i) => d && SHALLOW[i]), 0.1), 1), p50: round(quantile(Array.from(bestDoy).filter((d, i) => d && SHALLOW[i]), 0.5), 1), p90: round(quantile(Array.from(bestDoy).filter((d, i) => d && SHALLOW[i]), 0.9), 1) } });
      const rC = evalComposite(med, validBC, { ...poolInfo, n_pool: P, spread, dev_from_median_green_med: 0, confidence_shallow_med: round(median(confSh), 4), scenes_used: scenesUsed.map(({ best_pixel_share_water, ...x }) => x) });
      results.push({ year, window: wk, method: "B_bestpixel", ...rB });
      results.push({ year, window: wk, method: "C_median", ...rC });
      const lastA = results.find((r) => r.year === year && r.window === wk && r.method === "A_single");
      if (lastA && !lastA.error) { lastA.spread = { note: "single scene: no per-pixel spread", ...spread }; lastA.dev_from_median_green_med = round(median(devAg), 5); }
      remember(`${wk}|B_bestpixel`, best, validBC); remember(`${wk}|C_median`, med, validBC);
      const cdU = new Uint16Array(N * N); for (let i = 0; i < N * N; i++) cdU[i] = nObs[i] ? (Number.isFinite(bestCd[i]) ? Math.min(65534, Math.round(bestCd[i])) : 65535) : 0;
      saveComp(`${wk}_B_bestpixel`, best, validBC, { obs_count: nObs, best_doy: bestDoy, cloud_dist_m: cdU, confidence: conf, valid_obs_fraction: vfrac, best_score: bestScore });
      saveComp(`${wk}_C_median`, med, validBC);
      console.log(sid, year, wk, "pool", P, "A", pick ? pick.sc.date : "-", "covB", rB.cov_shallow, "cA", lastA?.contrast, "cB", rB.contrast, "cC", rC.contrast);
    }
  }
  // ---------- year-to-year consistency ----------
  const consistency = [];
  for (const [key, byYear] of Object.entries(keep)) {
    const ys = Object.keys(byYear).map(Number).sort();
    for (let a = 0; a < ys.length; a++) for (let b = a + 1; b < ys.length; b++) {
      const A = byYear[ys[a]], B = byYear[ys[b]]; const o = { window: key.split("|")[0], method: key.split("|")[1], years: [ys[a], ys[b]] };
      for (const band of ["green", "blue"]) {
        const x = [], y = []; for (let i = 0; i < N * N; i++) if (SHALLOW[i] && A.valid[i] && B.valid[i]) { x.push(A[band][i]); y.push(B[band][i]); }
        o.n_px = x.length; o.share_shallow_both = round(x.length / masks.shallow_px, 4);
        o["r_" + band] = round(pearson(x, y), 4); o["mad_" + band] = round(median(x.map((v, i) => Math.abs(v - y[i]))), 5);
        if (band === "green" && A.contrast.contrast && B.contrast.contrast) {
          // normalised bottom brightness as in site_analysis.py: Rn = (G - deep) / (sand - deep), each year with its own refs
          const rn = (v, c) => (v - c.deep_med) / (c.sand_p95 - c.deep_med);
          o.mad_rn_green = round(median(x.map((v, i) => Math.abs(rn(v, A.contrast) - rn(y[i], B.contrast)))), 4);
        }
      }
      consistency.push(o);
    }
  }
  writeJSON(path.join(dir, "metrics.json"), { site: sid, years: YEARS, windows: WINDOWS, prod_cascade: PROD, masks, nechad: NECHAD, perScene, results, consistency });
}

for (const sid of sites) await runSite(sid);
