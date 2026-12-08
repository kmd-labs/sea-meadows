import { Injectable, computed, signal } from '@angular/core';
import { SiteId } from '../data/data.types';

/** observatory: the landing panel; history: the multi-source explorer (then and now is its first preset); conditions: the
 * Baltic in 200 squares rated for seagrass conditions; data: open data. */
export type View = 'observatory' | 'history' | 'baltic' | 'conditions' | 'sites' | 'numbers' | 'data';
/** mosaic, mquality, mdate: the quality-screened annual mosaic, its observation quality and its observation dates. */
export type SiteLayer = 'cls' | 'rgb' | 'chg' | 'periods' | 'years' | 'mosaic' | 'mquality' | 'mdate';
/** The entry screen: the choice of look, then of the introduction's form (cards or a scrolling story), then the introduction. */
export type EntryStep = 'look' | 'format' | 'intro';
export type BalticLayer =
  | 'seagrass'
  | 'rooted'
  | 'hard'
  | 's2Visible'
  | 'clarity'
  | 'holasZostera'
  | 'noltei'
  | 'holasCharophytes'
  | 'frames';

/** Single source of truth for what the map shows. */
@Injectable({ providedIn: 'root' })
export class AppState {
  /** The Observatory is the first view after the entry. */
  readonly view = signal<View>('observatory');
  readonly site = signal<SiteId>('puck');
  readonly year = signal<number>(2025);
  /** The yearly analyses open on meadow occurrence: in how many reliable years each pixel was vegetated (the user's choice). */
  readonly siteLayer = signal<SiteLayer>('years');
  /** Meadow occurrence: the numbers of years chosen on the bars (the map shows only their seabed); empty = all. */
  readonly yearsSel = signal<number[]>([]);
  /** The square picked in the conditions view (its id in the grid), or none. */
  readonly square = signal<string | null>(null);
  /** The areas of the conditions view: 55 km squares or the HELCOM sub-basins. */
  readonly conditionsBy = signal<'squares' | 'subbasins'>('squares');
  /** The Observatory panel: expanded (all of it), compact (title, figures, legend) or minimized (a small button). */
  readonly obsPanel = signal<'expanded' | 'compact' | 'minimized'>('compact');
  /** Layers of the overview maps (the Observatory, the explorer, the yearly analyses): records, frames, sub-basins. */
  private readonly overviewLayers = signal<Record<BalticLayer, boolean>>({
    seagrass: true,
    rooted: false,
    hard: false,
    s2Visible: false,
    clarity: false,
    holasZostera: true,
    noltei: true,
    holasCharophytes: false,
    frames: true
  });
  /** Layers of the potential map, its own set: it opens on its two main layers, the conditions for seagrass and for
   * charophytes and other rooted plants; observations, frames and borders are a click away. */
  private readonly potentialLayers = signal<Record<BalticLayer, boolean>>({
    seagrass: true,
    rooted: true,
    hard: false,
    s2Visible: false,
    clarity: false,
    holasZostera: false,
    noltei: false,
    holasCharophytes: false,
    frames: false
  });
  /** The layers of the view on screen. */
  readonly balticLayers = computed(() => (this.view() === 'baltic' ? this.potentialLayers() : this.overviewLayers()));
  readonly playing = signal(false);
  /** Section of the "in numbers" view to scroll to when it opens (set by links from the map views). */
  readonly numbersAnchor = signal<string | null>(null);
  /** Position of the then-and-now divider, as a share of the map width. */
  readonly compareX = signal(0.5);

  /** Every visit starts at the entry (as in kmd-labs/watershed); null once the map is on screen. */
  readonly entry = signal<EntryStep | null>('look');
  /** The entry has been passed once in this visit, so it may be closed without a choice. */
  readonly entryDone = signal(false);

  /** The part of the introduction to open on (its slide id), once; null for the beginning. */
  readonly primerTarget = signal<'map' | null>(null);

  /** Opens the introduction to seagrass meadows again (from the view switcher), at its beginning or at the guide to the map. */
  openPrimer(target: 'map' | null = null) {
    this.primerTarget.set(target);
    this.entry.set('intro');
  }

  /** Switches a layer of the view on screen, or of the named set (e.g. the potential map, before opening it). */
  /** Adds or removes a number of years from the chosen bars. */
  toggleYears(k: number) {
    this.yearsSel.update(s => (s.includes(k) ? s.filter(x => x !== k) : [...s, k].sort((a, b) => a - b)));
  }

  toggleBaltic(layer: BalticLayer, on: boolean, set: 'potential' | 'overview' = this.view() === 'baltic' ? 'potential' : 'overview') {
    (set === 'potential' ? this.potentialLayers : this.overviewLayers).update(s => ({ ...s, [layer]: on }));
  }

  openSite(id: SiteId) {
    this.site.set(id);
    this.yearsSel.set([]);
    this.view.set('sites');
  }

  openNumbers(anchor: string | null = null) {
    this.numbersAnchor.set(anchor);
    this.view.set('numbers');
  }
}
