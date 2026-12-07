// Builds the social preview card src/assets/og-image.png (1200 × 630): bundles og-card.ts (the entry screen's map
// code), fills og-card.html with it, the map data and the KMD logotype, and shoots the page in headless Chrome.
// Needs Chrome (set CHROME to its path if it is not in the usual place) and the network for the Google fonts.
// The deploy runs it too (npm run build:og): there, if it fails, the committed card is kept and the deploy goes on.
// Usage: node tools/og/build-og.mjs [out.png]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const root = path.resolve(here, '../..');
const out = path.resolve(process.argv[2] ?? path.join(root, 'src/assets/og-image.png'));
const W = 1200;
const H = 630;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function build() {
  const chromes = [
    process.env.CHROME,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium'
  ].filter(Boolean);
  const chrome = chromes.find(p => fs.existsSync(p));
  if (!chrome) throw new Error('no Chrome found: set CHROME to its path');

  const bundle = await esbuild.build({ entryPoints: [path.join(here, 'og-card.ts')], bundle: true, format: 'iife', target: 'es2020', write: false });
  const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(root, 'src/design-system/assets/logo/kmd-black-orange.svg')).toString('base64');
  const data = fs.readFileSync(path.join(root, 'src/assets/data/entry_map.json'), 'utf8');
  const html = fs
    .readFileSync(path.join(here, 'og-card.html'), 'utf8')
    .replace('{{LOGO}}', () => logo)
    .replace('{{DATA}}', () => data)
    .replace('{{SCRIPT}}', () => bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'og-'));
  const page = path.join(tmp, 'og.html');
  fs.writeFileSync(page, html);

  const port = 9300 + Math.floor(Math.random() * 500);
  const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(tmp, 'profile')}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  try {
    let targets;
    for (let i = 0; i < 60 && !targets; i++) {
      try {
        targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      } catch {
        await sleep(250);
      }
    }
    if (!targets) throw new Error('Chrome did not start');
    const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
    await new Promise((ok, fail) => ((ws.onopen = ok), (ws.onerror = fail)));
    let id = 0;
    const pending = new Map();
    ws.onmessage = m => {
      const d = JSON.parse(m.data);
      if (d.id && pending.has(d.id)) pending.get(d.id)(d);
    };
    const send = (method, params = {}) =>
      new Promise((ok, fail) => {
        const i = ++id;
        pending.set(i, d => (d.error ? fail(new Error(`${method}: ${d.error.message}`)) : ok(d.result)));
        ws.send(JSON.stringify({ id: i, method, params }));
      });
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: pathToFileURL(page).href });
    let ready = false;
    for (let i = 0; i < 120 && !ready; i++) {
      await sleep(250);
      const r = await send('Runtime.evaluate', { expression: 'document.body?.dataset.ready === "1"', returnByValue: true });
      ready = r.result.value === true;
    }
    if (!ready) throw new Error('the card did not draw (fonts or data missing?)');
    await sleep(300);
    const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
    fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
    ws.close();
    console.log(`wrote ${path.relative(process.cwd(), out)} (${W} × ${H})`);
  } finally {
    proc.kill();
    await sleep(300);
    fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 3 });
  }
}

build().catch(err => {
  if (process.env.CI && fs.existsSync(out)) {
    console.warn(`build-og: ${err?.message ?? err}; kept the committed ${path.relative(root, out)}`);
    return;
  }
  console.error(err);
  process.exitCode = 1;
});
