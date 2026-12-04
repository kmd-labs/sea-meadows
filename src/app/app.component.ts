import { AfterViewInit, Component, DestroyRef, ElementRef, computed, effect, inject, untracked, viewChild } from '@angular/core';
import { LucideAngularModule, Settings, MapIcon, Satellite, Play, Pause, ChartLine, Table2, BookOpen, Library, Layers } from 'lucide-angular';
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
  ToggleComponent,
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
    ToggleComponent,
    TooltipComponent,
    TooltipDirective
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
  private readonly map = inject(MapService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');

  readonly icons = { settings: Settings, play: Play, pause: Pause, chart: ChartLine, table: Table2, method: BookOpen, sources: Library, subbasins: Layers };
  readonly c = MAP_COLORS;
  readonly fmt = fmt;
  readonly YEARS = YEARS;
  private playTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.seo.update({
      title: 'KMD · Sea Meadows',
      description:
        'Where could underwater meadows grow in the Baltic Sea? A habitat potential map in HELCOM HUB definitions plus yearly Sentinel-2 analyses of Puck Bay, Kiel Bight–Fehmarn and Väinameri.'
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
      { value: 'sites', label: t.views.sites, icon: Satellite }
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

  readonly siteOptions = computed<SwitcherOption<SiteId>[]>(() => {
    const lang = this.i18n.lang();
    return SITE_IDS.map(id => {
      const s = this.data.sites()[id];
      return { value: id, label: s?.name[lang] ?? id, tooltip: s?.note[lang] };
    });
  });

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
      { id: 'potential', label: t.legend.potential, hint: t.layerHints.potential, swatch: null },
      { id: 's2Visible', label: t.legend.s2Visible, hint: t.layerHints.s2Visible, swatch: null },
      { id: 'holasZostera', label: t.legend.holasZostera, hint: t.layerHints.holasZostera, swatch: MAP_COLORS.holasZostera },
      { id: 'holasCharophytes', label: t.legend.holasCharophytes, hint: t.layerHints.holasCharophytes, swatch: MAP_COLORS.holasCharophytes },
      { id: 'subbasins', label: t.legend.subbasins, hint: t.layerHints.subbasins, swatch: null },
      { id: 'frames', label: t.legend.frames, hint: t.layerHints.frames, swatch: MAP_COLORS.frame }
    ];
    return rows.map(r => ({ ...r, on: on[r.id] }));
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
