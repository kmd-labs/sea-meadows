import { Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { ArrowRight, Fish, LucideAngularModule, Palette, Sprout, Waves, X } from 'lucide-angular';
import { BreakpointService, ThemeService } from '@kmd/design-system';
import { I18nService } from '../core/i18n/i18n.service';
import { Lang } from '../core/i18n/i18n.types';
import { LOOKS, Look, LookService } from '../core/look';
import { AppState } from '../core/state/app.state';
import { DataService, assetUrl } from '../core/data/data.service';
import { fmt } from '../shared/format';
import { ScrollFadeDirective } from '../shared/scroll-fade.directive';
import { EntryMap, EntryMapData, Insets } from './entry-map';

/** The entry map, fetched once per visit. */
let entryMap: Promise<EntryMapData> | null = null;
const loadEntryMap = () =>
  (entryMap ??= fetch(assetUrl('assets/data/entry_map.json'))
    .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
    .catch(e => {
      entryMap = null;
      throw e;
    }));

/** The entry fades onto the map (ms; the SCSS fades it in the same time). */
const FADE_MS = 280;

/**
 * The entry, at the start of every visit, as in kmd-labs/watershed. First the look: one map of the Baltic with its
 * seagrass meadows, split in two (Atlas on paper, Midnight in neon); each half is one button. Then, in the chosen look,
 * a short introduction to seagrass meadows, and the way into the map. The app loads behind it meanwhile.
 * The view switcher opens the introduction again.
 */
@Component({
  selector: 'app-entry',
  standalone: true,
  imports: [LucideAngularModule, ScrollFadeDirective],
  templateUrl: './entry.component.html',
  styleUrl: './entry.component.scss',
  host: { '(document:keydown.escape)': 'close()' }
})
export class EntryComponent {
  readonly i18n = inject(I18nService);
  readonly look = inject(LookService);
  readonly theme = inject(ThemeService);
  readonly bp = inject(BreakpointService);
  private readonly state = inject(AppState);
  private readonly data = inject(DataService);
  private readonly destroyRef = inject(DestroyRef);

  readonly icons = { arrow: ArrowRight, mode: Palette, close: X, why: [Sprout, Fish, Waves] };
  readonly looks = LOOKS;
  readonly step = computed(() => this.state.entry() ?? 'intro');

  private readonly dialog = viewChild.required<ElementRef<HTMLElement>>('dialog');
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly paper = viewChild.required<ElementRef<HTMLCanvasElement>>('paper');
  private readonly night = viewChild.required<ElementRef<HTMLCanvasElement>>('night');
  private readonly glow = viewChild.required<ElementRef<HTMLCanvasElement>>('glow');
  private readonly title = viewChild.required<ElementRef<HTMLElement>>('title');
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');

  /** The maps are drawn (they fade in). */
  readonly ready = signal(false);
  /** The half pointed at (or focused); the divider leans its way. */
  readonly lean = signal<Look | null>(null);
  /** The entry fades out. */
  readonly leaving = signal(false);
  private readonly mapData = signal<EntryMapData | null>(null);

  /** Closing needs a choice of look at the start of a visit; afterwards it is always possible. */
  readonly closable = computed(() => this.step() === 'intro' || this.state.entryDone());

  /** Where the divider stands: leaning on the looks, aside (the chosen look fills the screen) on the introduction. */
  readonly split = computed(() => {
    if (this.step() === 'intro') return this.look.look() === 'classic' ? 100 : 0;
    const lean = this.lean();
    return lean === 'classic' ? 58 : lean === 'midnight' ? 42 : 50;
  });

  /** The logotype: the black one on the looks (it stands on paper), the theme's one on the introduction. */
  readonly logo = computed(() => (this.step() === 'look' ? 'assets/design-system/logo/kmd-black-orange.svg' : this.theme.logoSrc()));

  readonly langs = computed(() => this.i18n.langs.map(l => ({ l, label: l.toUpperCase(), name: this.i18n.dicts[l].langName })));

  /** The HELCOM clarity scenario's gain (as in the Key numbers of the Baltic view), once the data is in. */
  readonly help = computed(() => {
    const t = this.i18n.t().primer;
    const b = this.data.baltic();
    const now = b ? b.subbasins.reduce((a, s) => a + s.zostera_km2 + s.rooted_km2, 0) : 0;
    const target = b?.clarity ? b.clarity.subbasins.reduce((a, r) => a + r.zostera_km2 + r.rooted_km2, 0) : null;
    const gain = target === null ? '…' : fmt(Math.round((target - now) / 100) * 100, 0, this.i18n.lang());
    return t.help.replace('{gain}', gain);
  });

  constructor() {
    loadEntryMap()
      .then(d => this.mapData.set(d))
      .catch(() => {
        // without the map the looks and the introduction still work, on plain grounds
      });

    afterNextRender(() => this.dialog().nativeElement.focus());

    // draw once the map is in, and again whenever the screen changes size
    let map: EntryMap | null = null;
    let frame = 0;
    const draw = () => {
      if (!map) return;
      const el = this.stage().nativeElement;
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      map.draw(this.paper().nativeElement, this.night().nativeElement, this.glow().nativeElement, w, h, this.insets(w, h, map.aspect));
      this.ready.set(true);
    };
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    });
    effect(() => {
      const d = this.mapData();
      if (!d) return;
      untracked(() => {
        map = new EntryMap(d);
        draw();
        resize.observe(this.stage().nativeElement);
      });
    });
    this.destroyRef.onDestroy(() => {
      resize.disconnect();
      cancelAnimationFrame(frame);
    });
  }

  /**
   * The map's room: under the bar, and over the words of the two halves; on a wide screen down between them (the words
   * sit in the bottom corners, about 380 px wide each), as tall as that gap lets the map (width / height = aspect) be.
   */
  private insets(w: number, h: number, aspect: number): Insets {
    if (w <= 640) return { top: 64, right: 12, bottom: Math.round(h * 0.34), left: 12 };
    const top = 72;
    let bottom = Math.round(Math.min(260, h * 0.3));
    if (w >= 1100) {
      const between = (w - 2 * 390) / aspect;
      bottom = Math.round(Math.max(64, Math.min(bottom, h - top - between)));
    }
    return { top, right: 40, bottom, left: 40 };
  }

  pick(look: Look) {
    this.look.set(look);
    this.lean.set(null);
    this.state.entry.set('intro');
    // from its beginning, also when it was read before
    this.body().nativeElement.scrollTop = 0;
    // the introduction fades in after the divider has swept aside
    setTimeout(() => this.title().nativeElement.focus({ preventScroll: true }), 650);
  }

  toLooks() {
    this.state.entry.set('look');
    setTimeout(() => this.dialog().nativeElement.focus(), 0);
  }

  /** Into the map: the entry fades onto it. */
  enter() {
    if (this.leaving()) return;
    this.leaving.set(true);
    setTimeout(() => {
      this.state.entryDone.set(true);
      this.state.entry.set(null);
      this.leaving.set(false);
    }, FADE_MS);
  }

  close() {
    if (this.state.entry() !== null && this.closable()) this.enter();
  }

  setLang(l: Lang) {
    this.i18n.setLang(l);
  }
}
