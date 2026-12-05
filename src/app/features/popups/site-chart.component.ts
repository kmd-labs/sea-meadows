import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { DataService, YEARS } from '../../core/data/data.service';
import { AppState } from '../../core/state/app.state';
import { MAP_COLORS } from '../../core/map/map.service';
import { fmt, range } from '../../shared/format';

const W = 640;
const H = 280;
const M = { top: 30, right: 16, bottom: 30, left: 56 };

/** Yearly vegetation area of the selected site: line + threshold band, hover tooltip, selected-year marker. */
@Component({
  selector: 'app-site-chart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let t = i18n.t();
    @let c = chart();
    @let l = i18n.lang();
    <div class="chart">
      <p class="chart__sub">{{ t.chart.band }} · {{ t.chart.weak }}</p>
      <div class="chart__plot">
        <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" role="img" [attr.aria-label]="t.chart.title + ' — ' + c.name"
             (mouseleave)="hover.set(null)">
          @for (g of c.grid; track g.v) {
            <line class="grid" [attr.x1]="M.left" [attr.x2]="W - M.right" [attr.y1]="g.y" [attr.y2]="g.y" />
            <text class="tick" [attr.x]="M.left - 8" [attr.y]="g.y + 4" text-anchor="end">{{ g.label }}</text>
          }
          <text class="tick" [attr.x]="M.left - 8" [attr.y]="M.top - 16" text-anchor="end">{{ t.chart.yAxis }}</text>
          <line class="axis" [attr.x1]="M.left" [attr.x2]="W - M.right" [attr.y1]="H - M.bottom" [attr.y2]="H - M.bottom" />
          @for (p of c.pts; track p.year) {
            <text class="tick" [class.tick--sel]="p.year === state.year()" [attr.x]="p.x" [attr.y]="H - M.bottom + 18"
                  text-anchor="middle">{{ p.year }}</text>
          }
          <line class="sel" [attr.x1]="c.selX" [attr.x2]="c.selX" [attr.y1]="M.top" [attr.y2]="H - M.bottom" />
          @for (d of c.bands; track $index) {
            <path class="band" [attr.d]="d" [attr.fill]="color" />
          }
          @for (d of c.lines; track $index) {
            <path class="line" [attr.d]="d" [attr.stroke]="color" />
          }
          @for (p of c.pts; track p.year) {
            @if (p.y !== null) {
              <circle class="pt" [attr.cx]="p.x" [attr.cy]="p.y" r="5" [attr.stroke]="color"
                      [attr.fill]="p.weak ? 'var(--color-panel-bg-solid)' : color" />
            } @else {
              <text class="tick tick--na" [attr.x]="p.x" [attr.y]="H - M.bottom - 8" text-anchor="middle">{{ t.chart.noData }}</text>
            }
          }
          @if (hovered(); as h) {
            <line class="cross" [attr.x1]="h.x" [attr.x2]="h.x" [attr.y1]="M.top" [attr.y2]="H - M.bottom" />
          }
          @for (p of c.pts; track p.year) {
            <rect class="hit" [attr.x]="p.x - c.step / 2" [attr.y]="M.top" [attr.width]="c.step" [attr.height]="H - M.top - M.bottom"
                  (mouseenter)="hover.set(p.year)" (click)="state.year.set(p.year)" />
          }
        </svg>
        @if (hovered(); as h) {
          <div class="tip" [style.left.%]="(h.x / W) * 100" role="status">
            <b>{{ h.year }}</b>
            @if (h.r; as r) {
              <span>{{ fmt(r.sav_ha, 0, l) }} ha · {{ fmt(r.sav_pct, 1, l) }}%</span>
              <span class="dim">{{ range(fmt(r.sav_lo, 0, l), fmt(r.sav_hi, 0, l)) }} ha</span>
              <span class="dim">{{ r.date }} · {{ t.quality[r.quality] }}</span>
            } @else {
              <span class="dim">{{ t.chart.noData }}</span>
            }
          </div>
        }
      </div>
      @if (c.warn) {
        <p class="warn">{{ c.warn }}</p>
      }
      <p class="note">{{ c.trend }}</p>
      <p class="note">{{ t.chart.caption }}</p>
    </div>
  `,
  styleUrl: './popups.scss'
})
export class SiteChartComponent {
  readonly i18n = inject(I18nService);
  readonly state = inject(AppState);
  private readonly data = inject(DataService);
  readonly W = W;
  readonly H = H;
  readonly M = M;
  readonly color = MAP_COLORS.sav;
  readonly fmt = fmt;
  readonly range = range;
  readonly hover = signal<number | null>(null);

  readonly chart = computed(() => {
    const s = this.data.sites()[this.state.site()]!;
    const lang = this.i18n.lang();
    const t = this.i18n.t();
    const rows = YEARS.map(y => ({ year: y, r: s.years[String(y)] }));
    const max = Math.max(...rows.map(r => r.r?.sav_hi ?? 0)) * 1.05;
    const niceStep = [100, 200, 250, 500, 1000, 2000].find(st => max / st <= 6) ?? 5000;
    const top = Math.ceil(max / niceStep) * niceStep;
    const step = (W - M.left - M.right) / YEARS.length;
    const x = (i: number) => M.left + step * (i + 0.5);
    const y = (v: number) => H - M.bottom - (v / top) * (H - M.top - M.bottom);
    const pts = rows.map((r, i) => ({ year: r.year, x: x(i), y: r.r ? y(r.r.sav_ha) : null, weak: !!r.r && !s.trend.years.includes(r.year), r: r.r }));
    // contiguous segments: a year without a scene breaks the line instead of being interpolated
    const lines: string[] = [];
    const bands: string[] = [];
    let seg: number[] = [];
    const flush = () => {
      if (seg.length) {
        lines.push(seg.map((i, k) => `${k ? 'L' : 'M'}${x(i)},${y(rows[i].r!.sav_ha)}`).join(' '));
        const up = seg.map((i, k) => `${k ? 'L' : 'M'}${x(i)},${y(rows[i].r!.sav_hi)}`).join(' ');
        const down = [...seg].reverse().map(i => `L${x(i)},${y(rows[i].r!.sav_lo)}`).join(' ');
        bands.push(`${up} ${down} Z`);
      }
      seg = [];
    };
    rows.forEach((r, i) => (r.r ? seg.push(i) : flush()));
    flush();
    const grid = [];
    for (let v = 0; v <= top; v += niceStep) grid.push({ v, y: y(v), label: fmt(v, 0, lang) });
    const tr = s.trend;
    const trend = t.chart.trend
      .replace('{n}', String(tr.years.length))
      .replace('{slope}', fmt(tr.theil_sen_pp_per_year, 2, lang, true))
      .replace('{rho}', fmt(tr.spearman_rho, 2, lang, true))
      .replace('{p}', fmt(tr.p, 2, lang));
    const selI = Math.max(YEARS.indexOf(this.state.year()), 0);
    const warn = s.reliability === 'low_contrast' ? t.lowContrast.replace('{c}', fmt(s.contrast_median, 1, lang)) : null;
    return { name: s.name[lang], pts, lines, bands, grid, step, selX: x(selI), trend, warn };
  });

  readonly hovered = computed(() => {
    const yr = this.hover();
    return yr === null ? null : (this.chart().pts.find(p => p.year === yr) ?? null);
  });
}
