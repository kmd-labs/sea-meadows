import { Injectable, computed, signal } from '@angular/core';
import { SiteId } from '../data/data.types';

/** observatory: the landing panel; history: the multi-source explorer (then and now is its first preset); conditions: the
 * Baltic in 200 squares rated for seagrass conditions; data: open data. */
export type View = 'observatory' | 'history' | 'conditions' | 'sites' | 'numbers' | 'data' | 'methods';
/** mosaic, mquality, mdate: the quality-screened annual mosaic, its observation quality and its observation dates. */
export type SiteLayer = 'cls' | 'rgb' | 'chg' | 'periods' | 'years' | 'mosaic' | 'mquality' | 'mdate';
/** The entry screen: the choice of look, then of the introduction's form (cards or a scrolling story), then the introduction. */
export type EntryStep = 'look' | 'format' | 'intro';
/** Layers of the overview maps that can be switched: dwarf eelgrass records and the frames of the yearly analyses. */
export type BalticLayer = 'noltei' | 'frames';

/** Single source of truth for what the map shows. */
@Injectable({ providedIn: 'root' })
export class AppState {
  /** The Observatory is the first view after the entry. */
  readonly view = signal<View>('observatory');
  readonly site = signal<SiteId>('puck');
  readonly year = signal<number>(2025);
  /** The yearly analyses open on vegetation occurrence: in how many reliable years each pixel was vegetated (the user's choice). */
  readonly siteLayer = signal<SiteLayer>('years');
  /** Vegetation occurrence: the numbers of years chosen on the bars (the map shows only their seabed); empty = all. */
  readonly yearsSel = signal<number[]>([]);
  /** The square picked in the conditions view (its id in the grid), or none. */
  readonly square = signal<string | null>(null);
  /** The areas of the conditions view: 55 km squares or the HELCOM sub-basins. */
  readonly conditionsBy = signal<'squares' | 'subbasins'>('squares');
  /** The Observatory panel: expanded (all of it), compact (title, figures, legend) or minimized (a small button). */
  readonly obsPanel = signal<'expanded' | 'compact' | 'minimized'>('compact');
  /** Layers of the overview maps (the Observatory, the explorer, the yearly analyses). */
  private readonly overviewLayers = signal<Record<BalticLayer, boolean>>({ noltei: true, frames: true });
  /** The layers of the overview maps. */
  readonly balticLayers = this.overviewLayers.asReadonly();
  /** The conditions for seagrass and for charophytes and other rooted plants over the yearly analyses (HELCOM rules). */
  readonly siteConditions = signal<{ seagrass: boolean; rooted: boolean }>({ seagrass: false, rooted: false });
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

  /** Adds or removes a number of years from the chosen bars. */
  toggleYears(k: number) {
    this.yearsSel.update(s => (s.includes(k) ? s.filter(x => x !== k) : [...s, k].sort((a, b) => a - b)));
  }

  /** Switches a layer of the overview maps. */
  toggleBaltic(layer: BalticLayer, on: boolean) {
    this.overviewLayers.update(s => ({ ...s, [layer]: on }));
  }

  /** Switches one of the two conditions layers of the yearly analyses. */
  toggleSiteConditions(layer: 'seagrass' | 'rooted', on: boolean) {
    this.siteConditions.update(s => ({ ...s, [layer]: on }));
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
