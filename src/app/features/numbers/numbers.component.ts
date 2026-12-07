import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal } from '@angular/core';
import { LucideAngularModule, MapPin, Layers } from 'lucide-angular';
import { TooltipDirective } from '@kmd/design-system';
import { I18nService } from '../../core/i18n/i18n.service';
import { DataService, SITE_IDS } from '../../core/data/data.service';
import { SiteId } from '../../core/data/data.types';
import { AppState } from '../../core/state/app.state';
import { MAP_COLORS } from '../../core/map/map.service';
import { SiteMetrics, siteMetrics } from '../../core/budget/site-metrics';
import { Triple, budget, perHa } from '../../core/budget/budget';
import { GrowthChartComponent } from '../charts/growth-chart.component';
import { fmt, range } from '../../shared/format';

type Measure = 'co2' | 'n' | 'p';

/** Dot-and-whisker plot geometry (log scale: the potential area is up to ~100× the detected one). */
const DW = { w: 640, row: 28, top: 6, left: 170, right: 16, axis: 22 };
/** Paired bars per HELCOM sub-basin. */
const CB = { w: 640, row: 26, left: 168, right: 118, top: 4, axis: 20 };

interface DwRow {
  id: SiteId;
  name: string;
  y: number;
  a: { lo: number; mid: number; hi: number; v: Triple } | null;
  b: { lo: number; mid: number; hi: number; v: Triple } | null;
}

/**
 * The "Meadows in numbers" view: per-site growth charts, burial estimates (CO2, N, P), validation against
 * independent data and the HELCOM water clarity scenario. A scrollable sheet over the map.
 */
