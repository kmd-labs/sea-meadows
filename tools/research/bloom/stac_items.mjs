// Fetch every dataset.stac.json item of the given CMEMS products (anonymous) and print assets + variables.
// usage: node stac_items.mjs <outDir> PRODUCT_ID [PRODUCT_ID...]
import fs from 'node:fs';
import path from 'node:path';
const [outDir, ...products] = process.argv.slice(2);
const base = 'https://stac.marine.copernicus.eu/metadata/';
for (const pid of products) {
  const prod = await (await fetch(base + pid + '/product.stac.json')).json();
  for (const l of prod.links.filter(x => x.rel === 'item')) {
    const url = base + pid + '/' + l.href;
    const r = await fetch(url);
    const txt = await r.text();
    const dir = path.join(outDir, pid);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, l.href.replace(/\//g, '__')), txt);
    let it; try { it = JSON.parse(txt); } catch { console.log('  !! not JSON', url, r.status); continue; }
    console.log(`\n## ${pid} / ${it.id}  [${r.status}]`);
    const p = it.properties || {};
    console.log('  title:', p.title, '| datetime range:', p.start_datetime || '', '-', p.end_datetime || '');
    const dims = p['cube:dimensions'] || {};
    for (const [k, d] of Object.entries(dims)) {
      const ext = d.extent ? JSON.stringify(d.extent) : '';
      console.log(`  dim ${k}: ${ext} step=${d.step ?? ''} values=${d.values ? d.values.length : ''}`);
    }
    const vars = p['cube:variables'] || {};
    for (const [k, v] of Object.entries(vars)) console.log(`  var ${k}: ${v.standardName || v.standard_name || ''} [${v.unit || ''}] ${(v.description||'').slice(0,80)}`);
    for (const [k, a] of Object.entries(it.assets || {})) console.log(`  asset ${k}: ${a.href} ${a.type || ''}`);
  }
}
