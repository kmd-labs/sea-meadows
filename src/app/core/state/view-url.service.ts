import { Injectable, NgZone, effect, inject, untracked } from '@angular/core';
import { AppState, View } from './app.state';
import { SITE_IDS } from '../data/data.service';
import { SiteId } from '../data/data.types';
import { ExplorerService } from '../explorer/explorer.service';
import { DATASET, DatasetId } from '../registry/datasets';

/**
 * Each view's path under <base href>, e.g. /sea-meadows/observatory/. The build copies index.html into each of these
 * folders (tools/spa-paths.mjs), so GitHub Pages serves them; the root opens the default view.
 */
export const VIEW_SLUGS: Record<View, string> = {
  history: 'compare',
  observatory: 'observatory',
  conditions: 'conditions',
  sites: 'sites',
  numbers: 'numbers',
  data: 'data',
  methods: 'methods'
};

/** The potential map was removed; its two conditions layers are in the yearly analyses, where its old links now go. */
const SLUG_VIEWS = { ...Object.fromEntries(Object.entries(VIEW_SLUGS).map(([v, s]) => [s, v as View])), potential: 'sites' } as Record<string, View>;

/** The base path, always ending in "/" (from <base href>). */
const basePath = () => new URL(document.baseURI).pathname.replace(/\/?$/, '/');

/**
 * Keeps the address bar in step with the app: the view (and the site of the yearly analyses, the two datasets of the
 * explorer and the square picked in the conditions view) is read from the URL at start, written back as the user moves
 * (a new history entry per view, the same entry for a change within it), and the back and forward buttons go between
 * views.
 */
@Injectable({ providedIn: 'root' })
export class ViewUrlService {
  private readonly state = inject(AppState);
  private readonly explorer = inject(ExplorerService);
  private readonly zone = inject(NgZone);
  private started = false;

  constructor() {
    this.read();
    window.addEventListener('popstate', () => this.zone.run(() => this.read()));
    effect(() => {
      const url = this.urlFor(this.state.view(), this.state.site(), this.explorer.left(), this.explorer.right(), this.state.square(), this.state.conditionsBy());
      untracked(() => this.write(url));
    });
  }

  /** The address of the current view, for sharing. */
  current(): string {
    return new URL(this.urlFor(this.state.view(), this.state.site(), this.explorer.left(), this.explorer.right(), this.state.square(), this.state.conditionsBy()), location.origin).href;
  }

  private urlFor(view: View, site: SiteId, left: DatasetId, right: DatasetId, square: string | null, by: 'squares' | 'subbasins'): string {
    let path = basePath() + VIEW_SLUGS[view] + '/';
    if (view === 'sites') path += site + '/';
    if (view === 'history') path += `?left=${left}&right=${right}`;
    // the conditions view: the squares (and the one picked), or the HELCOM sub-basins (and the one picked)
    if (view === 'conditions') {
      if (by === 'subbasins') path += '?by=subbasins' + (square ? `&area=${square}` : '');
      else if (square) path += `?square=${square}`;
    }
    return path;
  }

  private write(url: string) {
    const now = location.pathname + location.search;
    if (url === now) {
      this.started = true;
      return;
    }
    // the first write only names what was opened (the root stays as it was typed until the user moves)
    if (!this.started) {
      this.started = true;
      if (location.pathname === basePath() && !location.search) return;
      history.replaceState(null, '', url);
      return;
    }
    // another view or site: a new history entry; other datasets in the explorer: the same entry
    if (url.split('?')[0] === location.pathname) history.replaceState(null, '', url);
    else history.pushState(null, '', url);
  }

  private read() {
    const rest = location.pathname.startsWith(basePath()) ? location.pathname.slice(basePath().length) : '';
    const [slug, sub] = rest.split('/').filter(Boolean);
    const view = slug ? SLUG_VIEWS[slug] : undefined;
    if (view) this.state.view.set(view);
    if (view === 'sites' && sub && (SITE_IDS as string[]).includes(sub)) this.state.site.set(sub as SiteId);
    if (view === 'history') {
      const q = new URLSearchParams(location.search);
      const ok = (id: string | null): id is DatasetId => !!id && id in DATASET && DATASET[id as DatasetId].explorer;
      const l = q.get('left');
      const r = q.get('right');
      if (ok(l)) this.explorer.left.set(l);
      if (ok(r)) this.explorer.right.set(r);
    }
    if (view === 'conditions') {
      const q = new URLSearchParams(location.search);
      const by = q.get('by') === 'subbasins' ? 'subbasins' : 'squares';
      this.state.conditionsBy.set(by);
      const sq = by === 'subbasins' ? q.get('area') : q.get('square');
      this.state.square.set(sq && (by === 'subbasins' ? /^sb-\d+$/ : /^\d+E\d+N$/).test(sq) ? sq : null);
    }
  }
}
