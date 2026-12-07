// Quality-screened annual Sentinel-2 mosaic of a 20 × 20 km site frame (the recommendation of
// docs/research/s2-compositing/): every L2A scene is screened for clouds, shadow, sun glint, turbidity and bloom proxies;
// the mosaic is the per-pixel median of the good observations of 15 July – 30 September, filled from limited ones, and
// from June – October only where nothing else exists. Each pixel keeps its class (reliable / limited / none), the number
// of observations and their median date. Nothing is simulated: a pixel without a usable observation stays empty.
//
// Usage:  node s2_mosaic.mjs <site,site|all> <year,year> [--test]
//   --test  also computes the plain median (all clear observations, no water-quality screening) and compares the two:
//           year-to-year consistency and separability against the reference layers of the experiment.
// Reuses tools/research/s2_compositing (STAC inventory, COG reads at 20 m, cloud masks, bathymetry); runs its steps 1–2
// for a site/year that has no cache yet. Output: src/assets/data/sites/<site>/mosaic_<y>.webp, mqual_<y>.png,
// mdate_<y>.png and the "mosaic" section of site.json. Provisional thresholds are documented in docs/s2-mosaic.md.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { SITES, N, RES, BAD_SCL, siteDir, readJSON, loadArr, siteDepth, edt, label, dilate, quantile, median, pearson, auc, round, doy } from '../research/s2_compositing/lib.mjs';
import { selectionMasks, cloudDistance, bufferedOk } from '../research/s2_compositing/01_inventory.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..');
const RESEARCH = path.join(ROOT, 'tools', 'research', 's2_compositing');
const PUB = path.join(ROOT, 'src', 'assets', 'data', 'sites');

const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const sites = !args[0] || args[0] === 'all' ? Object.keys(SITES) : args[0].split(',');
const YEARS = (args[1] || '2024,2025,2026').split(',').map(Number);
const TEST = process.argv.includes('--test');

// ── the method's settings (see docs/s2-mosaic.md for their grounds) ──
export const PRIMARY = ['07-15', '09-30'];
export const EXTENDED = ['06-01', '10-31'];
export const T = {
  clearUnsuitable: 0.3, // share of the shallow zone clear of clouds (1 km buffer) below which a scene is unsuitable
  clearLimited: 0.6,
  glintUnsuitable: 0.015, // median B11 over deep water (reflectance): sun glint or haze
  glintLimited: 0.008,
  turbUnsuitable: 2.5, // median B04 over deep water, as a multiple of the site's seasonal median: turbid or bloom water
  turbLimited: 1.5,
  darkLimited: 0.5, // deep water darker than half the seasonal median: atmospheric over-correction suspected
  ndciMads: 2, // NDCI over deep water above the seasonal median + 2 MAD: a chlorophyll (bloom) proxy
  scumLimited: 0.5, // share of deep-water pixels with NIR > red: surface scum, glint or haze
  minDeep: 200, // deep-water pixels needed to assess the water at all
  reliableObs: 3 // good observations in the primary window for a pixel to count as reliable
};
const md = d => d.slice(5, 10);
const inWin = (d, w) => md(d) >= w[0] && md(d) <= w[1];
const BANDS5 = ['blue', 'green', 'red', 'nir', 'rededge1', 'swir16'];

/** Grey or blue tone like site_analysis.py: reflectance / 0.085, gamma 0.6. */
const tone = v => Math.round(Math.pow(Math.min(Math.max(v / 0.085, 0), 1), 0.6) * 255);

function ensureCache(sid, years) {
  const dir = siteDir(sid);
  const invFile = path.join(dir, 'inventory.json');
  // the inventory keeps a section per year it covers
  const have = fs.existsSync(invFile) ? Object.keys(readJSON(invFile).years ?? {}).map(Number) : [];
  const need = years.filter(y => !have.includes(y));
  if (!need.length) return;
  // the experiment's inventory keeps one set of years per site: ask for all of them
  const all = [...new Set([...have, ...years])].sort().join(',');
  for (const step of ['01_inventory.mjs', '02_fetch_bands.mjs']) {
    console.log(sid, 'running', step, all);
    const r = spawnSync(process.execPath, ['--max-old-space-size=8192', path.join(RESEARCH, step), sid, all], { stdio: 'inherit', cwd: RESEARCH });
    if (r.status !== 0) throw new Error(`${step} failed for ${sid}`);
  }
}

