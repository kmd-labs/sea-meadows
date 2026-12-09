import { Component, DestroyRef, ElementRef, afterNextRender, afterRenderEffect, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  ChartColumnBig,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  CircleHelp,
  Droplet,
  ExternalLink,
  Fish,
  GalleryHorizontalEnd,
  Columns2,
  Database,
  FileText,
  Telescope,
  Grid3x3,
  Layers,
  LucideAngularModule,
  Map as MapIcon,
  MousePointerClick,
  Palette,
  Satellite,
  ScrollText,
  Shield,
  Sprout,
  Sun,
  Waves,
  X
} from 'lucide-angular';
import { BreakpointService, ThemeService } from '@kmd/design-system';
import { I18nService } from '../core/i18n/i18n.service';
import { Dict, Lang, PrimerSlide } from '../core/i18n/i18n.types';
import { FORMATS, IntroFormat, LOOKS, Look, LookService } from '../core/look';
import { AppState } from '../core/state/app.state';
import { assetUrl } from '../core/data/data.service';
import { ScrollFadeDirective } from '../shared/scroll-fade.directive';
import { EntryMap, EntryMapData, EuropeData, Insets, SAL_RAMP, SCENE_ALL, Scene, salGradient, salPos } from './entry-map';
import { IntroFigureComponent, PHOTOS } from './intro-figure.component';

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
/** After the divider sweeps aside, the next step fades in (ms; as in the SCSS). */
const SWEEP_MS = 650;

/** The user asked for less motion. */
const still = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Puck Bay, ringed on the card about the meadows' return. */
const PUCK: [number, number] = [18.55, 54.72];
/** Over the Bothnian Sea: the name of the fresh north. */
const NORTH: [number, number] = [20.0, 62.6];
/** Læsø, in the Kattegat, ringed on the curiosity about its seaweed roofs. */
const LAESO: [number, number] = [10.95, 57.27];
/** The Kaliningrad Oblast's coast. */
const KALININGRAD: [number, number] = [20.2, 54.75];
/** The northernmost meadow of HOLAS 3 (the Rauma archipelago). */
const NORTHMOST = 61.04;
/** The easternmost HOLAS 3 square with Zostera in the Gulf of Finland (centre 26.61° E, off the Estonian coast at
 * 59.55° N, where HOLAS 3 includes HELCOM's eelgrass model), drawn as a meridian across the gulf. */
const EASTMOST = 26.61;
/** The too fresh eastern Gulf of Finland: under 4.5 PSU at the surface east of about 27° E, under 2 towards the Neva. */
const GULF_EAST: [number, number] = [28.4, 60.02];

/** The places named on the card about restoration, numbered as its list: Geltinger Bucht (GEOMAR's first planting),
 * Greifswald Bay (IOW), Horsens Fjord (SDU), Hakefjorden near Gothenburg (ZORRO), Nåttarö, Lauttasaari (Helsinki),
 * Prangli and Puck Bay (two projects). Project 4 plants at many Danish sites, so it has no pin. */
const RESTORE_PINS: { at: [number, number]; n: string }[] = [
  { at: [9.93, 54.76], n: '1' },
  { at: [13.45, 54.22], n: '2' },
  { at: [10.05, 55.85], n: '3' },
  { at: [11.75, 57.87], n: '5' },
  { at: [18.1, 58.86], n: '6' },
  { at: [24.87, 60.15], n: '7' },
  { at: [24.99, 59.62], n: '8' },
  { at: [18.55, 54.72], n: '9·10' }
];

