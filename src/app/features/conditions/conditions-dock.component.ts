import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LucideAngularModule, X } from 'lucide-angular';
import { ThemeService, TooltipDirective } from '@kmd/design-system';
import { ConditionsService, SQUARE_BREAKS, SQUARE_NONE, SQUARE_RAMP } from '../../core/data/conditions';
import { I18nService } from '../../core/i18n/i18n.service';
import { AppState } from '../../core/state/app.state';
import { InfoTipComponent } from '../../shared/info-tip.component';
import { fmt } from '../../shared/format';

/** The tallest bar (100%), in px. */
const BAR_MAX = 64;

type BarKey = 'depth' | 'light' | 'salinity' | 'substrate' | 'all';

/**
 * The dock of the conditions view: the legend of the squares' colours, and for the square picked on the map its
 * conditions as bars (each 0–100%, the higher the better), with the seabed that has all four in km².
 */
@Component({
  selector: 'app-conditions-dock',
  standalone: true,
  imports: [LucideAngularModule, TooltipDirective, InfoTipComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let t = i18n.t();
    @let s = t.squares;
    <div class="cd">
      <div class="cd__legend">
        <p class="cd__title">{{ s.legendTitle }} <app-info-tip [text]="legendTip()" /></p>
        <ul class="legend">
          @for (c of classes(); track c.label) {
            <li><i class="sw" [style.background]="c.color"></i><span class="num">{{ c.label }}</span></li>
          }
          <li><i class="sw" [style.background]="none()"></i>{{ s.zero }}</li>
          <li><i class="sw sw--empty"></i>{{ s.noShallow }}</li>
        </ul>
        <p class="cd__read">{{ s.read }}</p>
      </div>

      <div class="cd__square" aria-live="polite">
        @if (square(); as q) {
          <div class="cd__head">
            <p class="cd__where">{{ where() }}</p>
            <button type="button" class="cd__clear" [attr.aria-label]="s.clear" [appTooltip]="s.clear" (click)="state.square.set(null)">
              <lucide-icon [img]="icons.x" [size]="14"></lucide-icon>
            </button>
          </div>
          @if (q.all_pct === null) {
            <p class="cd__none">{{ s.noShallowHere }}</p>
          } @else {
            <p class="cd__headline">
              <b class="num">{{ fmt(q.all_km2, 0, lang()) }}</b> {{ s.headline }}
              <span class="dim">{{ ofShallow() }}</span>
            </p>
          }
        } @else {
          <p class="cd__hint">{{ s.hint }}</p>
        }
        <!-- before a square is picked, the chart's empty frame: the dock keeps its height, so the map fits beside it -->
        <div class="bars" [class.bars--ghost]="!square()" role="list" [attr.aria-label]="s.chartAria" [attr.aria-hidden]="square() ? null : true">
          @for (b of bars(); track b.key) {
            <div
              class="bar"
              role="listitem"
              [attr.tabindex]="square() ? 0 : null"
              [class.bar--all]="b.key === 'all'"
              [attr.aria-label]="b.label + ': ' + b.value"
              [appTooltip]="b.tip">
              <span class="bar__value num">{{ b.value }}</span>
              <span class="bar__track">
                @if (b.h !== null) {
                  <span class="bar__fill" [style.height.px]="b.h" [style.background]="b.color"></span>
                }
              </span>
              <span class="bar__label">{{ b.label }}</span>
            </div>
          }
        </div>
        <p class="axis">{{ s.axis }} <app-info-tip [text]="s.sharesNote" /></p>
      </div>
    </div>
  `,
  styleUrl: './conditions-dock.component.scss'
})
export class ConditionsDockComponent {
  readonly i18n = inject(I18nService);
  readonly state = inject(AppState);
  private readonly theme = inject(ThemeService);
  private readonly grid = inject(ConditionsService);
  readonly fmt = fmt;
  readonly icons = { x: X };

  constructor() {
    void this.grid.load();
  }

  readonly lang = computed(() => this.i18n.lang());
  private readonly dark = computed(() => this.theme.mode() === 'dark');
  readonly none = computed(() => (this.dark() ? SQUARE_NONE.dark : SQUARE_NONE.light));

  /** The classes of seabed with all four conditions: under 25, 25–100, …, 600 and more (km²). */
  readonly classes = computed(() => {
    const ramp = this.dark() ? SQUARE_RAMP.dark : SQUARE_RAMP.light;
    const l = this.lang();
    const n = (v: number) => fmt(v, 0, l);
    const b = SQUARE_BREAKS;
    return ramp.map((color, i) => ({
      color,
      label: i === 0 ? `< ${n(b[0])}` : i === b.length ? `≥ ${n(b[b.length - 1])}` : `${n(b[i - 1])}–${n(b[i])}`
    }));
  });

  readonly legendTip = computed(() => {
    const km = String(this.grid.squareKm());
    return this.i18n.t().squares.legendTip.replaceAll('{km}', km);
  });

  readonly square = computed(() => {
    const id = this.state.square();
    return id ? (this.grid.squares()?.get(id) ?? null) : null;
  });

  readonly where = computed(() => {
    const q = this.square();
    if (!q) return '';
    const l = this.lang();
    return this.i18n.t().squares.where.replace('{sub}', q.subbasin).replace('{lat}', fmt(q.lat, 2, l)).replace('{lon}', fmt(q.lon, 2, l));
  });

  readonly ofShallow = computed(() => {
    const q = this.square();
    return q ? this.i18n.t().squares.ofShallow.replace('{km2}', fmt(q.shallow_km2, 0, this.lang())) : '';
  });

  /** The four conditions in one green, all four together in the darkest step (the brightest on the dark map). */
  readonly bars = computed(() => {
    const q = this.square();
    const t = this.i18n.t().squares;
    const ramp = this.dark() ? SQUARE_RAMP.dark : SQUARE_RAMP.light;
    const l = this.lang();
    const values: Record<BarKey, number | null> = {
      depth: q?.depth_pct ?? null,
      light: q?.light_pct ?? null,
      salinity: q?.salinity_pct ?? null,
      substrate: q?.substrate_pct ?? null,
      all: q?.all_pct ?? null
    };
    return (['depth', 'light', 'salinity', 'substrate', 'all'] as const).map(key => {
      const v = values[key];
      return {
        key,
        label: t.bars[key],
        tip: t.tips[key],
        value: !q ? '' : v === null ? '–' : `${fmt(v, v < 10 && v > 0 ? 1 : 0, l)}%`,
        h: v === null ? null : Math.max(2, Math.round((BAR_MAX * v) / 100)),
        color: key === 'all' ? ramp[4] : ramp[2]
      };
    });
  });
}
