// The social preview card (1200 × 630): the entry screen's own map of the Baltic, split like the entry into Atlas
// (ink on paper) and Midnight (neon on night), with the title across the split. Bundled and shot by build-og.mjs.
import { EntryMap, SCENE_ALL, type EntryMapData } from '../../src/app/entry/entry-map';

declare const DATA: EntryMapData;

const W = 1200;
const H = 630;
/** The map sits under the title, a little left of the split (the gulfs of Bothnia and Finland glow on the night side). */
const TOP = 136;
const BOTTOM = 6;
const CENTRE = 588;

async function main() {
  await document.fonts.ready;
  const map = new EntryMap(DATA, '"Inter", sans-serif');
  const canvas = (id: string) => document.getElementById(id) as HTMLCanvasElement;
  const mh = H - TOP - BOTTOM;
  const mw = mh * map.aspect;
  const left = CENTRE - mw / 2;
  // the whole map with the coasts around it faintly, as behind the entry's two choices
  map.draw(canvas('paper'), canvas('night'), canvas('glow'), W, H, { top: TOP, right: W - left - mw, bottom: BOTTOM, left }, { ...SCENE_ALL, coast: 1 });
  document.body.dataset['ready'] = '1';
}

void main();
