import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LucideAngularModule, ChevronDown, ChevronUp, Minus, Telescope } from 'lucide-angular';
import { BreakpointService, ThemeService } from '@kmd/design-system';
import { I18nService } from '../../core/i18n/i18n.service';
import { AppState, BalticLayer } from '../../core/state/app.state';
import { DataService, SITE_IDS, YEARS } from '../../core/data/data.service';
import { siteMetrics } from '../../core/budget/site-metrics';
import { DATASET_COLORS, ExplorerService, meadowColor } from '../../core/explorer/explorer.service';
import { MAP_COLORS } from '../../core/map/map.service';
import { fmt } from '../../shared/format';

type Mode = 'expanded' | 'compact' | 'minimized';

/** One layer of the legend: its symbol, names, kind of evidence and source, and whether it can be switched off. */
interface LegendItem {
  key: string;
  label: string;
  /** a shorter name for the compact legend */
  short?: string;
  meta: string;
  sym: 'square' | 'faint' | 'frame' | 'dash' | 'line';
  toggle: { id: BalticLayer; on: boolean } | null;
  /** listed only in the expanded legend */
  fullOnly?: boolean;
}

/**
 * The Observatory's panel over the map (the HOLAS 3 squares, in the meadows' green). Three states: expanded (the
 * introduction, the figures, the legend with sources and periods, the limits), compact (title, figures, legend) and
 * minimized (one small button, the map free). The figures are grouped by kind of evidence, each in its own unit, so
 * that records, assessment squares and satellite frames are never read as comparable quantities.
 */
@Component({
  selector: 'app-observatory',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-min]': "mode() === 'minimized'", '[class.is-open]': "mode() === 'expanded'" },
  templateUrl: './observatory.component.html',
  styleUrl: './observatory.component.scss'
})
export class ObservatoryComponent {
  readonly i18n = inject(I18nService);
  readonly state = inject(AppState);
  private readonly data = inject(DataService);
  readonly explorer = inject(ExplorerService);
  readonly bp = inject(BreakpointService);
  private readonly theme = inject(ThemeService);

  readonly icons = { down: ChevronDown, up: ChevronUp, min: Minus, scope: Telescope };
  readonly mode = this.state.obsPanel;
  /** The meadows' colour on this map (green, as in the introduction), the one the legend shows. */
  readonly meadow = computed(() => meadowColor(this.theme.mode() === 'dark'));
  readonly holas2Color = DATASET_COLORS.holas2 ?? '#7b61c9';
  readonly frameColor = MAP_COLORS.frame;

  setMode(m: Mode) {
    this.mode.set(m);
  }

  private fill(t: string, v: Record<string, string | number>) {
    return Object.entries(v).reduce((a, [k, x]) => a.replaceAll(`{${k}}`, String(x)), t);
  }

  /** The figures, from the data files (nothing typed in by hand), by kind of evidence. */
  readonly evidence = computed(() => {
    const n = this.i18n.t().obs.observatory.numbers;
    const s = this.explorer.stats();
    const l = this.i18n.lang();
    const g = s?.gbif_hist;
    const h = s?.holas2;
    // the two assessments on one axis (both count the same 5 km squares): shared, then only in one of them
    const max = h ? Math.max(h.holas3_squares, h.squares) : 1;
    const bar = (shared: number, only: number) => ({ shared: (100 * shared) / max, only: (100 * only) / max });
    return {
      records: { value: g ? fmt(g.records, 0, l) : '…', note: g ? this.fill(n.records.note, { a: g.year_min, b: g.year_max, d: g.datasets }) : '' },
      assessment: h
        ? {
            rows: [
              { id: 'holas3', label: n.assessment.holas3, value: fmt(h.holas3_squares, 0, l), bar: bar(h.in_holas3, h.holas3_only), only: n.assessment.only3, onlyN: fmt(h.holas3_only, 0, l) },
              { id: 'holas2', label: n.assessment.holas2, value: fmt(h.squares, 0, l), bar: bar(h.in_holas3, h.holas2_only), only: n.assessment.only2, onlyN: fmt(h.holas2_only, 0, l) }
            ],
            shared: fmt(h.in_holas3, 0, l)
          }
        : null,
      satellite: { value: String(SITE_IDS.length), note: this.fill(n.satellite.note, { a: YEARS[0], b: YEARS[YEARS.length - 1] }), estimate: this.satelliteEstimate() }
    };
  });

  /** Submerged vegetation in all frames, summed over the frames' means of reliable years: a satellite estimate with its
   * threshold range, never meadow area. Null until every frame's data are in. */
  private satelliteEstimate(): string | null {
    const sites = this.data.sites();
    const v = this.data.validation();
    if (!v || SITE_IDS.some(id => !sites[id] || !v.sites[id])) return null;
    const m = SITE_IDS.map(id => siteMetrics(sites[id]!, v.sites[id]!));
    const sum = (f: (x: (typeof m)[number]) => number) => m.reduce((a, x) => a + f(x), 0);
    const l = this.i18n.lang();
    const r = (x: number) => fmt(Math.round(x / 10) * 10, 0, l);
    return this.fill(this.i18n.t().obs.observatory.numbers.satellite.estimate, { ha: r(sum(x => x.meanHa)), lo: r(sum(x => x.meanLo)), hi: r(sum(x => x.meanHi)), n: SITE_IDS.length });
  }

  /** Every layer drawn on this map; the borders and the frames can be switched off from here. */
  readonly layers = computed<LegendItem[]>(() => {
    const t = this.i18n.t().obs.observatory.legend;
    const on = this.state.balticLayers();
    const toggle = (id: BalticLayer) => ({ id, on: on[id] });
    return [
      { key: 'holas3', label: t.holas3, meta: t.meta.holas3, sym: 'square', toggle: null },
      { key: 'holas3Doubt', label: t.holas3Doubt, short: t.holas3DoubtShort, meta: t.meta.holas3Doubt, sym: 'faint', toggle: null },
      { key: 'frames', label: t.frames, meta: t.meta.frames, sym: 'frame', toggle: toggle('frames') },
      // labelled on the map itself, so listed only in the expanded legend
      { key: 'limit', label: t.limit, meta: t.meta.limit, sym: 'line', toggle: null, fullOnly: true }
    ];
  });

  toggleLayer(id: BalticLayer, on: boolean) {
    this.state.toggleBaltic(id, on);
  }

  toggleAria(label: string) {
    return this.i18n.t().obs.observatory.legend.toggle.replace('{layer}', label);
  }
}