/** Water, sea, shallow zone (0.5–10 m, away from land) and deep water (> 3 m, > 100 m from land), as the experiment. */
function masks(sid, inv, depth) {
  const dir = siteDir(sid);
  const WATER = loadArr(path.join(dir, 'water.u8'), Uint8Array);
  const { lab } = label(WATER);
  const seaLab = new Set();
  for (let i = 0; i < lab.length; i++) if (lab[i] && depth[i] < -5) seaLab.add(lab[i]);
  const SEA = new Uint8Array(N * N);
  for (let i = 0; i < SEA.length; i++) SEA[i] = seaLab.has(lab[i]) ? 1 : 0;
  const LAND = WATER.map(v => 1 - v);
  const NEAR = dilate(LAND, 2);
  const DISTL = edt(LAND);
  const SHALLOW = new Uint8Array(N * N);
  const DEEP = new Uint8Array(N * N);
  for (let i = 0; i < SEA.length; i++) {
    if (SEA[i] && !NEAR[i] && depth[i] > -10 && depth[i] < -0.5) SHALLOW[i] = 1;
    if (SEA[i] && depth[i] < -3 && DISTL[i] > 5) DEEP[i] = 1;
  }
  return { WATER, SEA, SHALLOW, DEEP };
}

function waterMaskIfMissing(sid, inv) {
  const dir = siteDir(sid);
  if (fs.existsSync(path.join(dir, 'water.u8'))) return;
  // the experiment's step 4 makes it; run it once in scenes-only mode
  const r = spawnSync(process.execPath, ['--max-old-space-size=8192', path.join(RESEARCH, '04_analyze.mjs'), sid, Object.keys(inv.years).join(','), '--scenes-only'], { stdio: 'inherit', cwd: RESEARCH });
  if (r.status !== 0) throw new Error('water mask failed for ' + sid);
}

const loadBand = (dir, sc, k) => {
  const a = loadArr(path.join(dir, 'bands', sc.id, k + '.u16'), Uint16Array);
  const f = new Float32Array(N * N);
  for (let i = 0; i < f.length; i++) f[i] = a[i] ? a[i] / 10000 : NaN;
  return f;
};

/** The water of one scene, over deep water clear of clouds: the screening indicators. */
function screen(sc, b, ok, DEEP) {
  const red = [], sw = [], nd = [];
  let scum = 0, n = 0;
  for (let i = 0; i < ok.length; i++) {
    if (!ok[i] || !DEEP[i]) continue;
    const r = b.red[i], s = b.swir16[i], e = b.rededge1[i], ni = b.nir[i];
    if (!Number.isFinite(r) || !Number.isFinite(s)) continue;
    n++;
    red.push(r);
    sw.push(s);
    if (Number.isFinite(e) && e + r > 0) nd.push((e - r) / (e + r));
    if (Number.isFinite(ni) && ni > r) scum++;
  }
  return {
    deep_px: n,
    turb: n ? median(red) : null,
    glint: n ? median(sw) : null,
    ndci: nd.length ? median(nd) : null,
    scum: n ? scum / n : null
  };
}

