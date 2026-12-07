// ASCII map of per-pixel flag frequency from a zarr_subset.mjs output JSON (grids by date).
// usage: node ascii_freq.mjs <json> <fromDate> <toDate> [mode]   mode: any (>0, default) | surf (2|3) | sub (1|3) | mean
import fs from 'node:fs';
const [file, from, to, mode = 'any'] = process.argv.slice(2);
const d = JSON.parse(fs.readFileSync(file, 'utf8'));
const dates = Object.keys(d.grids).filter(k => k >= from && k <= to);
const ny = d.lat.length, nx = d.lon.length;
const hit = new Float64Array(ny * nx), obs = new Float64Array(ny * nx);
for (const k of dates) d.grids[k].forEach((v, i) => {
  if (v === null) return; obs[i]++;
  if (mode === 'mean') hit[i] += v;
  else if (mode === 'surf' ? (v === 2 || v === 3) : mode === 'sub' ? (v === 1 || v === 3) : v > 0) hit[i]++;
});
const ramp = ' .:-=+*#%@';
const latDesc = d.lat[0] > d.lat.at(-1);
console.log(`${file} ${mode} ${from}..${to}: ${dates.length} dates; lat ${d.lat[0].toFixed(3)}..${d.lat.at(-1).toFixed(3)} lon ${d.lon[0].toFixed(3)}..${d.lon.at(-1).toFixed(3)}; '~' = never observed (land/mask)`);
const rows = [...Array(ny).keys()]; if (!latDesc) rows.reverse(); // print north at top
let vmax = 1; if (mode === 'mean') { vmax = 0; for (let i = 0; i < hit.length; i++) if (obs[i]) vmax = Math.max(vmax, hit[i] / obs[i]); }
for (const y of rows) {
  let s = '';
  for (let x = 0; x < nx; x++) { const i = y * nx + x; s += obs[i] ? ramp[Math.min(9, Math.floor((hit[i] / obs[i]) / vmax * 9.999))] : '~'; }
  console.log(d.lat[y].toFixed(3) + ' ' + s);
}
if (mode === 'mean') console.log('scale max =', vmax.toFixed(3));
