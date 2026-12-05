import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { DataService } from '../../core/data/data.service';
import { MAP_COLORS } from '../../core/map/map.service';
import { SubbasinStats } from '../../core/data/data.types';
import { fmt } from '../../shared/format';

/** HELCOM sub-basin figures: a table of all 17 (sid = null) or a card for the one clicked on the map. */
@Component({
  selector: 'app-subbasins',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let t = i18n.t();
    @let l = i18n.lang();
    @if (one(); as s) {
      @if (!s.zostera_km2 && s.rooted_km2) {
        <p class="lead">{{ fresh(s.holas_charophyte_cells) }}</p>
      }
      <div class="card">
        <div class="card__tile">
          <div class="card__label">{{ t.subCard.photic }}</div>
          <div class="card__value">{{ fmt(s.photic_km2, 0, l) }} <small>km² · {{ fmt(pct(s.photic_km2, s.water_km2), 0, l) }}%</small></div>
        </div>
        <div class="card__tile">
          <div class="card__label"><span class="swatch" [style.background]="c.sav"></span>{{ t.subCard.zostera }}</div>
          <div class="card__value">{{ fmt(s.zostera_km2, 0, l) }} <small>km²</small></div>
        </div>
        <div class="card__tile">
          <div class="card__label"><span class="swatch" [style.background]="c.rooted"></span>{{ t.subCard.rooted }}</div>
          <div class="card__value">{{ fmt(s.rooted_km2, 0, l) }} <small>km²</small></div>
        </div>
        <div class="card__tile">
          <div class="card__label"><span class="swatch" [style.background]="c.hard"></span>{{ t.subCard.hard }}</div>
          <div class="card__value">{{ fmt(s.photic_hard_km2, 0, l) }} <small>km²</small></div>
        </div>
        <div class="card__tile">
          <div class="card__label"><span class="swatch" [style.background]="c.holasZostera"></span>{{ t.subCard.holasZ }}</div>
          @if (s.holas_zostera_cells) {
            <div class="card__value">{{ fmt(pct(s.holas_zostera_in_potential, s.holas_zostera_cells), 0, l) }}% <small>{{ ofCells(s.holas_zostera_cells) }}</small></div>
            <div class="card__bar"><span [style.width.%]="pct(s.holas_zostera_in_potential, s.holas_zostera_cells)" [style.background]="c.holasZostera"></span></div>
          } @else {
            <div class="card__value">–</div>
          }
        </div>
        <div class="card__tile">
          <div class="card__label"><span class="swatch" [style.background]="c.holasCharophytes"></span>{{ t.subCard.holasC }}</div>
          @if (s.holas_charophyte_cells) {
            <div class="card__value">{{ fmt(pct(s.holas_charophyte_in_potential, s.holas_charophyte_cells), 0, l) }}% <small>{{ ofCells(s.holas_charophyte_cells) }}</small></div>
            <div class="card__bar"><span [style.width.%]="pct(s.holas_charophyte_in_potential, s.holas_charophyte_cells)" [style.background]="c.holasCharophytes"></span></div>
          } @else {
            <div class="card__value">–</div>
          }
        </div>
        @if (s.s2_visible_km2 !== undefined) {
          <div class="card__tile">
            <div class="card__label"><span class="swatch" [style.background]="c.s2"></span>{{ t.subCard.s2 }}</div>
            <div class="card__value">{{ fmt(s.s2_visible_km2, 0, l) }} <small>km²</small></div>
          </div>
          <div class="card__tile">
            <div class="card__label"><span class="swatch" [style.background]="c.s2"></span>{{ t.subCard.s2Photic }}</div>
            <div class="card__value">{{ fmt(pct(s.s2_visible_in_photic_km2 ?? 0, s.photic_km2), 0, l) }}%</div>
            <div class="card__bar"><span [style.width.%]="pct(s.s2_visible_in_photic_km2 ?? 0, s.photic_km2)" [style.background]="c.s2"></span></div>
          </div>
        }
      </div>
      @if (hub().length) {
        <div class="hub">
          <h4>{{ t.subCard.hub }}</h4>
          <ul>
            @for (h of hub(); track h.code) {
              <li><span class="num">{{ h.code }}</span> · <span class="num">{{ fmt(h.km2, 0, l) }}</span> km²</li>
            }
          </ul>
        </div>
      }
      <p class="note">{{ t.subTable.note }}</p>
    } @else {
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{{ t.subTable.code }}</th>
              <th class="left">{{ t.subTable.name }}</th>
              <th>{{ t.subTable.photic }}</th>
              <th>{{ t.subTable.zostera }}</th>
              <th>{{ t.subTable.rooted }}</th>
              <th>{{ t.subTable.holasZ }}</th>
              <th>{{ t.subTable.holasC }}</th>
            </tr>
          </thead>
          <tbody>
            @for (s of all(); track s.sid) {
              <tr (click)="pick()?.(s.sid)">
                <td>{{ s.code }}</td>
                <td class="txt left">{{ s.name }}</td>
                <td>{{ fmt(s.photic_km2, 0, l) }}</td>
                <td>{{ fmt(s.zostera_km2, 0, l) }}</td>
                <td>{{ fmt(s.rooted_km2, 0, l) }}</td>
                <td>{{ cells(s.holas_zostera_in_potential, s.holas_zostera_cells, l) }}</td>
                <td>{{ cells(s.holas_charophyte_in_potential, s.holas_charophyte_cells, l) }}</td>
              </tr>
            }
          </tbody>
          <tfoot>
            @let tot = total();
            <tr>
              <td></td>
              <td class="txt left">{{ t.subTable.total }}</td>
              <td>{{ fmt(tot.photic, 0, l) }}</td>
              <td>{{ fmt(tot.zostera, 0, l) }}</td>
              <td>{{ fmt(tot.rooted, 0, l) }}</td>
              <td>{{ cells(tot.zIn, tot.zCells, l) }}</td>
              <td>{{ cells(tot.cIn, tot.cCells, l) }}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p class="note">{{ t.subTable.note }}</p>
    }
  `,
  styleUrl: './popups.scss'
})
export class SubbasinsComponent {
  readonly i18n = inject(I18nService);
  private readonly data = inject(DataService);
  /** Sub-basin id from the map click; null shows the table of all sub-basins. */
  readonly sid = input<number | null>(null);
  /** Called with a sub-basin id when a table row is clicked. */
  readonly pick = input<((sid: number) => void) | null>(null);
  readonly fmt = fmt;
  readonly c = MAP_COLORS;

  readonly all = computed<SubbasinStats[]>(() => this.data.baltic()?.subbasins ?? []);
  readonly one = computed(() => {
    const sid = this.sid();
    return sid === null ? null : (this.all().find(s => s.sid === sid) ?? null);
  });
  readonly hub = computed(() =>
    Object.entries(this.one()?.zostera_by_hub ?? {})
      .filter(([, km2]) => km2 > 0)
      .map(([code, km2]) => ({ code, km2 }))
  );
  readonly total = computed(() =>
    this.all().reduce(
      (a, s) => ({
        photic: a.photic + s.photic_km2,
        zostera: a.zostera + s.zostera_km2,
        rooted: a.rooted + s.rooted_km2,
        zIn: a.zIn + s.holas_zostera_in_potential,
        zCells: a.zCells + s.holas_zostera_cells,
        cIn: a.cIn + s.holas_charophyte_in_potential,
        cCells: a.cCells + s.holas_charophyte_cells
      }),
      { photic: 0, zostera: 0, rooted: 0, zIn: 0, zCells: 0, cIn: 0, cCells: 0 }
    )
  );

  pct(part: number, whole: number): number {
    return whole ? (100 * part) / whole : 0;
  }

  ofCells(n: number): string {
    return this.i18n.t().subCard.ofCells.replace('{n}', fmt(n, 0, this.i18n.lang()));
  }

  /** Why a sub-basin has no Zostera conditions (bottom water too fresh), with its charophyte records. */
  fresh(n: number): string {
    return this.i18n.t().subCard.fresh.replace('{n}', fmt(n, 0, this.i18n.lang()));
  }

  cells(inside: number, cells: number, lang: string): string {
    return cells ? `${fmt(cells, 0, lang)} · ${fmt(this.pct(inside, cells), 0, lang)}%` : '–';
  }
}