function classify(s, base) {
  const why = [];
  let cls = 'good';
  const worse = (c, reason) => {
    why.push(reason);
    if (c === 'unsuitable' || cls === 'good') cls = c;
  };
  if (s.clear_shallow < T.clearUnsuitable) worse('unsuitable', 'clouds');
  else if (s.clear_shallow < T.clearLimited) worse('limited', 'clouds');
  if (s.deep_px < T.minDeep) worse('unsuitable', 'no clear deep water');
  else {
    if (s.glint >= T.glintUnsuitable) worse('unsuitable', 'glint');
    else if (s.glint >= T.glintLimited) worse('limited', 'glint');
    const tr = base.turb ? s.turb / base.turb : 1;
    if (tr >= T.turbUnsuitable) worse('unsuitable', 'turbid');
    else if (tr >= T.turbLimited) worse('limited', 'turbid');
    if (tr < T.darkLimited) worse('limited', 'correction suspect');
    if (s.ndci !== null && base.ndciMed !== null) {
      if (s.ndci > base.ndciMed + T.ndciMads * base.ndciMad) worse('limited', 'chlorophyll');
      // far below the norm: red edge darker than red over open water, as an over-corrected atmosphere leaves it
      else if (s.ndci < base.ndciMed - T.ndciMads * base.ndciMad) worse('limited', 'correction suspect');
    }
    if (s.scum >= T.scumLimited) worse('limited', 'scum or glint');
  }
  return { cls, why: [...new Set(why)] };
}

function depthStratifiedAUC(vals, valid, pos, neg, depth, lo = 1, hi = 6, maxPer = 20000) {
  let num = 0, den = 0;
  for (let d = lo; d < hi; d++) {
    const P = [], Q = [];
    for (let i = 0; i < vals.length; i++) {
      if (!valid[i]) continue;
      const z = -depth[i];
      if (!(z >= d && z < d + 1)) continue;
      const v = vals[i];
      if (!Number.isFinite(v)) continue;
      if (pos[i]) P.push(-v);
      else if (neg[i]) Q.push(-v);
    }
    if (P.length < 20 || Q.length < 20) continue;
    const sub = a => (a.length <= maxPer ? a : Array.from({ length: maxPer }, (_, k) => a[Math.floor((k * a.length) / maxPer)]));
    const r = auc(sub(P), sub(Q));
    const w = P.length * Q.length;
    num += r.auc * w;
    den += w;
  }
  return den ? round(num / den, 3) : null;
}

/** RGBA PNG (palette-free), via sharp. */
const png = (file, rgba) => sharp(Buffer.from(rgba.buffer), { raw: { width: N, height: N, channels: 4 } }).png({ compressionLevel: 9, palette: true, colours: 64, dither: 0 }).toFile(file);

// the date ramp, 1 June (152) to 31 October (304): a blue-to-yellow ramp that is not a seagrass colour
const DATE0 = 152, DATE1 = 304;
const dateColour = d => {
  const t = Math.min(1, Math.max(0, (d - DATE0) / (DATE1 - DATE0)));
  const stops = [
    [24, 54, 112],
    [70, 120, 160],
    [150, 175, 140],
    [236, 214, 92]
  ];
  const x = t * (stops.length - 1);
  const j = Math.min(Math.floor(x), stops.length - 2);
  const f = x - j;
  return stops[j].map((v, q) => Math.round(v + (stops[j + 1][q] - v) * f));
};
const QUAL = { reliable: [64, 132, 196, 150], limited: [224, 160, 56, 175], none: [128, 128, 128, 185] };

