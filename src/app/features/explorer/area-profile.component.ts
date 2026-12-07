import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { LucideAngularModule, Info, ZoomIn, ExternalLink } from 'lucide-angular';
import { TooltipDirective } from '@kmd/design-system';
import { I18nService } from '../../core/i18n/i18n.service';
import { DATASET, DatasetId } from '../../core/registry/datasets';
import { Cluster, Feature } from '../../core/explorer/renderers';
import { DATASET_COLORS, EOV_MAX, ExplorerService, Hit, PROFILE_IDS, PROFILE_KM, ProfileEntry } from '../../core/explorer/explorer.service';
import { fmt } from '../../shared/format';

interface GbifDataset {
  key: string;
  title: string;
  publisher: string;
  licence: string;
  doi?: string;
}

/**
 * What was clicked, and what every dataset says about that place: local files are searched in the browser, EMODnet
 * layers are asked over the network. An empty answer is said as "nothing in this dataset", never as absence.
 */
@Component({
  selector: 'app-area-profile',
  standalone: true,
  imports: [LucideAngularModule, TooltipDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './area-profile.component.html',
  styleUrl: './area-profile.component.scss'
})
export class AreaProfileComponent implements OnInit {
  readonly i18n = inject(I18nService);
  private readonly explorer = inject(ExplorerService);

  readonly lng = input.required<number>();
  readonly lat = input.required<number>();
  readonly hits = input<Hit[]>([]);
  readonly openAbout = input<(id: DatasetId) => void>(() => undefined);
  readonly openSubbasin = input<(sid: number) => void>(() => undefined);
  readonly zoom = input<(c: Cluster) => void>(() => undefined);

  readonly icons = { info: Info, zoom: ZoomIn, link: ExternalLink };
  readonly ids = PROFILE_IDS;
  readonly D = DATASET;
  readonly km = PROFILE_KM;
  readonly eovMax = EOV_MAX;
  readonly colors = DATASET_COLORS;
  readonly entries = signal<Partial<Record<DatasetId, ProfileEntry>>>({});
  readonly subbasin = signal<{ sid: number; name: string; code: string } | null | undefined>(undefined);
  readonly datasets = signal<GbifDataset[]>([]);

  readonly coords = computed(() => {
    const l = this.i18n.lang();
    return `${fmt(this.lat(), 4, l)}° N, ${fmt(this.lng(), 4, l)}° E`;
  });

  ngOnInit() {
    const p = this.explorer.profile(this.lng(), this.lat());
    for (const id of PROFILE_IDS) p[id].then(e => this.entries.update(v => ({ ...v, [id]: e })));
    this.explorer.subbasinAt(this.lng(), this.lat()).then(s => this.subbasin.set(s));
    this.explorer
      .json<{ datasets?: GbifDataset[] }>(DATASET['gbif-hist'].downloads[0].url)
      .then(fc => this.datasets.set(fc.datasets ?? []))
      .catch(() => undefined);
  }

  /** Newest first, at most `n`. */
  latest(fs: Feature[], n = 4) {
    return [...fs].sort((a, b) => Number(b.properties['year'] ?? 0) - Number(a.properties['year'] ?? 0)).slice(0, n);
  }

  years(fs: Feature[]) {
    const ys = fs.map(f => Number(f.properties['year'])).filter(Number.isFinite);
    if (!ys.length) return '';
    const a = Math.min(...ys);
    const b = Math.max(...ys);
    return a === b ? String(a) : `${a}–${b}`;
  }

  datasetOf(f: Feature): GbifDataset | null {
    const i = f.properties['ds'];
    return typeof i === 'number' ? (this.datasets()[i] ?? null) : null;
  }

  basis(b: string | undefined) {
    const m = this.i18n.t().obs.panel.basis;
    return b ? (m[b] ?? b.toLowerCase().replace(/_/g, ' ')) : '';
  }

  uncertainty(f: Feature) {
    const u = f.properties['unc'];
    const l = this.i18n.lang();
    return typeof u === 'number' ? (u >= 1000 ? `${fmt(u / 1000, 1, l)} km` : `${fmt(u, 0, l)} m`) : this.i18n.t().obs.fields.notStated;
  }

  gbifUrl(f: Feature) {
    return `https://www.gbif.org/occurrence/${f.properties['key']}`;
  }

  fill(s: string, vars: Record<string, string | number>) {
    return Object.entries(vars).reduce((a, [k, v]) => a.replaceAll(`{${k}}`, String(v)), s);
  }

  confLabel(v: number) {
    return this.i18n.t().obs.panel.confidence[String(v) as '1' | '2' | '3'];
  }

  /** Counts of a property among EMODnet records, e.g. "Zostera beds: present (3)". */
  tally(rows: Record<string, any>[]) {
    const m = new Map<string, number>();
    for (const r of rows) {
      const k = [r['seabedtype'], r['seabedstat']].map(s => String(s ?? '').trim()).filter(Boolean).join(': ');
      m.set(k || '—', (m.get(k || '—') ?? 0) + 1);
    }
    return [...m.entries()].map(([k, n]) => `${k} (${n})`).join(', ');
  }
}
