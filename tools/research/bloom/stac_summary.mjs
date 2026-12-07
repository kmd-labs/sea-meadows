// Summarise a CMEMS STAC product.stac.json: title, extent, licence, child dataset links, variables.
import fs from 'node:fs';
for (const f of process.argv.slice(2)) {
  const p = JSON.parse(fs.readFileSync(f, 'utf8'));
  console.log('=== ' + p.id);
  console.log('title:', p.title);
  console.log('license:', p.license);
  console.log('extent:', JSON.stringify(p.extent));
  const keys = Object.keys(p).filter(k => !['links','description','extent','id','title','license'].includes(k));
  for (const k of keys) console.log(k + ':', JSON.stringify(p[k]).slice(0, 600));
  console.log('description:', (p.description || '').slice(0, 1500).replace(/\s+/g, ' '));
  for (const l of p.links || []) console.log('  link', l.rel, l.href, l.title || '');
}