/** What the map shows beside each card: the layers that stand out (1), stay faintly in the back (0.25) or are left out. */
const SCENES: Record<PrimerSlide['id'], (t: Dict['primer']) => Scene> = {
  cover: () => SCENE_ALL,
  what: () => ({ now: 1, then: 0, chara: 0, cond: 0, fresh: 0 }),
  // Europe: the squares with records of seagrass beds along its coasts (EMODnet), in the map's place
  europe: t => ({ now: 0, then: 0, chara: 0, cond: 0, fresh: 0, europe: t.europe }),
  chara: () => ({ now: 0.25, then: 0, chara: 1, cond: 0, fresh: 0 }),
  needs: () => ({ now: 1, then: 0, chara: 0, cond: 1, fresh: 0 }),
  north: t => ({
    now: 0.25,
    then: 0,
    chara: 1,
    cond: 0,
    fresh: 0,
    sal: 1,
    labels: [
      { at: NORTH, text: t.mapLabels.north },
      { at: GULF_EAST, text: t.mapLabels.gulf }
    ],
    limits: [
      { lat: NORTHMOST, from: 16.6, to: 22.0, text: t.mapLabels.seen, kind: 'seen', above: true },
      { lon: EASTMOST, from: 59.38, to: 60.42, text: t.mapLabels.east, kind: 'seen', above: false }
    ]
  }),
  // the second half of the story: each card its own picture, in the map's squares and colours
  // why they matter: the share of the ocean floor against the share of the carbon buried (the card's figures)
  why: t => ({
    now: 0,
    then: 0,
    chara: 0,
    cond: 0,
    fresh: 0,
    viz: {
      items: [
        { label: t.viz.floor, cells: 1, half: 1, total: 1000, cols: 40, tone: 'now' },
        { label: t.viz.carbon, cells: 100, total: 1000, cols: 40, tone: 'now' }
      ],
      note: t.viz.shareNote
    }
  }),
  // the losses in Denmark: the past range against the possible range today, in HELCOM's 5 km squares (25 km² each)
  loss: t => ({
    now: 0,
    then: 0,
    chara: 0,
    cond: 0,
    fresh: 0,
    viz: {
      items: [
        { label: t.viz.past, cells: Math.round(7000 / 25), cols: 20, tone: 'then' },
        { label: t.viz.today, cells: Math.round(2200 / 25), cols: 20, tone: 'now' }
      ],
      note: t.viz.areaNote
    }
  }),
  // light: chlorophyll in good status only in the Kattegat and Kiel Bay (HELCOM, as the card says)
  pressures: () => ({ now: 0.25, then: 0, chara: 0, cond: 0, fresh: 0, status: { good: ['Kattegat', 'Kiel Bay'] } }),
  recovery: t => ({ now: 1, then: 0, chara: 0, cond: 0, fresh: 0, focus: [13.8, 53.85, 22.4, 56.4], ring: { at: PUCK, label: t.mapLabels.puck } }),
  // who restores meadows: the places the card names, numbered as its list (no. 4 plants all around Denmark: no pin)
  restore: () => ({ now: 0.25, then: 0, chara: 0, cond: 0, fresh: 0, focus: [8.4, 53.75, 26.6, 61.2], pins: RESTORE_PINS }),
  choice: () => SCENE_ALL,
  curio1: t => ({ now: 1, then: 0, chara: 0, cond: 0, fresh: 0, focus: [8.6, 55.3, 13.3, 58.2], ring: { at: LAESO, label: t.mapLabels.laeso } }),
  curio2: () => ({ now: 1, then: 0, chara: 0, cond: 0, fresh: 0 }),
  // the pipefish: a sketch of the fish (a male, with its brood pouch) in the map's place
  curio3: t => ({ now: 0, then: 0, chara: 0, cond: 0, fresh: 0, fish: t.fish }),
  curio4: t => ({ now: 1, then: 0, chara: 0, cond: 0, fresh: 0, focus: [18.4, 54.15, 22.6, 55.75], ring: { at: KALININGRAD, label: t.mapLabels.kaliningrad } }),
  map: () => SCENE_ALL
};

/** Behind the two choices: the whole map, with the coasts around it faintly, to say where we are. */
const SCENE_CHOICE: Scene = { ...SCENE_ALL, coast: 1 };

/** The legend's order. */
const KEYS = ['now', 'then', 'chara', 'cond', 'fresh', 'sal'] as const;

/**
 * The entry, at the start of every visit, as in kmd-labs/watershed. First the look: one map of the Baltic with its
 * seagrass meadows, split in two (Atlas on paper, Midnight in neon); each half is one button. Then the form of the
 * introduction: ten cards in a carousel, or one scrolling story (as in a story map). Then, in the chosen look and form,
 * a short story about seagrass meadows (what they are, charophytes, what they need, why none grow in the north, why
 * they matter, their loss, the pressures, their return, and what the map shows); each part has its own scene on the map
 * beside it. Cards turn with the buttons, the dots, the arrow keys or a swipe; the story's map changes as its parts
 * cross the middle of the screen. The app loads behind it meanwhile. The view switcher opens the introduction again.
 */
