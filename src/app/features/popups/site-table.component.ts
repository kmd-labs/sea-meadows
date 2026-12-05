import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { DataService, YEARS } from '../../core/data/data.service';
import { AppState } from '../../core/state/app.state';
import { fmt, range } from '../../shared/format';

/** Year-by-year numbers of the selected site; a row click selects the year on the map. */
@Component({
  selector: 'app-site-table',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let t = i18n.t();
    @let l = i18n.lang();
    @if (warn(); as w) {
      <p class="warn">{{ w }}</p>
    }
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>{{ t.table.year }} <span class="dim">· {{ t.table.date }}</span></th>
            <th>{{ t.table.sav }}<br /><span class="dim">{{ t.table.range }}</span></th>
            <th>{{ t.table.pct }}</th>
            <th>{{ t.table.change }}</th>
            <th>{{ t.table.depth95 }}</th>
            <th>{{ t.table.contrast }}</th>
            <th>{{ t.table.coverage }}</th>
            <th class="left">{{ t.table.quality }}</th>
          </tr>
        </thead>
        <tbody>
          @for (r of rows(); track r.year) {
            <tr [class.sel]="r.year === state.year()" (click)="state.year.set(r.year)">
              <td>{{ r.year }} <span class="dim">{{ r.d ? r.d.date.slice(5) : '' }}</span></td>
              @if (r.d; as d) {
                <td>{{ fmt(d.sav_ha, 0, l) }}<br /><span class="dim small">{{ range(fmt(d.sav_lo, 0, l), fmt(d.sav_hi, 0, l)) }}</span></td>
                <td>{{ fmt(d.sav_pct, 1, l) }}</td>
                <td>{{ r.net === null ? '–' : fmt(r.net, 0, l, true) }}</td>
                <td>{{ d.sav_depth_p95 === null ? '–' : fmt(d.sav_depth_p95, 1, l) }}</td>
                <td>{{ fmt(d.contrast, 1, l) }}</td>
                <td>{{ fmt(d.coverage, 0, l) }}%</td>
                <td class="txt left"><span [class]="'q q--' + d.quality">{{ t.quality[d.quality] }}</span></td>
              } @else {
                <td class="txt left dim" colspan="7">{{ t.readout.noScene }}</td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
    <p class="note">{{ t.table.note }}</p>
  `,
  styleUrl: './popups.scss'
})
export class SiteTableComponent {
  readonly i18n = inject(I18nService);
  readonly state = inject(AppState);
  private readonly data = inject(DataService);
  readonly fmt = fmt;
  readonly range = range;

  readonly warn = computed(() => {
    const s = this.data.sites()[this.state.site()]!;
    return s.reliability === 'low_contrast' ? this.i18n.t().lowContrast.replace('{c}', fmt(s.contrast_median, 1, this.i18n.lang())) : null;
  });

  readonly rows = computed(() => {
    const s = this.data.sites()[this.state.site()]!;
    return YEARS.map(y => ({ year: y, d: s.years[String(y)], net: s.changes[`${y - 1}-${y}`]?.net ?? null }));
  });
}
