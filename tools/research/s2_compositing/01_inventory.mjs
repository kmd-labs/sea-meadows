// Step 1: scene inventory. For each site and year: all Earth Search v1 sentinel-2-l2a items of the frame's MGRS tile
// from Jun 1 to Oct 31 with tile cloud < 80 %, deduplicated per day (highest processing version, as s2_fetch.py).
// Reads the SCL band (native 20 m) for every scene and computes clear-water statistics with the pipeline's rules
// (bad SCL classes, SCL 8/9 components >= 1 ha buffered by 1 km, persistent false clouds excluded from the buffer source).
// Usage: node 01_inventory.mjs [site,site] [year,year]
// Output: data/work/s2_compositing/<site>/inventory.json, scl/<item>.u8 (deflated)
import fs from "node:fs";
import path from "node:path";
import { SITES, N, RES, BAD_SCL, CLOUD_MIN_PX, CLOUD_BUF_M, stacSearch, dedupe, readBand, pool, saveArr, loadArr,
  siteDir, siteDepth, writeJSON, edt, label } from "./lib.mjs";

const sites = (process.argv[2] || "puck,fehmarn").split(",");
const years = (process.argv[3] || "2024,2025").split(",").map(Number);

// bathymetry-only reference sets, as common.selection_masks (distances converted from 10 m to 20 m pixels)
export function selectionMasks(depth) {
  const sea = new Uint8Array(N * N); for (let i = 0; i < sea.length; i++) sea[i] = depth[i] < 0 ? 1 : 0;
  const notSea = sea.map((v) => 1 - v); const dist = edt(notSea);          // px (20 m) to nearest non-sea pixel
  let deep, dthr;
  for (dthr of [-15, -12, -10, -8, -6]) {
    deep = new Uint8Array(N * N); let n = 0;
    for (let i = 0; i < deep.length; i++) if (sea[i] && depth[i] < dthr && dist[i] > 25) { deep[i] = 1; n++; }
    if (n >= 1250) break;
  }
  const bright = new Uint8Array(N * N), shallow = new Uint8Array(N * N);
  for (let i = 0; i < sea.length; i++) {
    if (sea[i] && depth[i] > -3 && depth[i] < -0.5 && dist[i] > 15) bright[i] = 1;
    if (sea[i] && depth[i] > -10 && depth[i] < -0.5) shallow[i] = 1;
  }
  return { sea, dist, deep, dthr, bright, shallow };
}

// pipeline buffered_ok(): SCL not bad AND > 1 km from SCL 8/9 components >= 1 ha (minus persistent false clouds)
export function cloudDistance(scl, falsecloud) {
  const cloud = new Uint8Array(N * N); let any = false;
  for (let i = 0; i < scl.length; i++) if ((scl[i] === 8 || scl[i] === 9) && !falsecloud[i]) { cloud[i] = 1; any = true; }
  if (!any) return null;
  const { lab, sizes } = label(cloud); let big = false;
  for (let i = 0; i < cloud.length; i++) { cloud[i] = lab[i] && sizes[lab[i]] >= CLOUD_MIN_PX ? 1 : 0; if (cloud[i]) big = true; }
  if (!big) return null;
  const d = edt(cloud); for (let i = 0; i < d.length; i++) d[i] *= RES;   // metres
  return d;
}
export function bufferedOk(scl, cdist) {
  const ok = new Uint8Array(N * N);
  for (let i = 0; i < ok.length; i++) ok[i] = !BAD_SCL.includes(scl[i]) && (!cdist || cdist[i] > CLOUD_BUF_M) ? 1 : 0;
  return ok;
}
// persistent bright objects misclassified as cloud: SCL 8/9 in >= 30 % of nearly cloud-free scenes (< 10 % SCL 8/9)
export function falseCloud(scls) {
  const acc = new Float32Array(N * N); let n = 0;
  for (const scl of scls) {
    let c = 0; for (let i = 0; i < scl.length; i++) if (scl[i] === 8 || scl[i] === 9) c++;
    if (c / scl.length >= 0.1) continue;
    n++; for (let i = 0; i < scl.length; i++) if (scl[i] === 8 || scl[i] === 9) acc[i]++;
  }
  const fc = new Uint8Array(N * N); if (n >= 5) for (let i = 0; i < fc.length; i++) fc[i] = acc[i] / n >= 0.3 ? 1 : 0;
  return { fc, n_scenes: n };
}