@Component({
  selector: 'app-entry',
  standalone: true,
  imports: [LucideAngularModule, NgTemplateOutlet, ScrollFadeDirective, IntroFigureComponent],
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
    down: ChevronDown,
    up: ChevronUp,
    mode: Palette,
    formats: { cards: GalleryHorizontalEnd, scroll: ScrollText } as Record<IntroFormat, unknown>,
    close: X,
    more: BookOpen,
    pointer: MousePointerClick,
    link: ExternalLink,
    points: {
      needs: [Sun, Droplet, Layers, Shield],
      why: [Sprout, Fish, Waves],
      map: [Layers, ArrowLeftRight, MousePointerClick, CircleHelp]
    } as Partial<Record<PrimerSlide['id'], unknown[]>>,
    views: { observatory: Telescope, history: Columns2, conditions: Grid3x3, sites: Satellite, numbers: ChartColumnBig, data: Database, methods: FileText }
  };
  readonly looks = LOOKS;
  readonly formats = FORMATS;
  /** The cards with a photo (at their top; the other cards with a chart have it under their text). */
  readonly photoIds = new Set(Object.keys(PHOTOS));
  /** The story's cover: a photo over the whole screen. */
  readonly cover = PHOTOS.cover!;
  readonly keys = KEYS;
  /** The salinity colours as gradients, for the legend's swatch and the scale beside the map (the one source: entry-map.ts). */
  readonly salPaper = salGradient(SAL_RAMP.paper);
  /** Ticks of the stretched scale (2 and 8 are left out on phones). */
  readonly salTicks = [0, 2, 4, 6, 8, 10, 20].map(v => ({ v, at: 100 * salPos(v), minor: v === 2 || v === 8 }));
  readonly salMarkAt = 100 * salPos(6);
  /** The scale and note beside the map, on the cards whose scene has the salinity ground (Atlas only: Midnight keeps
   * its earlier colours, with the fresh north tinted instead). */
  readonly salShown = computed(() => this.step() === 'intro' && !this.look.midnight() && (this.scene().sal ?? 0) >= 1);
  readonly viewKeys = ['observatory', 'conditions', 'history', 'sites', 'numbers', 'data', 'methods'] as const;

  /** Names of the views as the view switcher has them. */
  viewLabel(v: (typeof this.viewKeys)[number]) {
    const t = this.i18n.t();
    return v === 'observatory' ? t.obs.views.observatory : v === 'history' ? t.obs.views.explorer : v === 'data' ? t.obs.views.data : v === 'methods' ? t.methods.view : t.views[v];
  }
  readonly step = computed(() => this.state.entry() ?? 'intro');

  private readonly dialog = viewChild.required<ElementRef<HTMLElement>>('dialog');
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly paper = viewChild.required<ElementRef<HTMLCanvasElement>>('paper');
  private readonly night = viewChild.required<ElementRef<HTMLCanvasElement>>('night');
  private readonly glow = viewChild.required<ElementRef<HTMLCanvasElement>>('glow');
  private readonly story = viewChild<ElementRef<HTMLElement>>('story');

  /** The maps are drawn (they fade in). */
  readonly ready = signal(false);
  /** The map dips between two cards. */
  readonly dip = signal(false);
  /** The half pointed at (or focused); the divider leans its way. */
  readonly lean = signal<Look | null>(null);
  /** The entry fades out. */
  readonly leaving = signal(false);
  private readonly mapData = signal<EntryMapData | null>(null);

  /** The form of the introduction: the last choice, the story by default. */
  /** The introduction has one form, the scrolling story (the cards were removed: nobody used them). */
  readonly mode = computed<IntroFormat>(() => 'scroll');
  /** How far the story has been scrolled (0–1), for the thin bar at the top. */
  readonly storyProgress = signal(0);

  /** The card on screen (or the part of the story at the middle), and how far a finger drags the cards (px). */
  readonly index = signal(0);
  readonly drag = signal(0);
  /** What the live region says after a card turns (not on the first card, which the dialog's name already says). */
  readonly announce = signal('');

  readonly count = computed(() => this.i18n.t().primer.slides.length);

  /** The main story: the parts between the cover and the choice (read on, or the guide), numbered for the cover's list. */
  readonly parts = computed(() => {
    const slides = this.i18n.t().primer.slides;
    const end = slides.findIndex(s => s.id === 'choice');
    return slides.slice(1, end < 0 ? slides.length : end).map((s, k) => ({ id: s.id, kicker: s.kicker, no: k + 1 }));
  });

  /** How long the story is, for the cover: its parts, and the reading time of their words at 200 words a minute. */
  readonly meta = computed(() => {
    const p = this.i18n.t().primer;
    const ids = new Set<string>(this.parts().map(x => x.id));
    const words = p.slides
      .filter(s => ids.has(s.id) || s.id === 'cover')
      .flatMap(s => [s.title, ...s.text, ...(s.points ?? []).flatMap(pt => [pt.title, pt.text])])
      .join(' ')
      .split(/\s+/)
      .filter(Boolean).length;
    // the cover counts as a part too, as the README and the cards' counter have it
    return p.meta.replace('{n}', String(this.parts().length + 1)).replace('{min}', String(Math.max(1, Math.round(words / 200))));
  });

  /** The number of a part of the main story (1 for the first after the cover), or 0. */
  partNo(id: PrimerSlide['id']) {
    return this.parts().find(x => x.id === id)?.no ?? 0;
  }

  /** From the cover to the full list of sources on the last card, opened. */
  toSources() {
    this.jump('map');
    requestAnimationFrame(() =>
      this.dialog()
        .nativeElement.querySelectorAll<HTMLDetailsElement>('.slide--map details.refs')
        .forEach(d => (d.open = true))
    );
  }
  readonly last = computed(() => this.index() === this.count() - 1);
  readonly progress = computed(() =>
    this.i18n
      .t()
      .primer.progress.replace('{i}', String(this.index() + 1))
      .replace('{n}', String(this.count()))
  );

  /** The map beside the card: everything on the two choices, the card's own scene on the introduction. */
  readonly scene = computed<Scene>(() => {
    if (this.step() !== 'intro') return SCENE_CHOICE;
    const p = this.i18n.t().primer;
    const s = p.slides[this.index()];
    return s ? SCENES[s.id](p) : SCENE_ALL;
  });

  /** The layers that stand out in a scene, as a small legend. */
  private keysOf(scene: Scene) {
    const names = this.i18n.t().primer.legend;
    // in Midnight the salinity ground is drawn as the tinted fresh north (entry-map.ts), and the legend says so
    const s = this.look.midnight() ? { ...scene, fresh: Math.max(scene.fresh, scene.sal ?? 0), sal: 0 } : scene;
    // a figure or a sketch in the map's place carries its own labels
    if (scene.viz || scene.fish) return [];
    const keys: { key: string; label: string }[] = KEYS.filter(k => (s[k] ?? 0) >= 1).map(k => ({ key: k, label: names[k] }));
    if (scene.status) keys.push({ key: 'good', label: names.good }, { key: 'notGood', label: names.notGood });
    if (scene.pins) keys.push({ key: 'pin', label: names.pin });
    return keys;
  }

  /** The legend under the cards: the scene on screen. */
  readonly legend = computed(() => this.keysOf(this.scene()));

  /** The cards that need no legend: the choice and the guide (their space goes to the buttons and the steps). */
  readonly plain = computed(() => {
    const id = this.i18n.t().primer.slides[this.index()]?.id;
    return id === 'choice' || id === 'map';
  });

  /** The story's legends, one per part. */
  readonly legends = computed(() => {
    const p = this.i18n.t().primer;
    return p.slides.map(s => this.keysOf(SCENES[s.id](p)));
  });

  /** Closing needs a choice of look at the start of a visit; afterwards it is always possible. */
  readonly closable = computed(() => this.step() !== 'look' || this.state.entryDone());

  /** Where the divider stands: leaning on the looks, aside (the chosen look fills the screen) afterwards. */
  readonly split = computed(() => {
    if (this.step() !== 'look') return this.look.look() === 'classic' ? 100 : 0;
    const lean = this.lean();
    return lean === 'classic' ? 58 : lean === 'midnight' ? 42 : 50;
  });

  /** The logotype: the black one on the looks (it stands on paper), the theme's one afterwards. */
  readonly logo = computed(() => (this.step() === 'look' ? 'assets/design-system/logo/kmd-black-orange.svg' : this.theme.logoSrc()));

  readonly langs = computed(() => this.i18n.langs.map(l => ({ l, label: l.toUpperCase(), name: this.i18n.dicts[l].langName })));

  /** A small outline of the Baltic with a few meadows, for the previews of the two forms (a 100 × 100 viewBox). */
  readonly mini = computed(() => {
    const d = this.mapData();
    if (!d?.sea.length) return null;
    const ring = d.sea.reduce((a, r) => (r.length > a.length ? r : a));
    const mx = (lng: number) => (lng + 180) / 360;
    const my = (lat: number) => (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;
    const xs = ring.map(p => mx(p[0]));
    const ys = ring.map(p => my(p[1]));
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const k = 92 / Math.max(x1 - x0, y1 - y0);
    const ox = (100 - (x1 - x0) * k) / 2;
    const oy = (100 - (y1 - y0) * k) / 2;
    const px = (lng: number) => +(ox + (mx(lng) - x0) * k).toFixed(1);
    const py = (lat: number) => +(oy + (my(lat) - y0) * k).toFixed(1);
    const step = Math.max(1, Math.round(ring.length / 220));
    const path = ring.filter((_, i) => i % step === 0).map((p, i) => `${i ? 'L' : 'M'}${px(p[0])},${py(p[1])}`).join('') + 'Z';
    const dots = d.now.filter((_, i) => i % 12 === 0).map(p => ({ x: px(p[0]), y: py(p[1]) }));
    return { path, dots };
  });

  private swipe: { id: number; x: number; y: number; on: boolean } | null = null;

  constructor() {
    loadEntryMap()
      .then(d => this.mapData.set(d))
      .catch(() => {
        // without the map the looks and the story still work, on plain grounds
      });

    afterNextRender(() => this.dialog().nativeElement.focus());

    // opened from the view switcher on a given part (the guide to the map)
    effect(() => {
      const target = this.state.primerTarget();
      if (target === null || this.step() !== 'intro') return;
      untracked(() => {
        this.state.primerTarget.set(null);
        setTimeout(() => this.jump(target, false), 0);
      });
    });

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
    effect(() => {
      const d = this.mapData();
      this.scene();
      if (!d) return;
      untracked(() => {
        if (!map) {
          map = new EntryMap(d, this.theme.getFontFamily());
          draw();
          // the sub-basins, for the card that colours them by status (the map works without them)
          fetch(assetUrl('assets/data/baltic/subbasins.geojson'))
            .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
            .then(fc => {
              map?.setSubbasins(fc);
              if (untracked(this.scene).status) draw();
            })
            .catch(() => undefined);
          // seagrass along Europe's coasts, for the card about Europe (the map works without it)
          fetch(assetUrl('assets/data/europe_seagrass.json'))
            .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
            .then((e: EuropeData) => {
              map?.setEurope(e);
              if (untracked(this.scene).europe) draw();
            })
            .catch(() => undefined);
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
    // the story: the part crossing a line across the screen picks the scene (the middle beside the map; lower down where
    // the map stands above the text, on upright tablets and phones). Set up after rendering: opened from the view switcher,
    // the entry starts on the story, and an observer made before the story was in the document never saw it scroll.
    afterRenderEffect(onCleanup => {
      const step = this.step();
      const el = this.story()?.nativeElement;
      const below = this.bp.tablet() && !this.bp.mobileLandscape();
      // observed once the story is on screen (it is in the page, hidden, from the choice of look on)
      if (!el || step !== 'intro' || !el.isConnected) return;
      const sheet = below && window.innerHeight > window.innerWidth;
      const io = new IntersectionObserver(
        entries => {
          for (const e of entries) if (e.isIntersecting) this.index.set(Number((e.target as HTMLElement).dataset['i']));
        },
        { root: el, rootMargin: sheet ? '-72% 0px -27% 0px' : '-50% 0px -49% 0px' }
      );
      el.querySelectorAll('.story__card').forEach(c => io.observe(c));
      onCleanup(() => io.disconnect());
    });

    this.destroyRef.onDestroy(() => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(this.stepFrame);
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
    // straight into the story (its one form), from its first part, once the divider has swept aside
    this.state.entry.set('intro');
    this.goTo(0, false);
    this.storyProgress.set(0);
    setTimeout(() => {
      const el = this.story()?.nativeElement;
      if (el) el.scrollTop = 0;
      this.focus('.story .slide__title');
    }, SWEEP_MS);
  }

  toLooks() {
    this.state.entry.set('look');
    setTimeout(() => this.dialog().nativeElement.focus(), 0);
  }

  private focus(selector: string) {
    (this.dialog().nativeElement.querySelector(selector) as HTMLElement | null)?.focus({ preventScroll: true });
  }

  onStoryScroll() {
    const el = this.story()?.nativeElement;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    this.storyProgress.set(max > 0 ? Math.min(1, el.scrollTop / max) : 0);
  }

  /** The icon of a card's k-th point. */
  pointIcon(id: PrimerSlide['id'], k: number) {
    return this.icons.points[id]?.[k] ?? null;
  }

  /** To a part of the story by its id: the card turns, or the story scrolls there. */
  jump(id: PrimerSlide['id'], smooth = true) {
    const i = this.i18n.t().primer.slides.findIndex(s => s.id === id);
    if (i < 0) return;
    if (this.mode() === 'cards') return this.goTo(i);
    const el = this.story()?.nativeElement;
    const part = el?.querySelector<HTMLElement>(`.story__card[data-i="${i}"]`)?.closest<HTMLElement>('.story__step');
    if (el && part) el.scrollTo({ top: part.offsetTop, behavior: smooth && !still() ? 'smooth' : 'auto' });
  }

  /** Where the arrows are taking the story, while they scroll it there. */
  private readonly stepTo = signal<number | null>(null);
  private stepTop = 0;
  private stepFrame = 0;
  /** The part the arrows count from: the one they are going to, or the one on screen. */
  readonly partAt = computed(() => this.stepTo() ?? this.index());

  /** The reader scrolls the story (wheel, touch, keys, the scroll bar): the arrows let go of it. */
  stopStoryStep() {
    cancelAnimationFrame(this.stepFrame);
    this.stepTo.set(null);
  }

  /** The story's arrows: to the part before or after the one on screen (the cover is part 0). The arrows bring a part
   * to the top, so the part on screen is the last one whose top is at or above the top of the story; "back" from inside
   * a part goes first to its top. While the arrows are still scrolling, the part they are going to counts, so quick clicks
   * go on one part each. The arrows scroll the story themselves, frame by frame: a browser's smooth scroll that a busy
   * page has not yet started can land after a later one. */
  storyStep(d: number) {
    const el = this.story()?.nativeElement;
    if (!el) return;
    const n = this.count();
    const topOf = (i: number) =>
      i === 0 ? 0 : (el.querySelector<HTMLElement>(`.story__card[data-i="${i}"]`)?.closest<HTMLElement>('.story__step')?.offsetTop ?? 0);
    const max = el.scrollHeight - el.clientHeight;
    const going = this.stepTo();
    let i: number;
    if (going !== null) i = going + d;
    else {
      let here = 0;
      for (let k = 1; k < n; k++) if (Math.min(max, topOf(k)) <= el.scrollTop + 4) here = k;
      i = d < 0 && el.scrollTop - Math.min(max, topOf(here)) > 4 ? here : here + d;
    }
    i = Math.max(0, Math.min(n - 1, i));
    this.stepTop = Math.min(max, topOf(i));
    cancelAnimationFrame(this.stepFrame);
    if (still()) {
      el.scrollTop = this.stepTop;
      return;
    }
    this.stepTo.set(i);
    const from = el.scrollTop;
    const ms = Math.min(800, 300 + Math.abs(this.stepTop - from) * 0.2);
    let t0 = 0;
    const frame = (now: number) => {
      t0 ||= now;
      const p = Math.min(1, (now - t0) / ms);
      const e = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
      el.scrollTop = from + (this.stepTop - from) * e;
      if (p < 1) this.stepFrame = requestAnimationFrame(frame);
      else this.stepTo.set(null);
    };
    this.stepFrame = requestAnimationFrame(frame);
  }

  /** The button on the story's cover: down to its first part. */
  storyDown() {
    const el = this.story()?.nativeElement;
    const next = el?.querySelector<HTMLElement>('.story__step');
    if (el && next) el.scrollTo({ top: next.offsetTop, behavior: still() ? 'auto' : 'smooth' });
  }

  /** The dialog's name: the looks, the forms, or the story's title. */
  readonly dialogName = computed(() => {
    const t = this.i18n.t();
    const s = this.step();
    return s === 'look' ? t.entry.lookNames.classic + ' / ' + t.entry.lookNames.midnight : s === 'format' ? t.entry.formatTitle : t.primer.slides[0].title;
  });

  /** To card i (within the story); the live region names it. */
  goTo(i: number, say = true) {
    const n = this.count();
    const next = Math.max(0, Math.min(n - 1, i));
    if (next === this.index() && say) return;
    this.index.set(next);
    // the card starts at its top
    const el = this.dialog().nativeElement.querySelectorAll<HTMLElement>('.primer .slide')[next];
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
    // the story scrolls as a page does; only the cards turn with the arrow keys
    if (this.step() !== 'intro' || this.mode() !== 'cards' || e.altKey || e.ctrlKey || e.metaKey) return;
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
