import { Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, signal, untracked, viewChild, viewChildren } from '@angular/core';
import {
  ArrowRight,
  ChartColumnBig,
  ChevronLeft,
  Droplet,
  ExternalLink,
  Fish,
  History,
  Layers,
  LucideAngularModule,
  Map as MapIcon,
  Palette,
  Satellite,
  Shield,
  Sprout,
  Sun,
  Waves,
  X
} from 'lucide-angular';
import { BreakpointService, ThemeService } from '@kmd/design-system';
import { I18nService } from '../core/i18n/i18n.service';
import { Dict, Lang, PrimerSlide } from '../core/i18n/i18n.types';
import { LOOKS, Look, LookService } from '../core/look';
import { AppState } from '../core/state/app.state';
import { assetUrl } from '../core/data/data.service';
import { ScrollFadeDirective } from '../shared/scroll-fade.directive';
import { EntryMap, EntryMapData, Insets, SCENE_ALL, Scene } from './entry-map';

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
/** Between two cards the map dips this long, is redrawn with the next card's scene, and comes back (ms; as in the SCSS). */
const DIP_MS = 160;
/** A swipe this long (px) turns the card. */
const SWIPE_PX = 48;

/** Puck Bay, ringed on the card about the meadows' return. */
const PUCK: [number, number] = [18.55, 54.72];
/** Over the Bothnian Sea: the name of the fresh north. */
const NORTH: [number, number] = [20.0, 62.6];

/** What the map shows beside each card: the layers that stand out (1), stay faintly in the back (0.25) or are left out. */
const SCENES: Record<PrimerSlide['id'], (t: Dict['primer']) => Scene> = {
  cover: () => SCENE_ALL,
  what: () => ({ now: 1, then: 0, chara: 0, cond: 0, fresh: 0 }),
  chara: () => ({ now: 0.25, then: 0, chara: 1, cond: 0, fresh: 0 }),
  needs: () => ({ now: 1, then: 0, chara: 0, cond: 1, fresh: 0 }),
  north: t => ({ now: 0.25, then: 0, chara: 1, cond: 0, fresh: 1, label: { at: NORTH, text: t.mapLabels.north } }),
  why: () => ({ now: 1, then: 0, chara: 0, cond: 0, fresh: 0 }),
  loss: () => SCENE_ALL,
  pressures: () => ({ now: 1, then: 0.25, chara: 0, cond: 0, fresh: 0 }),
  recovery: t => ({ now: 1, then: 0, chara: 0, cond: 0, fresh: 0, ring: { at: PUCK, label: t.mapLabels.puck } }),
  map: () => SCENE_ALL
};

/** The legend's order. */
const KEYS = ['now', 'then', 'chara', 'cond', 'fresh'] as const;

/**
 * The entry, at the start of every visit, as in kmd-labs/watershed. First the look: one map of the Baltic with its
 * seagrass meadows, split in two (Atlas on paper, Midnight in neon); each half is one button. Then, in the chosen look,
 * a short story about seagrass meadows in ten cards (what they are, charophytes, what they need, why none grow in the
 * north, why they matter, their loss, the pressures, their return, and what the map shows), each with its own scene on
 * the map beside it. Cards turn with the buttons, the dots, the arrow keys or a swipe. The app loads behind it meanwhile.
 * The view switcher opens the story again.
 */
@Component({
  selector: 'app-entry',
  standalone: true,
  imports: [LucideAngularModule, ScrollFadeDirective],
  templateUrl: './entry.component.html',
  styleUrl: './entry.component.scss',
  host: { '(document:keydown)': 'key($event)' }
})
export class EntryComponent {
  readonly i18n = inject(I18nService);
  readonly look = inject(LookService);
  readonly theme = inject(ThemeService);
  readonly bp = inject(BreakpointService);
  private readonly state = inject(AppState);
  private readonly destroyRef = inject(DestroyRef);

