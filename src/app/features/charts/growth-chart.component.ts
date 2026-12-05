import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { YEARS } from '../../core/data/data.service';
import { SiteData } from '../../core/data/data.types';
import { fmt } from '../../shared/format';

const W = 320;
const M = { top: 10, right: 8, bottom: 20, left: 40 };

/**
 * Small yearly chart of vegetated area for one site (single series: the card title names it, so no legend).
 * Filled points: reliable scenes used for the trend; hollow: turbid or atypical scenes. Band: thresholds 0.5–0.7.
 */
@Component({
  selector: 'app-growth-chart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let t = i18n.t();
    @let c = chart();
    @let l = i18n.lang();
    <div class="gc" (mouseleave)="hover.set(null)">
      <svg [attr.viewBox]="'0 0 ' + W + ' ' + height()" role="img" [attr.aria-label]="label()">
        @for (g of c.grid; track g.v) {
          <line class="gc__grid" [attr.x1]="M.left" [attr.x2]="W - M.right" [attr.y1]="g.y" [attr.y2]="g.y" />
          <text class="gc__tick" [attr.x]="M.left - 6" [attr.y]="g.y + 3.5" text-anchor="end">{{ g.label }}</text>
        }
        <line class="gc__axis" [attr.x1]="M.left" [attr.x2]="W - M.right" [attr.y1]="c.base" [attr.y2]="c.base" />
        @for (p of c.pts; track p.year) {
          @if ($index % c.every === 0 || p.year === selected()) {
            <text class="gc__tick" [class.gc__tick--sel]="p.year === selected()" [attr.x]="p.x" [attr.y]="height() - 5"
                  text-anchor="middle">{{ c.short ? '’' + (p.year % 100) : p.year }}</text>
          }
        }
        @if (c.selX !== null) {
          <line class="gc__sel" [attr.x1]="c.selX" [attr.x2]="c.selX" [attr.y1]="M.top" [attr.y2]="c.base" />
        }
        @for (d of c.bands; track $index) {
          <path class="gc__band" [attr.d]="d" />
        }
        @for (d of c.lines; track $index) {
          <path class="gc__line" [attr.d]="d" />
        }
        @for (p of c.pts; track p.year) {
          @if (p.y !== null) {
            <circle class="gc__pt" [class.gc__pt--weak]="p.weak" [attr.cx]="p.x" [attr.cy]="p.y" r="4" />
          }
        }
        @if (hovered(); as h) {
          <line class="gc__cross" [attr.x1]="h.x" [attr.x2]="h.x" [attr.y1]="M.top" [attr.y2]="c.base" />
        }
        @for (p of c.pts; track p.year) {
          <rect class="gc__hit" [attr.x]="p.x - c.step / 2" [attr.y]="0" [attr.width]="c.step" [attr.height]="height()"
                (mouseenter)="hover.set(p.year)" (click)="pick.emit(p.year)" />
        }
      </svg>
      @if (hovered(); as h) {
        <div class="gc__tip" [class.gc__tip--left]="h.x > W * 0.6" [style.left.%]="(h.x / W) * 100" role="status">
          <b>{{ h.year }}</b>
          @if (h.r; as r) {
            <span class="num">{{ fmt(r.sav_ha, 0, l) }} ha · {{ fmt(r.sav_pct, 1, l) }}%</span>
            <span class="dim">{{ t.quality[r.quality] }}</span>
          } @else {
            <span class="dim">{{ t.chart.noData }}</span>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      :host { display: block; min-width: 0; }
      .gc { position: relative; }
      svg { display: block; width: 100%; height: auto; overflow: visible; }
      .gc__grid { stroke: var(--color-line); stroke-width: 1; }
      .gc__axis { stroke: var(--color-line-strong); stroke-width: 1; }
      .gc__tick { fill: var(--color-text-dim); font-size: 9.5px; font-family: var(--font-family-mono); }
      .gc__tick--sel { fill: var(--color-text-bright); font-weight: 600; }
      .gc__sel { stroke: var(--color-accent); stroke-width: 1; stroke-dasharray: 3 3; opacity: 0.8; }
      .gc__band { fill: var(--chart-a); opacity: 0.16; }
      .gc__line { fill: none; stroke: var(--chart-a); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
      .gc__pt { fill: var(--chart-a); stroke: var(--color-panel-bg-solid, #fff); stroke-width: 2; }
      .gc__pt--weak { fill: var(--color-panel-bg-solid, #fff); stroke: var(--chart-a); stroke-width: 1.6; }
      .gc__cross { stroke: var(--color-line-strong); stroke-width: 1; }
      .gc__hit { fill: transparent; cursor: pointer; }
      .gc__tip {
        position: absolute; top: -4px; transform: translate(10px, -100%); z-index: 5; pointer-events: none;
        display: flex; flex-direction: column; gap: 1px; padding: 6px 9px; border-radius: 8px; white-space: nowrap;
        font-size: 11.5px; line-height: 1.35; color: var(--color-text-main);
        background: var(--color-tooltip-bg); border: 1px solid var(--color-line); box-shadow: 0 8px 24px var(--color-shadow-heavy);
      }
      .gc__tip--left { transform: translate(calc(-100% - 10px), -100%); }
      .gc__tip b { color: var(--color-text-bright); font-family: var(--font-family-mono); }
      .num { font-family: var(--font-family-mono); font-variant-numeric: tabular-nums; }
      .dim { color: var(--color-text-dim); }
    `
  ]
})
export class GrowthChartComponent {
  readonly i18n = inject(I18nService);
  readonly site = input.required<SiteData>();
  /** Year highlighted with a dashed marker (the year shown on the map); null for none. */
  readonly selected = input<number | null>(null);
  readonly height = input(120);
  /** Accessible label (site name and chart title). */
  readonly label = input('');
  readonly pick = output<number>();
  readonly W = W;
  readonly M = M;
  readonly fmt = fmt;
  readonly hover = signal<number | null>(null);

  readonly chart = computed(() => {
    const s = this.site();
    const H = this.height();
    const lang = this.i18n.lang();
    const rows = YEARS.map(y => ({ year: y, r: s.years[String(y)] }));
    const max = Math.max(1, ...rows.map(r => r.r?.sav_hi ?? 0)) * 1.05;
    const nice = [50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000].find(st => max / st <= 3) ?? 20000;
    const top = Math.ceil(max / nice) * nice;
    const step = (W - M.left - M.right) / YEARS.length;
    const base = H - M.bottom;
    const x = (i: number) => M.left + step * (i + 0.5);
    const y = (v: number) => base - (v / top) * (base - M.top);
    const reliable = new Set(s.trend.years);
    const pts = rows.map((r, i) => ({ year: r.year, x: x(i), y: r.r ? y(r.r.sav_ha) : null, weak: !!r.r && !reliable.has(r.year), r: r.r }));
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
    for (let v = 0; v <= top; v += nice) grid.push({ v, y: y(v), label: fmt(v, 0, lang) });
    const sel = this.selected();
    const selI = sel === null ? -1 : YEARS.indexOf(sel);
    return { pts, lines, bands, grid, step, base, selX: selI >= 0 ? x(selI) : null, every: 1, short: true };
  });

  readonly hovered = computed(() => {
    const yr = this.hover();
    return yr === null ? null : (this.chart().pts.find(p => p.year === yr) ?? null);
  });
}
