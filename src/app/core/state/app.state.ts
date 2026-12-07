import { Injectable, signal } from '@angular/core';
import { SiteId } from '../data/data.types';

/** observatory: the landing panel; history: the multi-source explorer (then and now is its first preset); data: open data. */
export type View = 'observatory' | 'history' | 'baltic' | 'sites' | 'numbers' | 'data';
export type SiteLayer = 'cls' | 'rgb' | 'chg' | 'periods' | 'years';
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
  | 'subbasins'
  | 'frames';

/** Single source of truth for what the map shows. */
@Injectable({ providedIn: 'root' })
export class AppState {
  /** Comparing data sources (the multi-source explorer) is the first view after the entry. */
  readonly view = signal<View>('history');
  readonly site = signal<SiteId>('puck');
  readonly year = signal<number>(2025);
  /** The yearly analyses open on the change from the year before (the user's choice). */
  readonly siteLayer = signal<SiteLayer>('chg');
  readonly balticLayers = signal<Record<BalticLayer, boolean>>({
    // seagrass conditions alone by default: the charophyte pair (conditions, observations) is one click away
    seagrass: true,
    rooted: false,
    hard: false,
    s2Visible: false,
    clarity: false,
    holasZostera: true,
    noltei: true,
    holasCharophytes: false,
    subbasins: true,
    frames: true
  });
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

  toggleBaltic(layer: BalticLayer, on: boolean) {
    this.balticLayers.update(s => ({ ...s, [layer]: on }));
  }

  openSite(id: SiteId) {
    this.site.set(id);
    this.view.set('sites');
  }

  openNumbers(anchor: string | null = null) {
    this.numbersAnchor.set(anchor);
    this.view.set('numbers');
  }
}