  readonly icons = {
    arrow: ArrowRight,
    prev: ChevronLeft,
    mode: Palette,
    close: X,
    link: ExternalLink,
    points: {
      needs: [Sun, Droplet, Layers, Shield],
      why: [Sprout, Fish, Waves]
    } as Partial<Record<PrimerSlide['id'], unknown[]>>,
    views: { history: History, baltic: MapIcon, sites: Satellite, numbers: ChartColumnBig }
  };
  readonly looks = LOOKS;
  readonly keys = KEYS;
  readonly viewKeys = ['history', 'baltic', 'sites', 'numbers'] as const;
  readonly step = computed(() => this.state.entry() ?? 'intro');

  private readonly dialog = viewChild.required<ElementRef<HTMLElement>>('dialog');
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly paper = viewChild.required<ElementRef<HTMLCanvasElement>>('paper');
  private readonly night = viewChild.required<ElementRef<HTMLCanvasElement>>('night');
  private readonly glow = viewChild.required<ElementRef<HTMLCanvasElement>>('glow');
  private readonly titles = viewChildren<ElementRef<HTMLElement>>('slideTitle');
  private readonly slides = viewChildren<ElementRef<HTMLElement>>('slide');

  /** The maps are drawn (they fade in). */
  readonly ready = signal(false);
  /** The map dips between two cards. */
  readonly dip = signal(false);
  /** The half pointed at (or focused); the divider leans its way. */
  readonly lean = signal<Look | null>(null);
  /** The entry fades out. */
  readonly leaving = signal(false);
  private readonly mapData = signal<EntryMapData | null>(null);

  /** The card on screen, and how far a finger drags the cards (px). */
  readonly index = signal(0);
  readonly drag = signal(0);
  /** What the live region says after a card turns (not on the first card, which the dialog's name already says). */
  readonly announce = signal('');

  readonly count = computed(() => this.i18n.t().primer.slides.length);
  readonly last = computed(() => this.index() === this.count() - 1);
  readonly progress = computed(() =>
    this.i18n
      .t()
      .primer.progress.replace('{i}', String(this.index() + 1))
      .replace('{n}', String(this.count()))
  );

  /** The map beside the card: everything on the looks, the card's own scene on the story. */
  readonly scene = computed<Scene>(() => {
    if (this.step() === 'look') return SCENE_ALL;
    const p = this.i18n.t().primer;
    const s = p.slides[this.index()];
    return s ? SCENES[s.id](p) : SCENE_ALL;
  });

  /** The layers that stand out in the scene, as a small legend under the card. */
  readonly legend = computed(() => {
    const s = this.scene();
    const names = this.i18n.t().primer.legend;
    return KEYS.filter(k => s[k] >= 1).map(k => ({ key: k, label: names[k] }));
  });

  /** Closing needs a choice of look at the start of a visit; afterwards it is always possible. */
  readonly closable = computed(() => this.step() === 'intro' || this.state.entryDone());

  /** Where the divider stands: leaning on the looks, aside (the chosen look fills the screen) on the story. */
  readonly split = computed(() => {
    if (this.step() === 'intro') return this.look.look() === 'classic' ? 100 : 0;
    const lean = this.lean();
    return lean === 'classic' ? 58 : lean === 'midnight' ? 42 : 50;
  });

  /** The logotype: the black one on the looks (it stands on paper), the theme's one on the story. */
  readonly logo = computed(() => (this.step() === 'look' ? 'assets/design-system/logo/kmd-black-orange.svg' : this.theme.logoSrc()));

  readonly langs = computed(() => this.i18n.langs.map(l => ({ l, label: l.toUpperCase(), name: this.i18n.dicts[l].langName })));

  private swipe: { id: number; x: number; y: number; on: boolean } | null = null;

