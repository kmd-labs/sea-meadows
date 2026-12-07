// Dump structure, attributes and (small) variable values of a NetCDF4/HDF5 file with h5wasm.
// usage: node h5dump.mjs <file.nc> [maxValues]
import h5wasm from 'h5wasm/node';
import fs from 'node:fs';
await h5wasm.ready;
const [file, maxArg] = process.argv.slice(2);
const MAX = Number(maxArg || 60);
const f = new h5wasm.File(file, 'r');
const attrs = o => Object.fromEntries(Object.entries(o.attrs || {}).map(([k, a]) => {
  let v; try { v = a.value; } catch { v = '?'; }
  if (ArrayBuffer.isView(v)) v = Array.from(v);
  return [k, v];
}));
function walk(g, prefix = '') {
  for (const name of g.keys()) {
    const o = g.get(name);
    const p = prefix + '/' + name;
    if (o instanceof h5wasm.Group) { console.log('GROUP', p, JSON.stringify(attrs(o))); walk(o, p); continue; }
    if (o instanceof h5wasm.Dataset) {
      const a = attrs(o); delete a.DIMENSION_LIST; delete a.REFERENCE_LIST;
      console.log(`VAR ${p} shape=${JSON.stringify(o.shape)} dtype=${JSON.stringify(o.dtype)}`, JSON.stringify(a));
      const n = (o.shape || []).reduce((x, y) => x * y, 1);
      if (n <= MAX) { let v = o.value; if (ArrayBuffer.isView(v)) v = Array.from(v); console.log('   values:', JSON.stringify(v, (k, x) => typeof x === 'bigint' ? Number(x) : x)); }
      else {
        let v = o.value; if (ArrayBuffer.isView(v)) {
          let mn = Infinity, mx = -Infinity, cnt = 0; const fill = a._FillValue;
          for (const x of v) { const y = Number(x); if (Number.isNaN(y) || (fill !== undefined && y === Number(Array.isArray(fill) ? fill[0] : fill))) continue; cnt++; if (y < mn) mn = y; if (y > mx) mx = y; }
          console.log(`   n=${n} valid=${cnt} min=${mn} max=${mx}`);
        }
      }
    }
  }
}
console.log('GLOBAL', JSON.stringify(attrs(f), null, 1));
walk(f);
f.close();