async function main() {
  for (const sid of sites) {
    const s = SITES[sid]; const dir = siteDir(sid);
    const depth = await siteDepth(s);
    const M = selectionMasks(depth);
    const invFile = path.join(dir, "inventory.json");
    const inv = fs.existsSync(invFile) ? JSON.parse(fs.readFileSync(invFile, "utf8")) : { site: sid, years: {} };
    const items = [];
    for (const y of years) {
      const raw = await stacSearch(s, `${y}-06-01`, `${y}-10-31`, 80);
      const dd = dedupe(raw, s.tile, "acq");
      const ddDay = new Set(dedupe(raw.filter((it) => it.properties["eo:cloud_cover"] < 60 && it.properties.datetime.slice(5, 10) >= "07-15" && it.properties.datetime.slice(5, 10) <= "09-30"), s.tile, "day").map((it) => it.id));
      for (const it of dd) it._pipeline_day_keep = ddDay.has(it.id);
      console.log(sid, y, "STAC items", raw.length, "-> tile+dedupe", dd.length);
      writeJSON(path.join(dir, `stac_${y}.json`), raw.filter((it) => it.id.includes(s.tile)));
      inv.years[y] = { n_stac_raw: raw.length, n_tile: raw.filter((it) => it.id.includes(s.tile)).length, n_dedup_acq: dd.length, n_dedup_day: dedupe(raw, s.tile, "day").length };
      items.push(...dd);
    }
    // SCL for every scene
    await pool(items, 8, async (it) => {
      const f = path.join(dir, "scl", it.id + ".u8");
      if (fs.existsSync(f)) return;
      const a = await readBand(it, "scl", s);
      saveArr(f, Uint8Array.from(a));
    });
    const scls = items.map((it) => loadArr(path.join(dir, "scl", it.id + ".u8"), Uint8Array));
    const { fc, n_scenes } = falseCloud(scls);
    saveArr(path.join(dir, "falsecloud.u8"), fc);
    let nfc = 0; for (const v of fc) nfc += v;
    const nSea = M.sea.reduce((a, b) => a + b, 0), nSh = M.shallow.reduce((a, b) => a + b, 0), nDeep = M.deep.reduce((a, b) => a + b, 0);
    const scenes = items.map((it, k) => {
      const scl = scls[k]; const cd = cloudDistance(scl, fc); const ok = bufferedOk(scl, cd);
      let clrSea = 0, okSea = 0, okSh = 0, nDeepOk = 0, nBrOk = 0, nodataSea = 0; const sh = { 3: 0, 8: 0, 9: 0, 10: 0 };
      for (let i = 0; i < scl.length; i++) {
        if (M.sea[i]) {
          if (!BAD_SCL.includes(scl[i])) clrSea++;
          if (ok[i]) okSea++;
          if (scl[i] === 0) nodataSea++;
          if (sh[scl[i]] !== undefined) sh[scl[i]]++;
        }
        if (M.shallow[i] && ok[i]) okSh++;
        if (M.deep[i] && ok[i]) nDeepOk++;
        if (M.bright[i] && ok[i]) nBrOk++;
      }
      const p = it.properties;
      return {
        id: it.id, date: p.datetime.slice(0, 10), datetime: p.datetime, tile_cloud: p["eo:cloud_cover"],
        baseline: p["s2:processing_baseline"], boa_offset_applied: p["earthsearch:boa_offset_applied"],
        sun_elevation: p["view:sun_elevation"], sun_zenith: 90 - p["view:sun_elevation"], sun_azimuth: p["view:sun_azimuth"],
        view_incidence: p["view:incidence_angle"], nodata_pct_tile: p["s2:nodata_pixel_percentage"], platform: p.platform,
        pipeline_day_keep: it._pipeline_day_keep,  // survives s2_fetch.py search (cloud < 60, Jul 15-Sep 30) + per-day dedupe
        clear_sea_scl: clrSea / nSea,            // share of EMODnet sea pixels with SCL not in BAD_SCL (no buffer)
        clear_sea_buf: okSea / nSea,             // same with the 1 km cloud buffer
        clear_shallow: okSh / nSh,               // pipeline criterion (0.5-10 m, buffered)
        n_deep: nDeepOk, n_bright: nBrOk,        // pipeline requires >= 200 px at 10 m (= 50 px at 20 m)
        nodata_sea: nodataSea / nSea,
        scl_share_sea: Object.fromEntries(Object.entries(sh).map(([k, v]) => [k, v / nSea])),
      };
    });
    inv.falsecloud = { n_clear_scenes_used: n_scenes, px: nfc };
    inv.masks = { sea_px: nSea, shallow_px: nSh, deep_px: nDeep, deep_threshold_m: M.dthr, bright_px: M.bright.reduce((a, b) => a + b, 0), res_m: RES };
    inv.scenes = scenes;
    writeJSON(invFile, inv);
    for (const y of years) {
      const ys = scenes.filter((x) => x.date.startsWith(String(y)));
      console.log(sid, y, "scenes", ys.length, "clear_shallow>=0.5:", ys.filter((x) => x.clear_shallow >= 0.5).length, ">=0.8:", ys.filter((x) => x.clear_shallow >= 0.8).length);
    }
  }
}
if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` || process.argv[1].endsWith("01_inventory.mjs")) await main();
