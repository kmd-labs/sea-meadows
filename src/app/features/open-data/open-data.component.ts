import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { LucideAngularModule, Download, ExternalLink, MapPin, Info, RotateCcw } from 'lucide-angular';
import { DropdownComponent, DropdownOption } from '@kmd/design-system';
import { I18nService } from '../../core/i18n/i18n.service';
import { AppState } from '../../core/state/app.state';
import { assetUrl } from '../../core/data/data.service';
import { Category, DATASETS, Dataset, Download as Dl, Group, Region } from '../../core/registry/datasets';
import { DATASET_COLORS, ExplorerService } from '../../core/explorer/explorer.service';
import { FeatureCollection, centerOf } from '../../core/explorer/renderers';
import { ObsPopups } from '../explorer/obs-popups.service';

type Period = 'before2000' | 'from2000' | 'undated';
const ALL = 'all' as const;

/**
 * Open data: every dataset of the registry with its metadata, filterable by source, kind of evidence, area and time;
 * local files as GeoJSON (and CSV made in the browser from them), official downloads where the provider distributes
 * the data, and the method and attribution, always on the page.
 */
@Component({
  selector: 'app-open-data',
  standalone: true,
  imports: [LucideAngularModule, DropdownComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './open-data.component.html',
  styleUrl: './open-data.component.scss'
})
export class OpenDataComponent {
  readonly i18n = inject(I18nService);
  readonly explorer = inject(ExplorerService);
  private readonly state = inject(AppState);
  private readonly popups = inject(ObsPopups);

  readonly icons = { dl: Download, ext: ExternalLink, pin: MapPin, info: Info, reset: RotateCcw };
  readonly colors = DATASET_COLORS;
  readonly assetUrl = assetUrl;

  readonly group = signal<Group | typeof ALL>(ALL);
  readonly category = signal<Category | typeof ALL>(ALL);
  readonly region = signal<Region | typeof ALL>(ALL);
  readonly period = signal<Period | typeof ALL>(ALL);
  readonly busy = signal<string | null>(null);

  readonly groupOptions = computed<DropdownOption<Group | typeof ALL>[]>(() => {
    const o = this.i18n.t().obs;
    return [{ value: ALL, label: o.data.filters.all }, ...(['historical', 'regional', 'field', 'habitat', 'other'] as Group[]).map(g => ({ value: g, label: o.groups[g] }))];
  });
  readonly categoryOptions = computed<DropdownOption<Category | typeof ALL>[]>(() => {
    const o = this.i18n.t().obs;
    const cats = [...new Set(DATASETS.map(d => d.category))];
    return [{ value: ALL, label: o.data.filters.all }, ...cats.map(c => ({ value: c, label: o.categories[c] }))];
  });
  readonly regionOptions = computed<DropdownOption<Region | typeof ALL>[]>(() => {
    const o = this.i18n.t().obs;
    return [{ value: ALL, label: o.data.filters.all }, ...(['baltic', 'kattegat', 'denmark', 'germany', 'europe'] as Region[]).map(r => ({ value: r, label: o.regions[r] }))];
  });
  readonly periodOptions = computed<DropdownOption<Period | typeof ALL>[]>(() => {
    const o = this.i18n.t().obs.data;
    return [
      { value: ALL, label: o.filters.all },
      { value: 'before2000', label: o.periods.before2000 },
      { value: 'from2000', label: o.periods.from2000 },
      { value: 'undated', label: o.periods.undated }
    ];
  });

  readonly list = computed(() =>
    DATASETS.filter(d => {
      const g = this.group();
      const c = this.category();
      const r = this.region();
      const p = this.period();
      if (g !== ALL && d.group !== g) return false;
      if (c !== ALL && d.category !== c) return false;
      if (r !== ALL && !d.regions.includes(r)) return false;
      if (p === 'undated' && d.years) return false;
      if (p === 'before2000' && !(d.years && d.years[0] < 2000)) return false;
      if (p === 'from2000' && !(d.years && d.years[1] >= 2000)) return false;
      return true;
    })
  );

  readonly filtered = computed(() => this.group() !== ALL || this.category() !== ALL || this.region() !== ALL || this.period() !== ALL);

  reset() {
    this.group.set(ALL);
    this.category.set(ALL);
    this.region.set(ALL);
    this.period.set(ALL);
  }

  count() {
    return this.i18n.t().obs.data.count.replace('{n}', String(this.list().length)).replace('{m}', String(DATASETS.length));
  }

  formatLabel(dl: Dl) {
    return { geojson: 'GeoJSON', csv: 'CSV', geotiff: 'GeoTIFF', zip: 'ZIP', json: 'JSON' }[dl.format];
  }

  about(d: Dataset) {
    this.popups.about(d.id);
  }

  /** Shows the dataset on the right of the divider in the explorer. */
  viewOnMap(d: Dataset) {
    this.explorer.setSide(1, d.id);
    this.state.view.set('history');
  }

  /** A CSV made in the browser from the published GeoJSON: lon/lat (point or square centre), then every property. */
  async csv(d: Dataset, dl: Dl) {
    this.busy.set(d.id);
    try {
      const fc = await this.explorer.json<FeatureCollection & { datasets?: { title: string; doi?: string; licence?: string }[] }>(dl.url);
      const keys = [...new Set(fc.features.flatMap(f => Object.keys(f.properties)))];
      const point = fc.features[0]?.geometry.type === 'Point';
      const extra = fc.datasets ? ['dataset_title', 'dataset_doi'] : [];
      const head = [point ? 'lon' : 'centre_lon', point ? 'lat' : 'centre_lat', ...keys, ...extra];
      const esc = (v: unknown) => {
        if (v === null || v === undefined) return '';
        const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
        return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
      };
      const rows = fc.features.map(f => {
        const [x, y] = centerOf(f);
        const ds = typeof f.properties['ds'] === 'number' ? fc.datasets?.[f.properties['ds']] : undefined;
        const more = fc.datasets ? [ds?.title ?? '', ds?.doi ? `https://doi.org/${ds.doi}` : ''] : [];
        return [x.toFixed(5), y.toFixed(5), ...keys.map(k => f.properties[k]), ...more].map(esc).join(',');
      });
      const blob = new Blob([[head.join(','), ...rows].join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `sea-meadows_${d.id}.csv`;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } finally {
      this.busy.set(null);
    }
  }
}