async function runSite(sid) {
  const s = SITES[sid];
  ensureCache(sid, YEARS);
  const dir = siteDir(sid);
  const inv = readJSON(path.join(dir, 'inventory.json'));
  waterMaskIfMissing(sid, inv);
  const depth = await siteDepth(s);
  const M = selectionMasks(depth);
  const fc = loadArr(path.join(dir, 'falsecloud.u8'), Uint8Array);
  const { WATER, SEA, SHALLOW, DEEP } = masks(sid, inv, depth);
  const nShallow = SHALLOW.reduce((a, v) => a + v, 0);
  const sitePub = path.join(PUB, sid);
  const siteJson = path.join(sitePub, 'site.json');
  const js = readJSON(siteJson);
  const out = { method: 'quality-screened per-pixel median', resolution_m: RES, primary: PRIMARY, extended: EXTENDED, thresholds: T, years: {} };
  const test = {};

  for (const y of YEARS) {
    const scenes = inv.scenes.filter(sc => +sc.date.slice(0, 4) === y && inWin(sc.date, EXTENDED) && fs.existsSync(path.join(dir, 'bands', sc.id, 'swir16.u16')));
    // indicators of every scene
    const rows = [];
    for (const sc of scenes) {
      const scl = loadArr(path.join(dir, 'scl', sc.id + '.u8'), Uint8Array);
      const ok = bufferedOk(scl, cloudDistance(scl, fc));
      for (let i = 0; i < ok.length; i++) if (!WATER[i]) ok[i] = 0;
      const b = Object.fromEntries(['red', 'nir', 'rededge1', 'swir16'].map(k => [k, loadBand(dir, sc, k)]));
      rows.push({ sc, ...screen(sc, b, ok, DEEP), clear_shallow: sc.clear_shallow });
    }
    // the site's seasonal baseline: scenes of the primary window clear enough to judge their water
    const judged = rows.filter(r => inWin(r.sc.date, PRIMARY) && r.clear_shallow >= T.clearUnsuitable && r.deep_px >= T.minDeep);
    const nd = judged.map(r => r.ndci).filter(v => v !== null);
    const ndciMed = nd.length ? median(nd) : null;
    const base = {
      turb: judged.length ? median(judged.map(r => r.turb)) : null,
      ndciMed,
      ndciMad: nd.length ? 1.4826 * median(nd.map(v => Math.abs(v - ndciMed))) : 0
    };
    for (const r of rows) Object.assign(r, classify(r, base));

    // per-pixel median, tier by tier
    const tiers = [
      { name: 'good', pick: r => r.cls === 'good' && inWin(r.sc.date, PRIMARY) },
      // where good observations are too few, the median is taken again over the good and the limited ones together
      { name: 'limited', pick: r => (r.cls === 'good' || r.cls === 'limited') && inWin(r.sc.date, PRIMARY) },
      { name: 'extended', pick: r => r.cls === 'good' && !inWin(r.sc.date, PRIMARY) }
    ];
    const comp = { blue: new Float32Array(N * N).fill(NaN), green: new Float32Array(N * N).fill(NaN), red: new Float32Array(N * N).fill(NaN) };
    const count = new Uint8Array(N * N);
    const dateMed = new Uint16Array(N * N);
    const tierOf = new Uint8Array(N * N); // 0 none, 1 good, 2 limited, 3 extended
    const goodN = new Uint8Array(N * N);
    const usedScenes = new Set();
    for (let ti = 0; ti < tiers.length; ti++) {
      const sel = rows.filter(tiers[ti].pick);
      if (!sel.length) continue;
      const need = new Uint8Array(N * N);
      let anyNeed = false;
      for (let i = 0; i < need.length; i++) {
        // the good tier for every water pixel; the others only where too few good observations were found
        need[i] = WATER[i] && (ti === 0 || (ti === 1 && goodN[i] < T.reliableObs) || (ti === 2 && !count[i])) ? 1 : 0;
        if (need[i]) anyNeed = true;
      }
      if (!anyNeed) continue;
      const okS = [], bS = [], dS = [];
      for (const r of sel) {
        const scl = loadArr(path.join(dir, 'scl', r.sc.id + '.u8'), Uint8Array);
        okS.push(bufferedOk(scl, cloudDistance(scl, fc)));
        bS.push({ blue: loadBand(dir, r.sc, 'blue'), green: loadBand(dir, r.sc, 'green'), red: loadBand(dir, r.sc, 'red') });
        dS.push(doy(r.sc.date));
      }
      const tmpB = new Float32Array(64), tmpG = new Float32Array(64), tmpR = new Float32Array(64), tmpD = new Float32Array(64);
      for (let i = 0; i < N * N; i++) {
        if (!need[i]) continue;
        let k = 0;
        // already gathered good values stay in the median when limited ones are added
        for (let si = 0; si < sel.length; si++) {
          if (!okS[si][i]) continue;
          const g = bS[si].green[i];
          if (!Number.isFinite(g)) continue;
          if (k >= 64) break;
          tmpB[k] = bS[si].blue[i];
          tmpG[k] = g;
          tmpR[k] = bS[si].red[i];
          tmpD[k] = dS[si];
          k++;
          usedScenes.add(sel[si].sc.id);
        }
        if (!k) continue;
        if (ti === 0) goodN[i] = k;
        // the second tier changes a pixel only where it adds limited observations to its good ones
        if (ti === 1 && k <= goodN[i]) continue;
        const medOf = a => {
          const v = Array.from(a.subarray(0, k)).sort((p, q) => p - q);
          return k % 2 ? v[(k - 1) / 2] : (v[k / 2 - 1] + v[k / 2]) / 2;
        };
        comp.blue[i] = medOf(tmpB);
        comp.green[i] = medOf(tmpG);
        comp.red[i] = medOf(tmpR);
        dateMed[i] = Math.round(medOf(tmpD));
        count[i] = Math.min(255, k);
        tierOf[i] = ti === 0 ? 1 : ti + 1;
      }
    }
    // the class of each pixel: reliable = enough good observations in the window; limited = fewer, or limited or
    // out-of-window ones; none = no usable observation (insufficient optical evidence, not absence of seagrass)
    let nRel = 0, nLim = 0, nNone = 0;
    const qual = new Uint8Array(N * N * 4);
    const rgb = new Uint8Array(N * N * 4);
    const dates = new Uint8Array(N * N * 4);
    for (let i = 0; i < N * N; i++) {
      if (!WATER[i]) continue;
      const c = !count[i] ? 'none' : tierOf[i] === 1 && goodN[i] >= T.reliableObs ? 'reliable' : 'limited';
      if (SHALLOW[i]) c === 'reliable' ? nRel++ : c === 'limited' ? nLim++ : nNone++;
      qual.set(QUAL[c], i * 4);
      if (count[i]) {
        rgb.set([tone(comp.red[i]), tone(comp.green[i]), tone(comp.blue[i]), 255], i * 4);
        dates.set([...dateColour(dateMed[i]), 230], i * 4);
      }
    }
    const pub = { rgb: `mosaic_${y}.webp`, quality: `mqual_${y}.png`, dates: `mdate_${y}.png` };
    await sharp(Buffer.from(rgb.buffer), { raw: { width: N, height: N, channels: 4 } }).webp({ quality: 80, alphaQuality: 90 }).toFile(path.join(sitePub, pub.rgb));
    await png(path.join(sitePub, pub.quality), qual);
    await png(path.join(sitePub, pub.dates), dates);
    const cnt = c => rows.filter(r => r.cls === c).length;
    out.years[y] = {
      scenes: rows.map(r => ({
        id: r.sc.id,
        date: r.sc.date,
        window: inWin(r.sc.date, PRIMARY) ? 'primary' : 'extended',
        cls: r.cls,
        why: r.why,
        clear: round(r.clear_shallow, 3),
        glint: round(r.glint, 4),
        turb: round(r.turb, 4),
        turb_rel: base.turb && r.turb ? round(r.turb / base.turb, 2) : null,
        ndci: round(r.ndci, 3),
        scum: round(r.scum, 2),
        used: usedScenes.has(r.sc.id)
      })),
      counts: { good: cnt('good'), limited: cnt('limited'), unsuitable: cnt('unsuitable'), primary: rows.filter(r => inWin(r.sc.date, PRIMARY)).length },
      extended_used: rows.some(r => !inWin(r.sc.date, PRIMARY) && usedScenes.has(r.sc.id)),
      shallow: { reliable: round(nRel / nShallow, 3), limited: round(nLim / nShallow, 3), none: round(nNone / nShallow, 3) },
      dates: (() => {
        const ds = [];
        for (let i = 0; i < N * N; i++) if (SHALLOW[i] && count[i]) ds.push(dateMed[i]);
        if (!ds.length) return null;
        const toDate = d => new Date(Date.UTC(y, 0, d)).toISOString().slice(0, 10);
        return { p10: toDate(quantile(ds, 0.1)), median: toDate(median(ds)), p90: toDate(quantile(ds, 0.9)) };
      })(),
      assets: pub
    };
    console.log(sid, y, 'scenes', rows.length, JSON.stringify(out.years[y].counts), 'shallow', JSON.stringify(out.years[y].shallow));

    if (TEST) {
      // the plain median of the primary window: every clear observation, no water-quality screening
      const sel = rows.filter(r => inWin(r.sc.date, PRIMARY) && r.clear_shallow >= 0.05);
      const okS = [], gS = [];
      for (const r of sel) {
        const scl = loadArr(path.join(dir, 'scl', r.sc.id + '.u8'), Uint8Array);
        okS.push(bufferedOk(scl, cloudDistance(scl, fc)));
        gS.push(loadBand(dir, r.sc, 'green'));
      }
      const plain = new Float32Array(N * N).fill(NaN);
      const tmp = [];
      for (let i = 0; i < N * N; i++) {
        if (!SHALLOW[i]) continue;
        tmp.length = 0;
        for (let si = 0; si < sel.length; si++) if (okS[si][i] && Number.isFinite(gS[si][i])) tmp.push(gS[si][i]);
        if (tmp.length) plain[i] = median(tmp);
      }
      test[y] = { screened: comp.green, plain };
    }
  }
  js.mosaic = out;
  fs.writeFileSync(siteJson, JSON.stringify(js));

  if (TEST) {
    const vdir = path.join(dir, 'validation');
    const rd = f => (fs.existsSync(path.join(vdir, f)) ? loadArr(path.join(vdir, f), Uint8Array) : null);
    const zos = rd('hub_zostera.u8'), sand = rd('hub_bare_sand.u8'), holas = rd('holas_presence.u8');
    const res = { site: sid, years: {}, pairs: [] };
    for (const y of YEARS) {
      const r = {};
      for (const k of ['screened', 'plain']) {
        const v = test[y][k];
        const valid = SHALLOW.map((s, i) => s && Number.isFinite(v[i]));
        r[k] = {
          coverage: round(valid.reduce((a, b) => a + b, 0) / nShallow, 3),
          auc_zos_sand: zos && zos.some(Boolean) ? depthStratifiedAUC(v, valid, zos.map((a, i) => a && SHALLOW[i]), sand.map((a, i) => a && SHALLOW[i]), depth) : null,
          auc_holas: holas ? depthStratifiedAUC(v, valid, holas.map((a, i) => a && SHALLOW[i]), SHALLOW.map((a, i) => a && !holas[i]), depth) : null
        };
      }
      res.years[y] = r;
    }
    for (let a = 0; a < YEARS.length; a++)
      for (let b = a + 1; b < YEARS.length; b++) {
        const pr = { pair: `${YEARS[a]}-${YEARS[b]}` };
        for (const k of ['screened', 'plain']) {
          const x = [], z = [];
          const A = test[YEARS[a]][k], B = test[YEARS[b]][k];
          for (let i = 0; i < N * N; i++) if (SHALLOW[i] && Number.isFinite(A[i]) && Number.isFinite(B[i])) {
            x.push(A[i]);
            z.push(B[i]);
          }
          const mad = median(x.map((v, i) => Math.abs(v - z[i])));
          pr[k] = { r: round(pearson(x, z), 3), mad: round(mad, 4), n: x.length };
        }
        res.pairs.push(pr);
      }
    const tf = path.join(ROOT, 'docs', 'research', 's2-compositing', `mosaic_test_${sid}.json`);
    fs.writeFileSync(tf, JSON.stringify(res, null, 1));
    console.log(sid, 'test', JSON.stringify(res));
  }
}

for (const sid of sites) await runSite(sid);
