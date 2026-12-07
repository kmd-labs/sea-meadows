import { AfterViewInit, Component, DestroyRef, ElementRef, NgZone, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { LucideAngularModule, LucideIconData, Settings, MapIcon, Satellite, Play, Pause, ChartLine, Table2, BookOpen, Library, Layers, ChartColumnBig, MapPin, ChevronLeft, ChevronRight, Gauge, Sprout, CircleHelp, Telescope, Columns2, Database, Share2, Grid3x3 } from 'lucide-angular';
import {
  BrandComponent,
  ButtonComponent,
  DropdownComponent,
  DropdownOption,
  PopupComponent,
  PopupService,
  SettingsPopupComponent,
  SplashComponent,
  SplashService,
  AboutService,
  SwitcherComponent,
  SwitcherOption,
  TimelineSliderComponent,
  TimelineMarker,
  ThemeService,
  TooltipComponent,
  TooltipDirective,
  TooltipService,
  BreakpointService,
  SeoService
} from '@kmd/design-system';
import { breakpointPx } from '@kmd/design-system/utils/breakpoints';
import { I18nService } from './core/i18n/i18n.service';
import { Lang } from './core/i18n/i18n.types';
import { DataService, SITE_IDS, YEARS } from './core/data/data.service';
import { SiteId } from './core/data/data.types';
import { AppState, BalticLayer, SiteLayer, View } from './core/state/app.state';
import { MAP_COLORS, MapService } from './core/map/map.service';
import { fmt } from './shared/format';
import { SiteChartComponent } from './features/popups/site-chart.component';
import { SiteTableComponent } from './features/popups/site-table.component';
import { SubbasinsComponent } from './features/popups/subbasins.component';
import { InfoComponent, InfoKind } from './features/popups/info.component';
import { NumbersComponent } from './features/numbers/numbers.component';
import { KeyNumbersComponent, KeyNumbersKind } from './features/popups/key-numbers.component';
import { InfoTipComponent } from './shared/info-tip.component';
import { ScrollFadeDirective } from './shared/scroll-fade.directive';
import { EntryComponent } from './entry/entry.component';
import { YearLineComponent } from './features/charts/year-line.component';
import { YearsBarsComponent } from './features/charts/years-bars.component';
import { ConditionsDockComponent } from './features/conditions/conditions-dock.component';
import { LookService } from './core/look';
import { DATASET } from './core/registry/datasets';
import { DATASET_COLORS, ExplorerService } from './core/explorer/explorer.service';
import { ExplorerDockComponent } from './features/explorer/explorer-dock.component';
import { ObsPopups } from './features/explorer/obs-popups.service';
import { ObservatoryComponent } from './features/observatory/observatory.component';
import { OpenDataComponent } from './features/open-data/open-data.component';
import { ViewUrlService } from './core/state/view-url.service';

const PLAY_MS = 1600;

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    LucideAngularModule,
    BrandComponent,
    ButtonComponent,
    DropdownComponent,
    PopupComponent,
    SplashComponent,
    SwitcherComponent,
    TimelineSliderComponent,
    TooltipComponent,
    TooltipDirective,
    InfoTipComponent,
    ScrollFadeDirective,
    EntryComponent,
    YearLineComponent,
    YearsBarsComponent,
    ConditionsDockComponent,
    NumbersComponent,
    ExplorerDockComponent,
    ObservatoryComponent,
    OpenDataComponent
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements AfterViewInit {
  readonly i18n = inject(I18nService);
  readonly bp = inject(BreakpointService);
  readonly popup = inject(PopupService);
  readonly about = inject(AboutService);
  readonly splash = inject(SplashService);
  readonly seo = inject(SeoService);
  readonly theme = inject(ThemeService);
  /** Applies the saved look at start (index.html did it before the first paint). */
  private readonly look = inject(LookService);
  readonly data = inject(DataService);
  readonly state = inject(AppState);
  readonly map = inject(MapService);
  readonly explorer = inject(ExplorerService);
  private readonly obsPopups = inject(ObsPopups);
  /** Keeps the address bar in step with the view (each view has its own URL). */
  private readonly viewUrl = inject(ViewUrlService);
  private readonly tooltip = inject(TooltipService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly dock = viewChild<ElementRef<HTMLElement>>('dock');
  private readonly zone = inject(NgZone);
  /** At or below the desktop breakpoint (BreakpointService has mobile and tablet only). */
  private readonly upToDesktop = (() => {
    const state = signal(false);
    const mql = window.matchMedia(`(max-width: ${breakpointPx('desktop')}px)`);
    state.set(mql.matches);
    mql.addEventListener('change', e => this.zone.run(() => state.set(e.matches)));
    return state;
  })();

  readonly icons = {
    settings: Settings,
    play: Play,
    pause: Pause,
    chart: ChartLine,
    table: Table2,
    method: BookOpen,
    sources: Library,
    subbasins: Layers,
    numbers: ChartColumnBig,
    pin: MapPin,
    left: ChevronLeft,
    right: ChevronRight
  };
  readonly Math = Math;
  readonly c = MAP_COLORS;
  readonly fmt = fmt;
  readonly YEARS = YEARS;
  private playTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.seo.update({
      title: 'KMD · Sea Meadows',
      // absolute, as in index.html (tools/og/build-og.mjs makes it; ?v= makes the networks fetch it again)
      image: 'https://kmd-labs.github.io/sea-meadows/assets/og-image.png?v=2',
      imageAlt: 'Sea Meadows: the seagrass meadows of the Baltic Sea on one map, half in ink on paper, half glowing at night',
      description:
        'Where could underwater meadows grow in the Baltic Sea, and what can they lock away? A habitat potential map in HELCOM HUB definitions, yearly Sentinel-2 analyses of ten meadow sites from the Kattegat to the Gulf of Finland, their validation, carbon and nutrient burial estimates, a HELCOM water clarity scenario and seagrass meadows then and now.'
    });

    // playback stops when the user leaves the yearly view
    effect(() => {
      if (this.state.view() !== 'sites' && untracked(this.state.playing)) this.stopPlay();
    });
    // the dock's height as --dock-h, so map controls on narrower screens can sit above it
    const root = document.documentElement.style;
    const dockObserver = new ResizeObserver(([e]) => {
      root.setProperty('--dock-h', `${Math.round(e.target.getBoundingClientRect().height)}px`);
      // the site names on the map keep clear of the dock
      this.map.refreshLabels();
    });
    effect(onCleanup => {
      const el = this.dock()?.nativeElement;
      if (!el) {
        root.setProperty('--dock-h', '0px');
        return;
      }
      dockObserver.observe(el);
      onCleanup(() => dockObserver.unobserve(el));
    });
    // a click on the map in the explorer or the Observatory: what was hit, and what every dataset says about the place
    this.map.onInspect = (lng, lat, x, y) => this.obsPopups.profile(lng, lat, this.explorer.hits(x, y).hits);
    this.obsPopups.openSubbasin = sid => this.openSubbasins(sid);
    this.destroyRef.onDestroy(() => {
      this.stopPlay();
      dockObserver.disconnect();
      this.map.destroy();
    });
  }

  async ngAfterViewInit() {
    this.splash.setProgress(20, this.i18n.t().loading);
    await this.data.load();
    if (!this.data.ready()) {
      this.splash.setError(this.i18n.t().loadError);
      return;
    }
    this.splash.setProgress(70);
    this.map.init(this.stage().nativeElement, sid => this.openSubbasins(sid), () => {
      this.splash.setProgress(100);
      this.splash.finish();
    });
  }

  // ── Header ────────────────────────────────────────────────────────────────

  /** The views, and last the story of seagrass meadows and the guide to the map (they open over the current view). */
  readonly viewOptions = computed<DropdownOption<View | 'intro' | 'guide'>[]>(() => {
    const t = this.i18n.t();
    return [
      { value: 'observatory', label: t.obs.views.observatory, icon: Telescope },
      { value: 'conditions', label: t.views.conditions, icon: Grid3x3 },
      { value: 'history', label: t.obs.views.explorer, icon: Columns2 },
      { value: 'baltic', label: t.views.baltic, icon: MapIcon },
      { value: 'sites', label: t.views.sites, icon: Satellite },
      { value: 'numbers', label: t.views.numbers, icon: ChartColumnBig },
      { value: 'data', label: t.obs.views.data, icon: Database },
      { value: 'intro', label: t.primer.view, icon: Sprout },
      { value: 'guide', label: t.primer.guideView, icon: CircleHelp }
    ];
  });

  pickView(v: View | 'intro' | 'guide') {
    if (v === 'intro') this.state.openPrimer();
    else if (v === 'guide') this.state.openPrimer('map');
    else this.state.view.set(v);
  }
  readonly currentViewIcon = computed(() => this.viewOptions().find(o => o.value === this.state.view())?.icon ?? MapIcon);

  /**
   * Buttons next to the view switcher; the full figures page has none. "Key numbers" always keeps its label; the rest
   * turn into icons with tooltips on narrower screens. The figures page itself is reached from the view switcher and from
   * the key numbers popup.
   */
  readonly actions = computed(() => {
    const t = this.i18n.t();
    const v = this.state.view();
    const narrow = this.bp.tablet();
    const a: { id: string; label: string; icon: LucideIconData; iconOnly: boolean; run: () => void }[] = [];
    // every view can be shared: its own URL
    const share = { id: 'share', label: t.buttons.share, icon: Share2, iconOnly: true, run: () => this.share() };
    if (v === 'numbers' || v === 'data') return [share];
    if (v === 'observatory') {
      a.push({ id: 'sources', label: t.buttons.sources, icon: Library, iconOnly: narrow, run: () => this.openInfo('sources') });
      a.push(share);
      return a;
    }
    if (v === 'conditions') {
      a.push({ id: 'method', label: t.buttons.method, icon: BookOpen, iconOnly: narrow, run: () => this.openInfo('method-conditions') });
      a.push({ id: 'sources', label: t.buttons.sources, icon: Library, iconOnly: narrow, run: () => this.openInfo('sources') });
      a.push(share);
      return a;
    }
    a.push({ id: 'key', label: t.buttons.keyNumbers, icon: Gauge, iconOnly: false, run: () => this.openKeyNumbers(v) });
    if (v === 'sites') {
      a.push({ id: 'chart', label: t.buttons.chart, icon: ChartLine, iconOnly: narrow, run: () => this.openChart() });
      a.push({ id: 'data', label: t.buttons.data, icon: Table2, iconOnly: narrow, run: () => this.openTable() });
    }
    if (v === 'baltic') a.push({ id: 'subbasins', label: t.buttons.subbasins, icon: Layers, iconOnly: narrow, run: () => this.openSubbasins(null) });
    a.push({ id: 'method', label: t.buttons.method, icon: BookOpen, iconOnly: narrow, run: () => this.openInfo(v === 'sites' ? 'method-sites' : v === 'baltic' ? 'method-baltic' : 'method-history') });
    a.push({ id: 'sources', label: t.buttons.sources, icon: Library, iconOnly: this.upToDesktop(), run: () => this.openInfo('sources') });
    a.push(share);
    return a;
  });
  readonly isPopupOpen = computed(() => this.popup.config() !== null);

  /**
   * Shares the link of the current view: the system share sheet on phones (where it exists), otherwise the link is
   * copied and a short note says so beside the button.
   */
  async share() {
    const t = this.i18n.t();
    const url = this.viewUrl.current();
    if (this.bp.mobile() && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: document.title, url });
        return;
      } catch (e) {
        // the user closed the sheet: nothing to say
        if ((e as DOMException)?.name === 'AbortError') return;
      }
    }
    let ok = false;
    try {
      await navigator.clipboard.writeText(url);
      ok = true;
    } catch {
      // where the Clipboard API is refused (no focus, an older browser), the selection is copied the old way
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.append(ta);
      ta.select();
      ok = document.execCommand('copy');
      ta.remove();
    }
    const el = document.querySelector('.header__actions [data-action="share"]') ?? document.querySelector('.header__actions');
    const r = el?.getBoundingClientRect();
    if (r) this.tooltip.show(ok ? t.buttons.shareCopied : t.buttons.shareFailed, r.left + r.width / 2, r.bottom + 8, 'bottom', 2600);
  }

  openSettings() {
    const t = this.i18n.t();
    this.popup.open({
      id: 'settings',
      title: computed(() => this.i18n.t().settingsTitle),
      component: SettingsPopupComponent,
      componentInputs: {
        themeLabel: t.themeLabel,
        lightLabel: t.themeLight,
        darkLabel: t.themeDark,
        langLabel: t.changeLanguage,
        languages: this.i18n.langs.map(id => ({ id, label: this.i18n.dicts[id].langName })),
        activeLang: this.i18n.lang(),
        onThemeChange: (mode: 'light' | 'dark') => LookService.save(mode),
        onLangChange: (lang: string) => this.i18n.setLang(lang as Lang)
      },
      size: 'sm',
      actions: [{ label: computed(() => this.i18n.t().close), variant: 'default' }]
    });
  }

  // ── Yearly analyses dock ──────────────────────────────────────────────────

  readonly site = computed(() => this.data.sites()[this.state.site()] ?? null);
  private readonly mosaicLayerGuard = effect(() => {
    const l = this.state.siteLayer();
    if ((l === 'mosaic' || l === 'mquality' || l === 'mdate') && this.site() && !this.site()!.mosaic) untracked(() => this.state.siteLayer.set('years'));
  });

  readonly siteOptions = computed<DropdownOption<SiteId>[]>(() => {
    const lang = this.i18n.lang();
    return SITE_IDS.map(id => {
      const s = this.data.sites()[id];
      return { value: id, label: s?.name[lang] ?? id, badge: s?.country };
    });
  });

  readonly layerOptions = computed<SwitcherOption<SiteLayer>[]>(() => {
    const l = this.i18n.t().siteLayers;
    const base: SiteLayer[] = ['years', 'chg', 'cls', 'rgb', 'periods'];
    const all: SiteLayer[] = this.site()?.mosaic ? [...base, 'mosaic', 'mquality', 'mdate'] : base;
    return all.map(value => ({ value, label: l[value] }));
  });

  readonly yearMarkers = computed<TimelineMarker[]>(() => {
    const s = this.site();
    const y = this.state.year();
    const short = this.bp.mobile();
    return YEARS.map(year => {
      const r = s?.years[String(year)];
      return {
        id: String(year),
        value: year,
        label: short ? `’${String(year).slice(2)}` : String(year),
        active: year === y,
        hot: !!r && r.quality !== 'good'
      };
    });
  });

  /** Full low-contrast warning for the selected site (null when the site is reliable). */
  readonly siteWarn = computed(() => {
    const s = this.site();
    return s?.reliability === 'low_contrast' ? this.i18n.t().lowContrast.replace('{c}', fmt(s.contrast_median, 1, this.i18n.lang())) : null;
  });

  /** Numbers for the selected site, year and layer. */
  readonly readout = computed(() => {
    const s = this.site();
    if (!s) return null;
    const y = this.state.year();
    const yr = s.years[String(y)] ?? null;
    const chg = s.changes[`${y - 1}-${y}`] ?? null;
    return { y, yr, chg, periods: s.periods, zoneHa: s.zone_ha };
  });

  /** Years with meadow: the ramp's swatches (0 years first) with their hectares, and the span of years counted. */
  readonly yearsSeen = computed(() => {
    const ys = this.site()?.years_seen;
    if (!ys) return null;
    const t = this.i18n.t().legend;
    const l = this.i18n.lang();
    const tip = (k: number) =>
      (k ? t.yearsTip : t.yearsTipNone)
        .replace('{k}', String(k))
        .replace('{n}', String(ys.n))
        .replace('{ha}', fmt(ys.ha[k] ?? 0, 0, l));
    const short = (y: number) => `’${String(y).slice(2)}`;
    return {
      n: ys.n,
      bare: { color: ys.bare, tip: tip(0) },
      steps: ys.colors.map((color, i) => ({ color, tip: tip(i + 1) })),
      // the bars in the classes' colours, solid (the map draws the rarer classes translucent)
      bars: ys.colors.map((color, i) => ({ k: i + 1, ha: ys.ha[i + 1] ?? 0, color: color.slice(0, 7), tip: tip(i + 1) })),
      ever: ys.ha.slice(1).reduce((a, b) => a + b, 0),
      half: ys.half_ha,
      everColor: ys.colors[0],
      halfColor: ys.colors[Math.min(ys.colors.length - 1, Math.floor(ys.n / 2))],
      span: `${short(ys.years[0])}–${short(ys.years[ys.years.length - 1])}`,
      caption: t.yearsCaption.replace('{n}', String(ys.n)),
      reliable: this.i18n.t().readout.yearsReliable.replace('{n}', String(ys.n))
    };
  });

  /** The mosaic's layers: its image, its observation quality, its observation dates. */
  readonly mosaicLayer = computed(() => ['mosaic', 'mquality', 'mdate'].includes(this.state.siteLayer()));

  /** The mosaic of the selected year: its scenes, shares and dates, in words (null where there is none). */
  readonly mosaicNow = computed(() => {
    const m = this.site()?.mosaic?.years[String(this.state.year())];
    if (!m) return null;
    const t = this.i18n.t().mosaic;
    const l = this.i18n.lang();
    return {
      scenes: t.scenes.replace('{good}', String(m.counts.good)).replace('{limited}', String(m.counts.limited)).replace('{unsuitable}', String(m.counts.unsuitable)),
      shallow: t.shallow.replace('{p}', fmt(100 * m.shallow.reliable, 0, l)),
      dates: m.dates ? t.dates.replace('{d}', m.dates.median) : null,
      extended: m.extended_used ? t.extended : null
    };
  });

  setYear(year: number) {
    this.state.year.set(Math.min(Math.max(Math.round(year), YEARS[0]), YEARS[YEARS.length - 1]));
  }

  togglePlay() {
    if (this.state.playing()) {
      this.stopPlay();
      return;
    }
    if (this.state.siteLayer() === 'periods' || this.state.siteLayer() === 'years') this.state.siteLayer.set('chg');
    this.state.playing.set(true);
    this.playTimer = setInterval(() => {
      const i = YEARS.indexOf(this.state.year());
      this.state.year.set(YEARS[(i + 1) % YEARS.length]);
    }, PLAY_MS);
  }

  private stopPlay() {
    if (this.playTimer !== null) clearInterval(this.playTimer);
    this.playTimer = null;
    this.state.playing.set(false);
  }

  // ── Explorer: tags on the divider ─────────────────────────────────────────

  /** The dataset on each side of the divider, named on its tag, with what one feature stands for. */
  readonly tags = computed(() => {
    const o = this.i18n.t().obs;
    return [this.explorer.left(), this.explorer.right()].map(id => ({
      id,
      short: o.datasets[id].short,
      tip: o.datasets[id].represents,
      color: DATASET_COLORS[id] ?? null,
      kind: this.explorer.available(id) ? DATASET[id].render.kind : 'pending'
    }));
  });

  // ── Baltic dock ───────────────────────────────────────────────────────────

  readonly balticToggles = computed(() => {
    const t = this.i18n.t();
    const on = this.state.balticLayers();
    const rows: { id: BalticLayer; label: string; hint: string; swatch: string | null }[] = [
      // seagrass: conditions, then what is observed; charophytes the same; then the other layers
      { id: 'seagrass', label: t.legend.zostera, hint: t.layerHints.seagrass, swatch: MAP_COLORS.sav },
      { id: 'holasZostera', label: t.legend.holasZostera, hint: t.layerHints.holasZostera, swatch: MAP_COLORS.holasZostera },
      { id: 'noltei', label: t.legend.noltei, hint: t.layerHints.noltei, swatch: MAP_COLORS.noltei },
      { id: 'rooted', label: t.legend.rooted, hint: t.layerHints.rooted, swatch: MAP_COLORS.rooted },
      { id: 'holasCharophytes', label: t.legend.holasCharophytes, hint: t.layerHints.holasCharophytes, swatch: MAP_COLORS.holasCharophytes },
      { id: 'hard', label: t.legend.hard, hint: t.layerHints.hard, swatch: MAP_COLORS.hard },
      { id: 's2Visible', label: t.legend.s2Visible, hint: t.layerHints.s2Visible, swatch: MAP_COLORS.s2 },
      { id: 'clarity', label: t.legend.clarity, hint: t.layerHints.clarity, swatch: MAP_COLORS.clarityRooted },
      { id: 'subbasins', label: t.legend.subbasins, hint: t.layerHints.subbasins, swatch: null },
      { id: 'frames', label: t.legend.frames, hint: t.layerHints.frames, swatch: MAP_COLORS.frame }
    ];
    return rows.map(r => ({ ...r, on: on[r.id] }));
  });

  /** Legend entries for the classes of the layers that are switched on. */
  readonly balticLegend = computed(() => {
    const t = this.i18n.t();
    const on = this.state.balticLayers();
    const b = this.data.baltic();
    const c = MAP_COLORS;
    // the potential classes carry their colour on their own chips; the legend lists only the extra classes
    const items: { label: string; color: string; faint?: boolean; line?: boolean; dot?: boolean; tip?: string }[] = [];
    if (on.holasZostera) {
      items.push({ label: t.legend.holasDoubtful, color: c.holasZostera, line: true, faint: true, tip: t.layerHints.doubtful });
    }
    if (on.clarity) {
      const gainZ = b?.clarity ? b.clarity.subbasins.reduce((a, r) => a + r.zostera_km2, 0) - b.subbasins.reduce((a, s) => a + s.zostera_km2, 0) : 0;
      if (gainZ >= 1) items.push({ label: t.legend.clarityZostera, color: c.clarityZostera });
      items.push({ label: t.legend.clarityRooted, color: c.clarityRooted });
    }
    if (on.s2Visible) {
      items.push({ label: t.legend.s2Seen, color: c.s2 });
    }
    return items;
  });

  /** Zostera noltei records inside the open frame (the legend lists the layer only where it has points). */
  readonly nolteiHere = computed(() => {
    const s = this.site();
    if (!s) return 0;
    const [w, so, e, n] = s.bbox;
    return this.data.noltei().filter(([x, y]) => x >= w && x <= e && y >= so && y <= n).length;
  });

  startSwipe(ev: PointerEvent) {
    ev.preventDefault();
    const el = ev.currentTarget as HTMLElement;
    el.setPointerCapture(ev.pointerId);
    const move = (e: PointerEvent) => this.state.compareX.set(Math.min(0.97, Math.max(0.03, e.clientX / window.innerWidth)));
    const up = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }

  swipeKey(ev: KeyboardEvent) {
    const d = ev.key === 'ArrowLeft' ? -0.02 : ev.key === 'ArrowRight' ? 0.02 : 0;
    if (!d) return;
    ev.preventDefault();
    this.state.compareX.update(x => Math.min(0.97, Math.max(0.03, x + d)));
  }

  // ── Popups ────────────────────────────────────────────────────────────────

  private closeAction() {
    return [{ label: computed(() => this.i18n.t().close), variant: 'default' as const }];
  }

  private siteName = computed(() => this.site()?.name[this.i18n.lang()] ?? '');

  openChart() {
    this.popup.open({
      id: 'chart',
      title: computed(() => this.i18n.t().chart.title),
      subtitle: this.siteName,
      component: SiteChartComponent,
      size: 'lg',
      actions: this.closeAction()
    });
  }

  openTable() {
    this.popup.open({
      id: 'table',
      title: computed(() => this.i18n.t().table.title),
      subtitle: this.siteName,
      component: SiteTableComponent,
      size: 'lg',
      actions: this.closeAction()
    });
  }

  /** Headline figures of the current map view, in a popup instead of the dock. */
  openKeyNumbers(kind: KeyNumbersKind) {
    this.popup.open({
      id: 'key-numbers',
      title: computed(() => this.i18n.t().keyNumbers.title),
      subtitle: kind === 'sites' ? this.siteName : computed(() => this.i18n.t().views[kind]),
      component: KeyNumbersComponent,
      componentInputs: { kind, subbasins: () => this.openSubbasins(null) },
      size: 'md',
      actions: this.closeAction()
    });
  }

  openInfo(kind: InfoKind) {
    const title = computed(() => {
      const t = this.i18n.t();
      const m = t.method;
      if (kind === 'sources') return t.sources.title;
      return kind === 'method-sites' ? m.siteTitle : kind === 'method-history' ? m.historyTitle : kind === 'method-conditions' ? m.conditionsTitle : m.balticTitle;
    });
    this.popup.open({ id: kind, title, component: InfoComponent, componentInputs: { kind }, size: 'lg', actions: this.closeAction() });
  }

  openSubbasins(sid: number | null) {
    const stats = sid === null ? null : (this.data.baltic()?.subbasins.find(s => s.sid === sid) ?? null);
    this.popup.open({
      id: 'subbasins',
      title: stats ? stats.name : computed(() => this.i18n.t().subTable.title),
      subtitle: stats ? `HELCOM ${stats.code}` : undefined,
      component: SubbasinsComponent,
      componentInputs: { sid, pick: (id: number) => this.openSubbasins(id) },
      size: stats ? 'md' : 'lg',
      actions: this.closeAction()
    });
  }
}
