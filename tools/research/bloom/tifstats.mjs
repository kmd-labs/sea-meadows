// Print size, georeferencing and value histogram (or quantiles) of a GeoTIFF.
// usage: node tifstats.mjs <file.tif> [hist|quant]
import { fromFile } from 'geotiff';
const [file, mode = 'hist'] = process.argv.slice(2);
const tif = await fromFile(file);
const img = await tif.getImage();
const [r] = await img.readRasters();
const nodata = img.getGDALNoData();
console.log(file, `${img.getWidth()}x${img.getHeight()}`, 'bbox', img.getBoundingBox().map(v => +v.toFixed(4)).join(','), 'res', img.getResolution().map(v => +v.toFixed(6)).join(','), 'nodata', nodata, 'dtype', r.constructor.name);
if (mode === 'hist') { const h = {}; for (const v of r) h[v] = (h[v] || 0) + 1; console.log('hist', JSON.stringify(h)); }
else { const v = Array.from(r).filter(x => Number.isFinite(x) && x !== nodata && x !== 0).sort((a, b) => a - b); const q = p => v[Math.floor(p * (v.length - 1))]; console.log('n>0', v.length, 'of', r.length, 'p5/p25/p50/p75/p95/max', [0.05, .25, .5, .75, .95, 1].map(q).map(x => +x.toFixed(3)).join(' ')); }
