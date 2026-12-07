import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { LucideAngularModule, ChevronDown, ChevronUp, ArrowRight } from 'lucide-angular';
import { BreakpointService } from '@kmd/design-system';
import { I18nService } from '../../core/i18n/i18n.service';
import { AppState } from '../../core/state/app.state';
import { SITE_IDS, YEARS } from '../../core/data/data.service';
import { DATASET_COLORS, ExplorerService } from '../../core/explorer/explorer.service';
import { fmt } from '../../shared/format';

type ModuleId = 'explorer' | 'change' | 'potential' | 'carbon' | 'data';

/**
 * The Observatory's landing panel over the map (HOLAS 3 squares under the historical records): what it is, figures
 * read from the data files, the modules and how far each is built, and what the data can and cannot say.
 */
@Component({
  selector: 'app-observatory',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './observatory.component.html',
  styleUrl: './observatory.component.scss'
})
export class ObservatoryComponent {
  readonly i18n = inject(I18nService);
  readonly state = inject(AppState);
  readonly explorer = inject(ExplorerService);
  readonly bp = inject(BreakpointService);

  readonly icons = { down: ChevronDown, up: ChevronUp, go: ArrowRight };
  readonly colors = DATASET_COLORS;
  /** The intro opens on demand; phones show only the title and the figures until opened. */
  readonly open = signal(false);
  readonly modules: ModuleId[] = ['explorer', 'change', 'potential', 'carbon', 'data'];

  /** Figures from the data files (nothing typed in by hand). */
  readonly numbers = computed(() => {
    const n = this.i18n.t().obs.observatory.numbers;
    const s = this.explorer.stats();
    const l = this.i18n.lang();
    const g = s?.gbif_hist;
    const h = s?.holas2;
    const fill = (t: string, v: Record<string, string | number>) => Object.entries(v).reduce((a, [k, x]) => a.replaceAll(`{${k}}`, String(x)), t);
    return [
      { id: 'gbif', value: g ? fmt(g.records, 0, l) : '…', label: n.gbif.label, note: g ? fill(n.gbif.note, { a: g.year_min, b: g.year_max, d: g.datasets }) : '' },
      { id: 'holas3', value: h ? fmt(h.holas3_squares, 0, l) : '…', label: n.holas3.label, note: n.holas3.note },
      { id: 'holas2', value: h ? fmt(h.squares, 0, l) : '…', label: n.holas2.label, note: h ? fill(n.holas2.note, { n: fmt(h.in_holas3, 0, l) }) : '' },
      { id: 's2', value: String(SITE_IDS.length), label: n.s2.label, note: fill(n.s2.note, { a: YEARS[0], b: YEARS[YEARS.length - 1] }) }
    ];
  });

  go(m: ModuleId) {
    if (m === 'explorer') this.state.view.set('history');
    else if (m === 'change') this.state.view.set('sites');
    else if (m === 'potential') this.state.view.set('baltic');
    else if (m === 'carbon') this.state.openNumbers('budget');
    else this.state.view.set('data');
  }
}
