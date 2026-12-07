// Step 2: read reflectance bands for the scenes that can contribute to any window, onto the 20 m frame grid.
// Selected: Jun 1 - Sep 30 scenes with >= 5 % of sea pixels clear after the 1 km cloud buffer, plus October scenes
// with >= 30 % clear water (SCL only) for the per-scene water-quality table.
// 10 m bands (B02, B03, B04, B08) are read from COG overview level 1 (20 m); B05, B06, B11 at native 20 m.
// Stored as harmonised DN (reflectance = DN / 10000); if an item had baseline >= 04.00 and
// earthsearch:boa_offset_applied == false the -1000 offset is applied here (none were found, see log).
// Usage: node 02_fetch_bands.mjs [site,site] [year,year]
import fs from "node:fs";
import path from "node:path";
import { SITES, BANDS, readBand, pool, saveArr, siteDir, readJSON, writeJSON } from "./lib.mjs";

const sites = (process.argv[2] || "puck,fehmarn").split(",");
const years = (process.argv[3] || "2024,2025").split(",").map(Number);

export function selectForBands(sc) {
  const md = sc.date.slice(5);
  return (md >= "06-01" && md <= "09-30" && sc.clear_sea_buf >= 0.05) || (md >= "10-01" && sc.clear_sea_scl >= 0.3);
}

for (const sid of sites) {
  const s = SITES[sid]; const dir = siteDir(sid);
  const inv = readJSON(path.join(dir, "inventory.json"));
  const items = {};
  for (const y of years) for (const it of readJSON(path.join(dir, `stac_${y}.json`))) items[it.id] = it;
  const sel = inv.scenes.filter((sc) => years.includes(+sc.date.slice(0, 4)) && selectForBands(sc));
  console.log(sid, "scenes to read:", sel.length);
  const jobs = [];
  for (const sc of sel) for (const key of Object.keys(BANDS)) jobs.push([sc, key]);
  const log = [];
  let done = 0; const t0 = Date.now();
  await pool(jobs, 12, async ([sc, key]) => {
    const f = path.join(dir, "bands", sc.id, key + ".u16");
    if (!fs.existsSync(f)) {
      const it = items[sc.id];
      let a = Uint16Array.from(await readBand(it, key, s));
      const p = it.properties; const bl = parseFloat(p["s2:processing_baseline"]);
      if (bl >= 4 && p["earthsearch:boa_offset_applied"] === false) {
        for (let i = 0; i < a.length; i++) a[i] = a[i] > 1000 ? a[i] - 1000 : (a[i] ? 1 : 0);
        log.push([sc.id, key, "offset -1000 applied"]);
      }
      saveArr(f, a);
    }
    if (++done % 100 === 0) console.log(sid, done, "/", jobs.length, ((Date.now() - t0) / 1000).toFixed(0) + " s");
  });
  writeJSON(path.join(dir, "bands_log.json"), { selected: sel.map((x) => x.id), offset_fixes: log });
}
