import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { PopupService } from '@kmd/design-system';
import { I18nService } from '../../core/i18n/i18n.service';
import { DataService } from '../../core/data/data.service';
import { AppState } from '../../core/state/app.state';
import { MAP_COLORS } from '../../core/map/map.service';
import { siteMetrics } from '../../core/budget/site-metrics';
import { SubbasinStats } from '../../core/data/data.types';
import { InfoTipComponent } from '../../shared/info-tip.component';
import { fmt, range } from '../../shared/format';

export type KeyNumbersKind = 'history' | 'baltic' | 'sites';

/** The headline figures of a map view, kept out of the dock: each tile explains itself in an info tip. */
@Component({
  selector: 'app-key-numbers',
  standalone: true,
  imports: [InfoTipComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let t = i18n.t();
    @let k = t.keyNumbers;
    @let l = i18n.lang();
    @switch (kind()) {
      @case ('history') {
        @if (history(); as h) {
          <div class="card">
            <div class="card__tile">
              <div class="card__label"><span class="swatch" [style.background]="c.then"></span>{{ k.thenSquares }}<app-info-tip [text]="k.tips.thenSquares" /></div>
              <div class="card__value">{{ fmt(h.then_cells, 0, l) }}</div>
            </div>
            <div class="card__tile">
              <div class="card__label"><span class="swatch" [style.background]="c.holasZostera"></span>{{ k.nowSquares }}<app-info-tip [text]="k.tips.nowSquares" /></div>
              <div class="card__value">{{ fmt(h.now_cells, 0, l) }}</div>
            </div>
            <div class="card__tile card__tile--wide">
              <div class="card__label">{{ k.still }}<app-info-tip [text]="k.tips.still" /></div>
              <div class="card__value">
                {{ fmt(h.then_still_now, 0, l) }} <small>{{ k.ofThen.replace('{n}', fmt(h.then_cells, 0, l)) }}</small>
                @if (h.then_still_pct !== null) { · {{ fmt(h.then_still_pct, 0, l) }}% }
              </div>
              <div class="card__bar"><span [style.width.%]="h.then_still_pct ?? 0" [style.background]="c.holasZostera"></span></div>
            </div>
            <div class="card__tile">
              <div class="card__label">{{ k.records }}<app-info-tip [text]="k.tips.records" /></div>
              <div class="card__value">{{ fmt(h.records_in_area, 0, l) }}</div>
            </div>
            <div class="card__tile">
              <div class="card__label">{{ k.oldest }}<app-info-tip [text]="k.tips.oldest" /></div>
              <div class="card__value">{{ h.year_min }}</div>
            </div>
          </div>
          <p class="note">{{ k.caveat }}</p>
        }
      }
      @case ('baltic') {
        @if (baltic(); as b) {
          <div class="card">
            <div class="card__tile">
              <div class="card__label">{{ t.dock.kpiPhotic }}<app-info-tip [text]="k.tips.photic" /></div>
              <div class="card__value">{{ fmt(b.photic, 0, l) }} <small>km²</small></div>
            </div>
            <div class="card__tile">
              <div class="card__label"><span class="swatch" [style.background]="c.sav"></span>{{ t.dock.kpiZostera }}<app-info-tip [text]="k.tips.zostera" /></div>
              <div class="card__value">{{ fmt(b.zostera, 0, l) }} <small>km²</small></div>
            </div>
            <div class="card__tile">
              <div class="card__label"><span class="swatch" [style.background]="c.rooted"></span>{{ t.dock.kpiRooted }}<app-info-tip [text]="k.tips.rooted" /></div>
              <div class="card__value">{{ fmt(b.rooted, 0, l) }} <small>km²</small></div>
            </div>
            <div class="card__tile">
              <div class="card__label"><span class="swatch" [style.background]="c.s2"></span>{{ t.dock.kpiVisible }}<app-info-tip [text]="k.tips.visible" /></div>
              <div class="card__value">{{ b.visible === null ? '–' : fmt(b.visible, 0, l) }} <small>km²</small></div>
            </div>
            <button type="button" class="card__tile card__tile--wide card__tile--link" (click)="go('clarity')">
              <span class="card__label"><span class="swatch" [style.background]="c.clarityRooted"></span>{{ t.dock.kpiClarity }}<app-info-tip [text]="k.tips.clarity" /></span>
              <span class="card__value">{{ b.clarity === null ? '–' : '+' + fmt(b.clarity, 0, l) }} <small>km²</small><span class="arrow">→</span></span>
            </button>
          </div>
        }
      }
      @case ('sites') {
        @if (site(); as m) {
          <div class="card">
            <div class="card__tile card__tile--wide">
              <div class="card__label">{{ t.dock.chart }}<app-info-tip [text]="k.tips.meanHa" /></div>
              <div class="card__value">{{ fmt(m.meanHa, 0, l) }} <small>ha · {{ t.numbers.meanHa }}</small></div>
            </div>
            @for (g of budget(); track g.key) {
              <div class="card__tile card__tile--third">
                <div class="card__label">{{ g.label }}@if ($first) {<app-info-tip [text]="k.tips.budget" />}</div>
                <div class="card__value">{{ g.mid }} <small>{{ g.unit }}</small></div>
                <div class="card__range num">{{ g.range }}</div>
              </div>
            }
            <div class="card__tile card__tile--wide">
              <div class="card__label">
                {{ t.dock.validation }}<app-info-tip [text]="k.tips.verdict" />
                <span class="verdict" [attr.data-v]="m.validation.verdict">{{ t.numbers.verdict[m.validation.verdict] }}</span>
              </div>
              <dl class="kv">
                <dt>{{ t.numbers.cols.holas }}<app-info-tip [text]="t.numbers.hints.holas" /></dt>
                <dd>{{ m.validation.holas.auc === null ? '–' : fmt(m.validation.holas.auc, 2, l) }}</dd>
                <dt>{{ t.numbers.cols.gbif }}<app-info-tip [text]="t.numbers.hints.gbif" /></dt>
                <dd>
                  @if (m.validation.gbif.in_zone) {
                    {{ m.validation.gbif.hits }}/{{ m.validation.gbif.in_zone }} · {{ fmt(m.validation.gbif.hit_rate ?? 0, 0, l) }}%
                    <span class="dim">({{ fmt(m.validation.gbif.chance_rate ?? 0, 0, l) }}%)</span>
                  } @else {
                    –
                  }
                </dd>
                <dt>{{ t.numbers.cols.dark }}<app-info-tip [text]="t.numbers.hints.dark" /></dt>
                <dd>{{ fmt(m.validation.dark_ha, 0, l) }} ha</dd>
              </dl>
            </div>
          </div>
          <p class="note">{{ k.budgetNote.replace('{r}', t.numbers.region[m.region]) }}</p>
        }
      }
    }
    <div class="links">
      @if (kind() === 'baltic') {
        <button type="button" class="link" (click)="subbasins()?.()">{{ k.subbasins }} →</button>
      }
      @if (kind() === 'sites') {
        <button type="button" class="link" (click)="go('validation')">{{ k.validation }} →</button>
      }
      <button type="button" class="link" (click)="go(kind() === 'sites' ? state.site() : null)">{{ k.more }} →</button>
    </div>
  `,
  styleUrl: './popups.scss'
})
export class KeyNumbersComponent {
  readonly i18n = inject(I18nService);
  readonly state = inject(AppState);
  private readonly data = inject(DataService);
  private readonly popup = inject(PopupService);
  readonly kind = input<KeyNumbersKind>('history');
  /** Opens the table of sub-basins (from the Baltic view). */
  readonly subbasins = input<(() => void) | null>(null);
  readonly c = MAP_COLORS;
  readonly fmt = fmt;

  readonly history = computed(() => this.data.baltic()?.then_now ?? null);

  readonly baltic = computed(() => {
    const b = this.data.baltic();
    if (!b) return null;
    const rows = b.subbasins;
    const sum = (f: (s: SubbasinStats) => number) => rows.reduce((a, s) => a + f(s), 0);
    const now = sum(s => s.zostera_km2 + s.rooted_km2);
    const target = b.clarity ? b.clarity.subbasins.reduce((a, r) => a + r.zostera_km2 + r.rooted_km2, 0) : null;
    return {
      photic: sum(s => s.photic_km2),
      zostera: sum(s => s.zostera_km2),
      rooted: sum(s => s.rooted_km2),
      visible: b.s2 ? b.s2.visible_km2 : null,
      clarity: target === null ? null : target - now
    };
  });

  readonly site = computed(() => {
    const id = this.state.site();
    const s = this.data.sites()[id];
    const v = this.data.validation()?.sites[id];
    return s && v ? siteMetrics(s, v) : null;
  });

  /** CO₂, N and P buried a year by the detected vegetation: central rate and range, formatted. */
  readonly budget = computed(() => {
    const m = this.site();
    if (!m) return [];
    const t = this.i18n.t().numbers;
    const l = this.i18n.lang();
    const f = (v: number) => fmt(v, v < 10 ? 1 : 0, l);
    return [
      { key: 'co2', label: t.co2, unit: 't', v: m.detected.co2 },
      { key: 'n', label: t.n, unit: 'kg', v: m.detected.n },
      { key: 'p', label: t.p, unit: 'kg', v: m.detected.p }
    ].map(g => ({ key: g.key, label: g.label, unit: g.unit, mid: f(g.v[1]), range: range(f(g.v[0]), f(g.v[2])) }));
  });

  go(anchor: string | null) {
    this.popup.close();
    this.state.openNumbers(anchor);
  }
}
