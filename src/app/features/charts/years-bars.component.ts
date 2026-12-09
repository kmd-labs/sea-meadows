import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { TooltipDirective } from '@kmd/design-system';
import { I18nService } from '../../core/i18n/i18n.service';
import { fmt } from '../../shared/format';

/** Tallest bar in px: the 80 px row less the count under the bar (16) and the value above it (16). */
const FILL_MAX = 48;

export interface YearsBar {
  /** Number of reliable years the seabed was vegetated in. */
  k: number;
  ha: number;
  color: string;
  tip: string;
}

/**
 * Vegetation occurrence as bars: hectares of seabed vegetated in 1, 2, … n of the reliable years, each bar in the colour of
 * its class on the map. Replaces the year slider on that layer (it shows no single year).
 */
@Component({
  selector: 'app-years-bars',
  standalone: true,
  imports: [TooltipDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bars" role="list" [attr.aria-label]="label()">
      @for (b of view(); track b.k) {
        <button
          type="button"
          class="bar"
          role="listitem"
          [class.bar--on]="b.on"
          [class.bar--off]="b.off"
          [attr.aria-pressed]="b.on"
          [attr.aria-label]="b.tip"
          [appTooltip]="b.tip"
          (click)="toggle.emit(b.k)">
          <span class="bar__value num">{{ b.value }}</span>
          <span class="bar__fill" [style.height.px]="b.h" [style.background]="b.color"></span>
          <span class="bar__k num">{{ b.k }}</span>
        </button>
      }
    </div>
    <p class="axis">
      {{ label() }}
      @if (selected().length) {
        · <button type="button" class="all" (click)="clear.emit()">{{ allLabel() }}</button>
      } @else if (hint()) {
        · <span class="hint">{{ hint() }}</span>
      }
    </p>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .bars {
      display: flex;
      align-items: stretch;
      gap: 6px;
      height: 80px;
    }
    .bar {
      position: relative;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      align-items: center;
      min-width: 0;
      padding: 0 0 16px;
      border: 0;
      border-radius: 4px;
      background: none;
      font: inherit;
      color: inherit;
      outline: none;
      cursor: pointer;
      transition: opacity 0.15s ease;
    }
    .bar--off {
      opacity: 0.35;
    }
    .bar--on {
      background: var(--color-panel-inset);
      box-shadow: inset 0 -2px 0 var(--color-accent);
    }
    .bar--on .bar__k {
      color: var(--color-text-bright);
      font-weight: 700;
    }
    .all {
      padding: 0;
      border: 0;
      background: none;
      color: var(--color-accent);
      font: inherit;
      cursor: pointer;
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    .hint {
      color: var(--color-text-dim);
    }
    @media (prefers-reduced-motion: reduce) {
      .bar {
        transition: none;
      }
    }
    .bar:hover,
    .bar:focus-visible {
      background: var(--color-btn-hover);
    }
    .bar:focus-visible {
      box-shadow: 0 0 0 2px var(--color-accent);
    }
    .bar__fill {
      display: block;
      flex-shrink: 0;
      width: min(100%, 34px);
      min-height: 2px;
      border-radius: 3px 3px 0 0;
    }
    .bar__value {
      margin-bottom: 2px;
      color: var(--color-text-dim);
      font-size: 10px;
      white-space: nowrap;
    }
    .bar__k {
      position: absolute;
      bottom: 0;
      color: var(--color-text-desc);
      font-size: 11px;
    }
    .axis {
      margin: 2px 0 0;
      color: var(--color-text-dim);
      font-size: 11px;
      text-align: center;
    }
    .num {
      font-family: var(--font-family-mono);
      font-variant-numeric: tabular-nums;
    }
  `
})
export class YearsBarsComponent {
  private readonly i18n = inject(I18nService);
  readonly bars = input<YearsBar[]>([]);
  /** The caption under the bars, e.g. "years with vegetation (of 9) · hectares". */
  readonly label = input('');
  /** The chosen numbers of years; empty = all shown. */
  readonly selected = input<number[]>([]);
  readonly hint = input('');
  readonly allLabel = input('');
  readonly toggle = output<number>();
  readonly clear = output<void>();

  readonly view = computed(() => {
    const bars = this.bars();
    const max = Math.max(1, ...bars.map(b => b.ha));
    const l = this.i18n.lang();
    const sel = this.selected();
    return bars.map(b => ({ ...b, h: Math.max(2, Math.round((FILL_MAX * b.ha) / max)), value: fmt(b.ha, 0, l), on: sel.includes(b.k), off: sel.length > 0 && !sel.includes(b.k) }));
  });
}
