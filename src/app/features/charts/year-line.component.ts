import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { BreakpointService, TooltipService } from '@kmd/design-system';
import { I18nService } from '../../core/i18n/i18n.service';
import { DataService, YEARS } from '../../core/data/data.service';
import { AppState } from '../../core/state/app.state';
import { MAP_COLORS } from '../../core/map/map.service';
import { fmt, range } from '../../shared/format';

/**
 * The vegetated seabed of the open site, year by year, drawn on the timeline's own axis: it sits over the year pills,
 * and each year's point stands above that year's node on the rail (the rail is measured, so this holds on every
 * screen). One series, so no legend: the label names it. A line with the 0.5–0.7 threshold band, hollow points for
 * weaker scenes (out of the trend), a gap where a year has no scene; hover shows the year, click selects it.
 */
@Component({
  selector: 'app-year-line',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let c = chart();
    @if (c) {
      <svg [attr.width]="c.w" [attr.height]="c.h" role="img" [attr.aria-label]="c.aria" (mouseleave)="leave()">
        <line class="base" [attr.x1]="c.x0" [attr.x2]="c.x1" [attr.y1]="c.base" [attr.y2]="c.base" />
        <line class="grid" [attr.x1]="c.x0" [attr.x2]="c.x1" [attr.y1]="c.topY" [attr.y2]="c.topY" />
        <clipPath id="year-line-plot"><rect [attr.x]="c.x0 - 6" y="0" [attr.width]="c.x1 - c.x0 + 12" [attr.height]="c.base" /></clipPath>
        @for (d of c.bands; track $index) {
          <path class="band" [attr.d]="d" [attr.fill]="color" clip-path="url(#year-line-plot)" />
        }
        @for (d of c.lines; track $index) {
          <path class="line" [attr.d]="d" [attr.stroke]="color" />
        }
        @for (p of c.pts; track p.year) {
          @if (p.y !== null) {
            <circle
              class="pt"
              [class.pt--sel]="p.sel"
              [attr.cx]="p.x"
              [attr.cy]="p.y"
              [attr.r]="p.sel ? 5 : 3.5"
              [attr.stroke]="color"
              [attr.fill]="p.weak ? 'var(--color-panel-bg-solid)' : color" />
          }
        }
        <!-- the scale: the baseline is 0, the dashed line this many hectares (written just above it, at the left, over the line) -->
        <text class="scale" [attr.x]="c.x0 + 8" [attr.y]="c.topY - 4">{{ c.topLabel }}</text>
        @if (c.sel; as s) {
          <text class="value" [attr.x]="s.x" [attr.y]="s.y - 9" [attr.text-anchor]="s.anchor">{{ s.label }}</text>
        }
        @for (p of c.pts; track p.year) {
          <rect
            class="hit"
            [attr.x]="p.x - c.step / 2"
            y="0"
            [attr.width]="c.step"
            [attr.height]="c.h"
            (mouseenter)="enter($event, p.year)"
            (click)="pick(p.year)" />
        }
      </svg>
    }
  `,
  styles: `
    :host {
      display: block;
      position: relative;
    }

    svg {
      display: block;
      overflow: visible;
    }

    .base {
      stroke: var(--color-line-strong);
      stroke-width: 1;
    }

    .grid {
      stroke: var(--color-line);
      stroke-width: 1;
      stroke-dasharray: 2 3;
    }

    .scale {
      fill: var(--color-text-dim);
      font: 500 9.5px/1 var(--font-family-mono);
      paint-order: stroke;
      stroke: var(--color-panel-bg-solid);
      stroke-width: 3px;
    }

    .band {
      fill-opacity: 0.16;
    }

    .line {
      fill: none;
      stroke-width: 2;
      stroke-linejoin: round;
      stroke-linecap: round;
    }

    .pt {
      stroke-width: 2;
    }

    .pt--sel {
      stroke: var(--color-panel-bg-solid);
      stroke-width: 2;
    }

    .value {
      fill: var(--color-text-bright);
      font: 600 11px/1 var(--font-family-mono);
      paint-order: stroke;
      stroke: var(--color-panel-bg-solid);
      stroke-width: 3px;
      stroke-linejoin: round;
    }

    .hit {
      fill: transparent;
      cursor: pointer;
    }
  `
})
export class YearLineComponent {
  private readonly i18n = inject(I18nService);
  private readonly state = inject(AppState);
  private readonly data = inject(DataService);
  private readonly bp = inject(BreakpointService);
  private readonly tooltip = inject(TooltipService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly color = MAP_COLORS.sav;

  /** The rail of the timeline below (left offset and width from this element's left edge) and this element's width. */
  private readonly rail = signal<{ left: number; width: number; w: number } | null>(null);

  constructor() {
    const measure = () => {
      const rail = this.host.parentElement?.querySelector('.timeline-slider__rail') as HTMLElement | null;
      if (!rail) return;
      const a = this.host.getBoundingClientRect();
      const b = rail.getBoundingClientRect();
      if (!b.width) return;
      const next = { left: Math.round(b.left - a.left), width: Math.round(b.width), w: Math.round(a.width) };
      const cur = this.rail();
      if (!cur || cur.left !== next.left || cur.width !== next.width || cur.w !== next.w) this.rail.set(next);
    };
    const ro = new ResizeObserver(() => measure());
    afterNextRender(() => {
      ro.observe(this.host);
      const parent = this.host.parentElement;
      if (parent) ro.observe(parent);
      measure();
    });
    inject(DestroyRef).onDestroy(() => {
      ro.disconnect();
      this.tooltip.hide();
    });
  }

  readonly chart = computed(() => {
    const r = this.rail();
    const s = this.data.sites()[this.state.site()];
    if (!r || !s) return null;
    const lang = this.i18n.lang();
    const t = this.i18n.t();
    const h = this.bp.mobile() || this.bp.mobileLandscape() ? 40 : 54;
    const top = 16;
    const base = h - 4;
    const rows = YEARS.map(y => ({ year: y, r: s.years[String(y)] }));
    // the scale follows the area itself (from 0, as befits a magnitude); the threshold band is clipped to it
    const max = Math.max(1, ...rows.map(x => x.r?.sav_ha ?? 0)) * 1.08;
    const stepV = [10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000].find(st => max / st <= 4) ?? 10000;
    const topV = Math.ceil(max / stepV) * stepV;
    const span = YEARS[YEARS.length - 1] - YEARS[0];
    const x = (year: number) => r.left + ((year - YEARS[0]) / span) * r.width;
    const y = (v: number) => base - (v / topV) * (base - top);
    const sel = this.state.year();
    const pts = rows.map(row => ({
      year: row.year,
      x: x(row.year),
      y: row.r ? y(row.r.sav_ha) : null,
      weak: !!row.r && !s.trend.years.includes(row.year),
      sel: row.year === sel
    }));
    // a year without a scene breaks the line instead of being bridged
    const lines: string[] = [];
    const bands: string[] = [];
    let seg: typeof rows = [];
    const flush = () => {
      if (seg.length) {
        lines.push(seg.map((q, k) => `${k ? 'L' : 'M'}${x(q.year)},${y(q.r!.sav_ha)}`).join(' '));
        const up = seg.map((q, k) => `${k ? 'L' : 'M'}${x(q.year)},${y(q.r!.sav_hi)}`).join(' ');
        const down = [...seg].reverse().map(q => `L${x(q.year)},${y(q.r!.sav_lo)}`).join(' ');
        bands.push(`${up} ${down} Z`);
      }
      seg = [];
    };
    rows.forEach(row => (row.r ? seg.push(row) : flush()));
    flush();
    const p = pts.find(q => q.sel && q.y !== null);
    const selLabel = p
      ? {
          x: p.x,
          y: p.y!,
          // near the ends the value reads inwards, so it stays inside the dock
          anchor: p.x < r.left + 30 ? 'start' : p.x > r.left + r.width - 30 ? 'end' : 'middle',
          label: `${fmt(s.years[String(sel)]!.sav_ha, 0, lang)} ha`
        }
      : null;
    const valued = rows.filter(q => q.r);
    const aria = t.yearLine.aria
      .replace('{site}', s.name[lang])
      .replace('{values}', valued.map(q => `${q.year}: ${fmt(q.r!.sav_ha, 0, lang)} ha`).join(', '));
    return {
      w: r.w,
      h,
      x0: r.left,
      x1: r.left + r.width,
      base,
      topY: y(topV),
      topLabel: `${fmt(topV, 0, lang)} ha`,
      pts,
      lines,
      bands,
      step: r.width / span,
      sel: selLabel,
      aria
    };
  });

  enter(e: MouseEvent, year: number) {
    const s = this.data.sites()[this.state.site()];
    if (!s) return;
    const t = this.i18n.t();
    const lang = this.i18n.lang();
    const r = s.years[String(year)];
    const text = r
      ? t.yearLine.tip
          .replace('{year}', String(year))
          .replace('{ha}', fmt(r.sav_ha, 0, lang))
          .replace('{pct}', fmt(r.sav_pct, 1, lang))
          .replace('{range}', range(fmt(r.sav_lo, 0, lang), fmt(r.sav_hi, 0, lang)))
          .replace('{quality}', t.quality[r.quality]) + (s.trend.years.includes(year) ? '' : ` · ${t.yearLine.weak}`)
      : `${year}: ${t.chart.noData}`;
    const box = (e.target as Element).getBoundingClientRect();
    this.tooltip.show(text, box.left + box.width / 2, box.top - 6, 'top');
  }

  leave() {
    this.tooltip.hide();
  }

  pick(year: number) {
    this.state.year.set(year);
  }
}
