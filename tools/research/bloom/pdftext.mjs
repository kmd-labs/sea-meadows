// Extract plain text from a PDF (pdfjs-dist) to stdout, with page markers.
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import fs from 'node:fs';
const data = new Uint8Array(fs.readFileSync(process.argv[2]));
const doc = await getDocument({ data, verbosity: 0 }).promise;
for (let p = 1; p <= doc.numPages; p++) {
  const c = await (await doc.getPage(p)).getTextContent();
  process.stdout.write(`\n=== page ${p}\n` + c.items.map(i => i.str + (i.hasEOL ? '\n' : '')).join(''));
}
