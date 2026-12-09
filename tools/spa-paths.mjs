// Copies the built index.html into each view's folder (and 404.html), so GitHub Pages serves the views' own URLs,
// e.g. /sea-meadows/observatory/ (the paths match VIEW_SLUGS in src/app/core/state/view-url.service.ts).
// Usage: node tools/spa-paths.mjs [dist/sea-meadows/browser]
import fs from 'node:fs';
import path from 'node:path';

const out = process.argv[2] ?? 'dist/sea-meadows/browser';
const index = path.join(out, 'index.html');
if (!fs.existsSync(index)) throw new Error(`no ${index}: build first`);
// 'potential' is the removed potential map: its old links open the yearly analyses (SLUG_VIEWS)
const slugs = ['compare', 'observatory', 'potential', 'conditions', 'sites', 'numbers', 'data', 'methods'];
// the yearly analyses have a path per site (folders of the site data)
const sites = fs.readdirSync('src/assets/data/sites', { withFileTypes: true }).filter(d => d.isDirectory()).map(d => `sites/${d.name}`);
const html = fs.readFileSync(index);
for (const p of [...slugs, ...sites]) {
  fs.mkdirSync(path.join(out, p), { recursive: true });
  fs.writeFileSync(path.join(out, p, 'index.html'), html);
}
fs.writeFileSync(path.join(out, '404.html'), html);
console.log(`index.html copied to ${slugs.length + sites.length} view paths and 404.html`);