  constructor() {
    loadEntryMap()
      .then(d => this.mapData.set(d))
      .catch(() => {
        // without the map the looks and the story still work, on plain grounds
      });

    afterNextRender(() => this.dialog().nativeElement.focus());

    // draw once the map is in, again whenever the screen changes size, and with each card's scene
    let map: EntryMap | null = null;
    let frame = 0;
    let dipTimer = 0;
    const draw = () => {
      if (!map) return;
      const el = this.stage().nativeElement;
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      const g = [this.paper().nativeElement, this.night().nativeElement, this.glow().nativeElement] as const;
      map.draw(...g, w, h, this.insets(w, h, map.aspect), untracked(this.scene));
      this.ready.set(true);
    };
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    });
    const still = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    effect(() => {
      const d = this.mapData();
      this.scene();
      if (!d) return;
      untracked(() => {
        if (!map) {
          map = new EntryMap(d, this.theme.getFontFamily());
          draw();
          resize.observe(this.stage().nativeElement);
          return;
        }
        if (still()) return draw();
        // a new card: the map dips, is redrawn with its scene, and comes back
        this.dip.set(true);
        clearTimeout(dipTimer);
        dipTimer = window.setTimeout(() => {
          draw();
          this.dip.set(false);
        }, DIP_MS);
      });
    });
    this.destroyRef.onDestroy(() => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(dipTimer);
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
    // from the first card, also when the story was read before
    this.goTo(0, false);
    // the story fades in after the divider has swept aside
    setTimeout(() => this.titles()[0]?.nativeElement.focus({ preventScroll: true }), 650);
  }

  toLooks() {
    this.state.entry.set('look');
    setTimeout(() => this.dialog().nativeElement.focus(), 0);
  }

  /** To card i (within the story); the live region names it. */
  goTo(i: number, say = true) {
    const n = this.count();
    const next = Math.max(0, Math.min(n - 1, i));
    if (next === this.index() && say) return;
    this.index.set(next);
    // the card starts at its top
    const el = this.slides()[next]?.nativeElement;
    if (el) el.scrollTop = 0;
    if (say) this.announce.set(`${this.progress()}: ${this.i18n.t().primer.slides[next].title}`);
  }

  go(d: number) {
    this.goTo(this.index() + d);
  }

  /** The main button: on to the next card, and from the last one into the map. */
  forward() {
    if (this.last()) this.enter();
    else this.go(1);
  }

  goToLabel(i: number) {
    const p = this.i18n.t().primer;
    return p.goTo.replace('{i}', String(i + 1)).replace('{title}', p.slides[i].title);
  }

  /** Esc closes (when it may); the arrow keys turn the cards. */
  key(e: KeyboardEvent) {
    if (this.state.entry() === null) return;
    if (e.key === 'Escape') return this.close();
    if (this.step() !== 'intro' || e.altKey || e.ctrlKey || e.metaKey) return;
    const el = e.target instanceof Element ? e.target : null;
    if (el?.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      this.go(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this.go(-1);
    }
  }

  // ── swipes (touch and pen; the mouse has the buttons and the keys) ──────────

  down(e: PointerEvent) {
    if (e.pointerType === 'mouse' || !e.isPrimary) return;
    this.swipe = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false };
  }

  move(e: PointerEvent) {
    const s = this.swipe;
    if (!s || e.pointerId !== s.id) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (!s.on) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      // up or down: the card scrolls, it does not turn
      if (Math.abs(dy) >= Math.abs(dx)) {
        this.swipe = null;
        return;
      }
      s.on = true;
    }
    // past the first or the last card the cards resist
    const edge = (dx > 0 && this.index() === 0) || (dx < 0 && this.last());
    this.drag.set(edge ? dx / 4 : dx);
  }

  up() {
    const s = this.swipe;
    this.swipe = null;
    if (!s?.on) return;
    const dx = this.drag();
    this.drag.set(0);
    if (dx <= -SWIPE_PX) this.go(1);
    else if (dx >= SWIPE_PX) this.go(-1);
  }

  cancel() {
    this.swipe = null;
    this.drag.set(0);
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
