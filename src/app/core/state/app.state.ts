import { Injectable, signal } from '@angular/core';
import { SiteId } from '../data/data.types';

export type View = 'history' | 'baltic' | 'sites' | 'numbers';
export type SiteLayer = 'cls' | 'rgb' | 'chg' | 'periods';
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
  /** Seagrass then and now is the main view. */
  readonly view = signal<View>('history');
  readonly site = signal<SiteId>('puck');
  readonly year = signal<number>(2025);
  readonly siteLayer = signal<SiteLayer>('cls');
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