@Component({
  selector: 'app-numbers',
  standalone: true,
  imports: [LucideAngularModule, TooltipDirective, GrowthChartComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './numbers.component.html',
  styleUrl: './numbers.component.scss'
})
export class NumbersComponent implements AfterViewInit {
  readonly i18n = inject(I18nService);
  readonly data = inject(DataService);
  readonly state = inject(AppState);
  private readonly host = inject(ElementRef<HTMLElement>);
  readonly fmt = fmt;
  readonly range = range;
  readonly Math = Math;
  readonly c = MAP_COLORS;
  readonly icons = { pin: MapPin, layers: Layers };
  readonly DW = DW;
  readonly CB = CB;
  readonly measures: Measure[] = ['co2', 'n', 'p'];
  readonly hoverDw = signal<{ m: Measure; id: SiteId; which: 'a' | 'b' } | null>(null);
  readonly hoverCb = signal<number | null>(null);

  readonly sites = computed(() => {
    const v = this.data.validation();
    return SITE_IDS.map(id => {
      const s = this.data.sites()[id]!;
      const m: SiteMetrics | null = v ? siteMetrics(s, v.sites[id]) : null;
      return { id, s, m };
    });
  });

  readonly perHaText = computed(() => {
    const t = this.i18n.t();
    const l = this.i18n.lang();
    const w = perHa('west');
    const e = perHa('east');
    return t.numbers.perHa
      .replace('{wco2}', fmt(w.co2[1], 2, l))
      .replace('{wn}', fmt(w.n[1], 0, l))
      .replace('{wp}', fmt(w.p[1], 1, l))
      .replace('{eco2}', fmt(e.co2[1], 2, l))
      .replace('{en}', fmt(e.n[1], 1, l))
      .replace('{ep}', fmt(e.p[1], 2, l));
  });

  /** One log-scale dot-and-whisker chart per measure, six site rows, detected (a) and potential (b). */
  readonly dw = computed(() => {
    const rows = this.sites();
    const lang = this.i18n.lang();
    const out = {} as Record<Measure, { rows: DwRow[]; ticks: { x: number; label: string }[]; h: number }>;
    for (const m of this.measures) {
      const vals: number[] = [];
      rows.forEach(r => {
        if (!r.m) return;
        vals.push(r.m.detected[m][0], r.m.detected[m][2]);
        if (r.m.potential) vals.push(r.m.potential[m][0], r.m.potential[m][2]);
      });
      const pos = vals.filter(v => v > 0);
      const lo = Math.floor(Math.log10(Math.min(...pos)));
      const hi = Math.ceil(Math.log10(Math.max(...pos)));
      const x = (v: number) => DW.left + ((Math.log10(Math.max(v, 10 ** lo)) - lo) / (hi - lo)) * (DW.w - DW.left - DW.right);
      const geo = (v: Triple) => ({ lo: x(v[0]), mid: x(v[1]), hi: x(v[2]), v });
      const list: DwRow[] = rows.map((r, i) => ({
        id: r.id,
        name: r.s.name[lang],
        y: DW.top + DW.row * i + DW.row / 2,
        a: r.m ? geo(r.m.detected[m]) : null,
        b: r.m?.potential ? geo(r.m.potential[m]) : null
      }));
      const ticks = [];
      const compact = new Intl.NumberFormat(lang, { notation: 'compact' });
      for (let k = lo; k <= hi; k++) ticks.push({ x: x(10 ** k), label: compact.format(10 ** k) });
      out[m] = { rows: list, ticks, h: DW.top + DW.row * rows.length + DW.axis };
    }
    return out;
  });

  readonly dwTip = computed(() => {
    const h = this.hoverDw();
    if (!h) return null;
    const row = this.dw()[h.m].rows.find(r => r.id === h.id);
    const g = row?.[h.which];
    return row && g ? { ...h, name: row.name, x: g.mid, y: row.y, v: g.v } : null;
  });

  /** Water clarity scenario: seabed with conditions for meadows now and at the HELCOM threshold, per sub-basin. */
  readonly clarity = computed(() => {
    const b = this.data.baltic();
    if (!b?.clarity) return null;
    const lang = this.i18n.lang();
    const rows = b.subbasins.map(s => {
      const c = b.clarity!.subbasins.find(r => r.sid === s.sid)!;
      const now = s.zostera_km2 + s.rooted_km2;
      const target = c.zostera_km2 + c.rooted_km2;
      return { sid: s.sid, code: s.code, name: s.name, now, target, factor: c.factor, zNow: s.zostera_km2, zTarget: c.zostera_km2 };
    });
    const max = Math.max(...rows.map(r => r.target), 1);
    const nice = [2000, 5000, 10000].find(st => max / st <= 5) ?? 20000;
    const top = Math.ceil(max / nice) * nice;
    const x = (v: number) => CB.left + (v / top) * (CB.w - CB.left - CB.right);
    const geo = rows.map((r, i) => ({ ...r, y: CB.top + CB.row * i, xNow: x(r.now), xTarget: x(r.target), x0: x(0) }));
    const ticks = [];
    for (let v = 0; v <= top; v += nice) ticks.push({ x: x(v), label: fmt(v, 0, lang) });
    const now = rows.reduce((a, r) => a + r.now, 0);
    const target = rows.reduce((a, r) => a + r.target, 0);
    const zNow = rows.reduce((a, r) => a + r.zNow, 0);
    const zTarget = rows.reduce((a, r) => a + r.zTarget, 0);
    // burial if the new Zostera seabed were meadow: west rates for SEA-001…005, east rates further east
    const gain = (west: boolean) => rows.filter(r => (r.sid <= 5) === west).reduce((a, r) => a + Math.max(0, r.zTarget - r.zNow), 0) * 100;
    const bw = budget('west', gain(true));
    const be = budget('east', gain(false));
    return {
      rows: geo,
      ticks,
      h: CB.top + CB.row * rows.length + CB.axis,
      now,
      target,
      zNow,
      zTarget,
      capture: { co2: bw.co2[1] + be.co2[1], n: (bw.n[1] + be.n[1]) / 1000, p: (bw.p[1] + be.p[1]) / 1000 }
    };
  });

  readonly clarityText = computed(() => {
    const c = this.clarity();
    if (!c) return null;
    const t = this.i18n.t().numbers;
    const l = this.i18n.lang();
    return {
      total: t.clarityTotal
        .replace('{now}', fmt(c.now, 0, l))
        .replace('{target}', fmt(c.target, 0, l))
        .replace('{pct}', fmt((100 * (c.target - c.now)) / c.now, 0, l)),
      zostera: t.clarityZostera.replace('{now}', fmt(c.zNow, 0, l)).replace('{target}', fmt(c.zTarget, 0, l)),
      capture:
        c.zTarget - c.zNow < 1
          ? t.clarityNoZostera
          : t.clarityCapture
              .replace('{co2}', fmt(c.capture.co2, 0, l))
              .replace('{n}', fmt(c.capture.n, 0, l))
              .replace('{p}', fmt(c.capture.p, 0, l))
    };
  });

  /** GBIF records over the Baltic potential map against the area share of each class. */
  readonly balticCheck = computed(() => {
    const v = this.data.validation()?.baltic;
    if (!v) return null;
    const t = this.i18n.t().numbers.balticRows;
    const water = v.gbif.points - v.gbif.land;
    const deepArea = 100 - v.area_pct.zostera - v.area_pct.rooted - v.area_pct.hard;
    const rows = [
      { key: 'zostera', label: t.zostera, rec: v.gbif_pct.zostera ?? 0, area: v.area_pct.zostera, color: MAP_COLORS.sav },
      { key: 'rooted', label: t.rooted, rec: v.gbif_pct.rooted ?? 0, area: v.area_pct.rooted, color: MAP_COLORS.rooted },
      { key: 'hard', label: t.hard, rec: v.gbif_pct.hard ?? 0, area: v.area_pct.hard, color: MAP_COLORS.hard },
      { key: 'deep', label: t.deep, rec: v.gbif_pct.deep ?? 0, area: deepArea, color: MAP_COLORS.nodata },
      { key: 'visible', label: t.visible, rec: v.gbif_pct.visible_of_photic ?? 0, area: v.visible_in_photic_area_pct, color: MAP_COLORS.s2 }
    ];
    return { n: water, rows };
  });

  readonly gbifCredit = computed(() => {
    const n = this.data.validation()?.gbif_datasets.length ?? 0;
    return this.i18n.t().numbers.gbifCredit.replace('{n}', String(n));
  });

  ngAfterViewInit() {
    const a = this.state.numbersAnchor();
    if (!a) return;
    const id = (SITE_IDS as string[]).includes(a) ? `site-${a}` : a;
    requestAnimationFrame(() => this.scrollTo(id, false));
    this.state.numbersAnchor.set(null);
  }

  scrollTo(id: string, smooth = true) {
    const el = (this.host.nativeElement as HTMLElement).querySelector(`#${id}`) as HTMLElement | null;
    el?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  }

  openOnMap(id: SiteId, year?: number) {
    this.state.site.set(id);
    if (year) this.state.year.set(year);
    this.state.view.set('sites');
  }

  showClarityLayer() {
    this.state.toggleBaltic('clarity', true, 'potential');
    this.state.view.set('baltic');
  }

  trendText(m: SiteMetrics | null, slope: number, years: number): string {
    const t = this.i18n.t().numbers;
    if (!m || years < 3) return t.noTrend;
    return t.trend.replace('{slope}', fmt(slope, 1, this.i18n.lang(), true));
  }

  zoneText(ha: number): string {
    return this.i18n.t().numbers.zone.replace('{ha}', fmt(ha, 0, this.i18n.lang()));
  }

  /** Figures with sensible precision: below 10 one decimal, otherwise whole numbers. */
  num(v: number): string {
    return fmt(v, v < 10 ? 1 : 0, this.i18n.lang());
  }

  unit(m: Measure): string {
    const t = this.i18n.t().numbers;
    return m === 'co2' ? t.unitCo2 : m === 'n' ? t.unitN : t.unitP;
  }
}
