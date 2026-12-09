import { ChangeDetectionStrategy, Component, ElementRef, computed, inject } from '@angular/core';
import { LucideAngularModule, ExternalLink } from 'lucide-angular';
import { I18nService } from '../../core/i18n/i18n.service';
import { DATASETS, DatasetId } from '../../core/registry/datasets';
import { EvidenceKind } from '../../core/i18n/methods.types';

/**
 * The kind of information each dataset is, for the reader: observed evidence (records, surveys, monitoring, also when
 * generalised to squares), interpretation (inferred from evidence: the satellite classification), or modelled /
 * potential distribution (models of habitat or environment). Mixed cases carry a note in the dictionary (kindNotes).
 */
export const EVIDENCE_KIND: Record<DatasetId, EvidenceKind> = {
  'gbif-hist': 'observed',
  'gbif-hist-grid': 'observed',
  holas2: 'observed',
  holas3: 'observed',
  novana: 'observed',
  'emodnet-eov': 'observed',
  'emodnet-hub': 'observed',
  'emodnet-eusm': 'modelled',
  'emodnet-eusm-conf': 'modelled',
  'gbif-noltei': 'observed',
  's2-sites': 'interpretation',
  potential: 'modelled',
  'conditions-grid': 'modelled',
  'helcom-predictors': 'modelled'
};

const KIND_ORDER: EvidenceKind[] = ['observed', 'interpretation', 'modelled'];

/**
 * Data & methods: a page over the dimmed map, like the figures and the open data. It states what the site is and is
 * not, keeps the three kinds of information apart, gives the provenance of every layer (from the registry, with
 * "not documented" where a field is missing), the limitations, what is measured here against what the literature
 * documents, the evidence standard for restoration, and the references.
 */
@Component({
  selector: 'app-methods',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './methods.component.html',
  styleUrl: './methods.component.scss'
})
export class MethodsComponent {
  readonly i18n = inject(I18nService);
  private readonly host = inject(ElementRef);
  readonly icons = { ext: ExternalLink };
  readonly kinds = KIND_ORDER;

  /** Every dataset of the registry as a row of the provenance table, grouped by kind of information. */
  readonly rows = computed(() => {
    const t = this.i18n.t();
    const o = t.obs;
    const m = t.methods;
    const nd = m.layers.notDocumented;
    const rows = DATASETS.map(d => {
      const tx = o.datasets[d.id];
      return {
        id: d.id as string,
        name: tx.name,
        kind: EVIDENCE_KIND[d.id],
        kindNote: m.layers.kindNotes[d.id] ?? null,
        producer: d.publisher || nd,
        period: [d.observationPeriod, d.assessmentPeriod ? `${o.fields.assessmentPeriod}: ${d.assessmentPeriod}` : null].filter(Boolean).join(' · ') || nd,
        coverage: tx.coverage || nd,
        resolution: d.resolution ?? (tx.about.spatial || nd),
        processing: tx.about.processing || nd,
        limits: tx.about.biases || nd,
        retrieved: d.retrieved || nd,
        represents: tx.represents,
        url: d.metadataUrl ?? d.sourceUrl
      };
    });
    const extra = m.layers.extra.map((x, i) => ({ id: `extra-${i}`, name: x.name, kind: x.kind, kindNote: null, producer: x.producer, period: x.period, coverage: x.coverage, resolution: x.resolution, processing: x.processing, limits: x.limits, retrieved: '', represents: '', url: null as string | null }));
    return KIND_ORDER.map(k => ({ kind: k, rows: [...rows, ...extra].filter(r => r.kind === k) }));
  });

  /** The datasets as references: publisher, year, title, provider's record, date accessed. */
  readonly dataRefs = computed(() =>
    DATASETS.map(d => ({
      who: d.publisher,
      year: d.published ?? this.i18n.t().methods.layers.notDocumented,
      title: d.title,
      url: d.metadataUrl ?? d.sourceUrl,
      accessed: d.retrieved,
      supports: this.i18n.t().obs.datasets[d.id].name
    }))
  );

  go(id: string) {
    const el = (this.host.nativeElement as HTMLElement).querySelector(`#m-${id}`) as HTMLElement | null;
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  doiUrl(doi: string) {
    return `https://doi.org/${doi}`;
  }
}
