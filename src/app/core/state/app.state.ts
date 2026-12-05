import { Injectable, signal } from '@angular/core';
import { SiteId } from '../data/data.types';

export type View = 'baltic' | 'sites' | 'numbers';
export type SiteLayer = 'cls' | 'rgb' | 'chg' | 'periods';
export type BalticLayer =
  | 'potential'
  | 's2Visible'
  | 'clarity'
  | 'compare'
  | 'holasZostera'
  | 'noltei'
  | 'holasCharophytes'
  | 'subbasins'
  | 'frames';

/** Single source of truth for what the map shows. */
@Injectable({ providedIn: 'root' })
export class AppState {
  readonly view = signal<View>('baltic');
  readonly site = signal<SiteId>('puck');
  readonly year = signal<number>(2025);
  readonly siteLayer = signal<SiteLayer>('cls');
  readonly balticLayers = signal<Record<BalticLayer, boolean>>({
    potential: true,
    s2Visible: false,
    clarity: false,
    compare: false,
    holasZostera: true,
    noltei: true,
    holasCharophytes: true,
    subbasins: true,
    frames: true
  });
  readonly playing = signal(false);
  /** Details panel under the dock (charts, budget, validation); collapsed by default on phones. */
  readonly details = signal(typeof window === 'undefined' || window.innerWidth > 640);
  /** Section of the "in numbers" view to scroll to when it opens (set by links from the map views). */
  readonly numbersAnchor = signal<string | null>(null);
  /** Position of the then-and-now divider, as a share of the map width. */
  readonly compareX = signal(0.5);

  toggleBaltic(layer: BalticLayer, on: boolean) {
    this.balticLayers.update(s => {
      const next = { ...s, [layer]: on };
      // the comparison draws HOLAS 3 itself on the right, over a clean map
      if (layer === 'compare' && on) Object.assign(next, { potential: false, s2Visible: false, clarity: false, holasZostera: false, holasCharophytes: false });
      if (layer !== 'compare' && on && ['potential', 's2Visible', 'clarity', 'holasZostera', 'holasCharophytes'].includes(layer)) next.compare = false;
      return next;
    });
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
