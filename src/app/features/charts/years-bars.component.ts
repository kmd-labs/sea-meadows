import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TooltipDirective } from '@kmd/design-system';
import { I18nService } from '../../core/i18n/i18n.service';
import { fmt } from '../../shared/format';

export interface YearsBar {
  /** Number of reliable years the seabed was vegetated in. */
  k: number;
  ha: number;
  color: string;
  tip: string;
}

/**
 * Meadow occurrence as bars: hectares of seabed vegetated in 1, 2, … n of the reliable years, each bar in the colour of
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
        <div class="bar" role="listitem" tabindex="0" [attr.aria-label]="b.tip" [appTooltip]="b.tip">
          <span class="bar__value num">{{ b.value }}</span>
          <span class="bar__fill" [style.height.%]="b.h" [style.background]="b.color"></span>
          <span class="bar__k num">{{ b.k }}</span>
        </div>
      }
    </div>
    <p class="axis">{{ label() }}</p>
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
      height: 74px;
    }
    .bar {
      position: relative;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      align-items: center;
      min-width: 0;
      padding-bottom: 16px;
      border-radius: 4px;
      outline: none;
      cursor: default;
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

  readonly view = computed(() => {
    const bars = this.bars();
    const max = Math.max(1, ...bars.map(b => b.ha));
    const l = this.i18n.lang();
    return bars.map(b => ({ ...b, h: Math.max(2, (100 * b.ha) / max), value: fmt(b.ha, 0, l) }));
  });
}
