import { AfterViewInit, Component, DestroyRef, ElementRef, computed, effect, inject, untracked, viewChild } from '@angular/core';
import { LucideAngularModule, Settings, MapIcon, Satellite, Play, Pause, ChartLine, Table2, BookOpen, Library, Layers, ChartColumnBig, MapPin, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-angular';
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
  BreakpointService,
  SeoService
} from '@kmd/design-system';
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
import { GrowthChartComponent } from './features/charts/growth-chart.component';
import { NumbersComponent } from './features/numbers/numbers.component';
import { siteMetrics } from './core/budget/site-metrics';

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
    GrowthChartComponent,
    NumbersComponent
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
  readonly data = inject(DataService);
  readonly state = inject(AppState);
  readonly map = inject(MapService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');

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
    chevron: ChevronDown,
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
      description:
        'Where could underwater meadows grow in the Baltic Sea, and what can they lock away? A habitat potential map in HELCOM HUB definitions, yearly Sentinel-2 analyses of ten meadow sites from the Kattegat to the Gulf of Finland, their validation, carbon and nutrient burial estimates, a HELCOM water clarity scenario and Zostera then and now.'
    });
    try {
      const saved = localStorage.getItem('sea-meadows.theme');
      if (saved === 'dark' || saved === 'light') this.theme.setMode(saved);
    } catch {}

    // playback stops when the user leaves the yearly view
    effect(() => {
      if (this.state.view() !== 'sites' && untracked(this.state.playing)) this.stopPlay();
    });
    this.destroyRef.onDestroy(() => {
      this.stopPlay();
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

  readonly viewOptions = computed<DropdownOption<View>[]>(() => {
    const t = this.i18n.t();
    return [
      { value: 'baltic', label: t.views.baltic, icon: MapIcon },
      { value: 'sites', label: t.views.sites, icon: Satellite },
      { value: 'numbers', label: t.views.numbers, icon: ChartColumnBig }
    ];
  });
  readonly currentViewIcon = computed(() => this.viewOptions().find(o => o.value === this.state.view())?.icon ?? MapIcon);
  readonly isPopupOpen = computed(() => this.popup.config() !== null);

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
        onThemeChange: (mode: 'light' | 'dark') => {
          try {
            localStorage.setItem('sea-meadows.theme', mode);
          } catch {}
        },
        onLangChange: (lang: string) => this.i18n.setLang(lang as Lang)
      },
      size: 'sm',
      actions: [{ label: computed(() => this.i18n.t().close), variant: 'default' }]
    });
  }

  // ── Yearly analyses dock ──────────────────────────────────────────────────

  readonly site = computed(() => this.data.sites()[this.state.site()] ?? null);

  readonly siteOptions = computed<DropdownOption<SiteId>[]>(() => {
    const lang = this.i18n.lang();
    return SITE_IDS.map(id => {
      const s = this.data.sites()[id];
      return { value: id, label: s?.name[lang] ?? id, badge: s?.country };
    });
  });

  /** Mean area, burial estimates and validation of the selected site. */
  readonly metrics = computed(() => {
    const s = this.site();
    const v = this.data.validation()?.sites[this.state.site()];
    return s && v ? siteMetrics(s, v) : null;
  });

  toggleDetails() {
    this.state.details.update(v => !v);
    // the dock height changes: refit the frame once it has rendered
    requestAnimationFrame(() => this.map.refit());
  }

  readonly layerOptions = computed<SwitcherOption<SiteLayer>[]>(() => {
    const l = this.i18n.t().siteLayers;
    return (['cls', 'rgb', 'chg', 'periods'] as SiteLayer[]).map(value => ({ value, label: l[value] }));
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

  setYear(year: number) {
    this.state.year.set(Math.min(Math.max(Math.round(year), YEARS[0]), YEARS[YEARS.length - 1]));
  }

  togglePlay() {
    if (this.state.playing()) {
      this.stopPlay();
      return;
    }
    if (this.state.siteLayer() === 'periods') this.state.siteLayer.set('cls');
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

  // ── Baltic dock ───────────────────────────────────────────────────────────

  readonly balticToggles = computed(() => {
    const t = this.i18n.t();
    const on = this.state.balticLayers();
    const rows: { id: BalticLayer; label: string; hint: string; swatch: string | null }[] = [
      { id: 'potential', label: t.legend.potential, hint: t.layerHints.potential, swatch: MAP_COLORS.sav },
      { id: 's2Visible', label: t.legend.s2Visible, hint: t.layerHints.s2Visible, swatch: MAP_COLORS.s2 },
      { id: 'clarity', label: t.legend.clarity, hint: t.layerHints.clarity, swatch: MAP_COLORS.clarityRooted },
      { id: 'compare', label: t.legend.compare, hint: t.layerHints.compare, swatch: MAP_COLORS.then },
      { id: 'holasZostera', label: t.legend.holasZostera, hint: t.layerHints.holasZostera, swatch: MAP_COLORS.holasZostera },
      { id: 'noltei', label: t.legend.noltei, hint: t.layerHints.noltei, swatch: MAP_COLORS.noltei },
      { id: 'holasCharophytes', label: t.legend.holasCharophytes, hint: t.layerHints.holasCharophytes, swatch: MAP_COLORS.holasCharophytes },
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
    const items: { label: string; color: string; faint?: boolean; line?: boolean; dot?: boolean }[] = [];
    if (on.compare) {
      items.push({ label: t.compare.left, color: c.then }, { label: t.compare.right, color: c.holasZostera });
    }
    if (on.holasZostera || on.compare) {
      items.push({ label: t.legend.holasDoubtful, color: c.holasZostera, line: true, faint: true });
    }
    if (on.potential) {
      items.push({ label: t.legend.zostera, color: c.sav }, { label: t.legend.rooted, color: c.rooted }, { label: t.legend.hard, color: c.hard });
    }
    if (on.clarity) {
      const gainZ = b?.clarity ? b.clarity.subbasins.reduce((a, r) => a + r.zostera_km2, 0) - b.subbasins.reduce((a, s) => a + s.zostera_km2, 0) : 0;
      if (gainZ >= 1) items.push({ label: t.legend.clarityZostera, color: c.clarityZostera });
      items.push({ label: t.legend.clarityRooted, color: c.clarityRooted });
    }
    if (on.s2Visible) {
      items.push({ label: t.legend.s2Often, color: c.s2 }, { label: t.legend.s2Sometimes, color: c.s2, faint: true });
    }
    return items;
  });

  /** One line under the then-and-now legend: how many squares with old records still have Zostera in HOLAS 3. */
  readonly compareSummary = computed(() => {
    const tn = this.data.baltic()?.then_now;
    if (!tn || tn.then_still_pct === null) return null;
    const l = this.i18n.lang();
    return this.i18n
      .t()
      .compare.summary.replace('{still}', fmt(tn.then_still_now, 0, l))
      .replace('{then}', fmt(tn.then_cells, 0, l))
      .replace('{from}', String(tn.year_min))
      .replace('{pct}', fmt(tn.then_still_pct, 0, l));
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

  /** Baltic totals for the dock: photic seabed, Zostera conditions, seabed seen from orbit, gain at HELCOM clarity. */
  readonly balticKpis = computed(() => {
    const b = this.data.baltic();
    if (!b) return null;
    const rows = b.subbasins;
    const sum = (f: (s: (typeof rows)[number]) => number) => rows.reduce((a, s) => a + f(s), 0);
    const now = sum(s => s.zostera_km2 + s.rooted_km2);
    const target = b.clarity ? b.clarity.subbasins.reduce((a, r) => a + r.zostera_km2 + r.rooted_km2, 0) : null;
    return {
      photic: sum(s => s.photic_km2),
      zostera: sum(s => s.zostera_km2),
      visible: b.s2 ? b.s2.visible_km2 : null,
      clarity: target === null ? null : target - now
    };
  });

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

  openInfo(kind: InfoKind) {
    const title = computed(() => {
      const t = this.i18n.t();
      return kind === 'sources' ? t.sources.title : kind === 'method-sites' ? t.method.siteTitle : t.method.balticTitle;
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
