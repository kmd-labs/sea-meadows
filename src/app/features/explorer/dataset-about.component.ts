import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { LucideAngularModule, ExternalLink } from 'lucide-angular';
import { I18nService } from '../../core/i18n/i18n.service';
import { DATASET, DatasetId } from '../../core/registry/datasets';
import { DATASET_COLORS, ExplorerService } from '../../core/explorer/explorer.service';
import { DatasetText } from '../../core/i18n/obs.types';

/** "About this dataset": what one feature stands for, the registry's metadata, and expandable notes on origin, method and limits. */
@Component({
  selector: 'app-dataset-about',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let o = i18n.t().obs;
    @let d = D();
    @let tx = o.datasets[id()];
    @let f = o.fields;
    <div class="about">
      <p class="lead">
        <i class="sw" [attr.data-kind]="explorer.available(id()) ? d.render.kind : 'pending'" [style.--sw]="color()"></i>
        <span class="cat" [attr.data-cat]="d.category">{{ o.categories[d.category] }}</span>
        @if (!explorer.available(id())) { <span class="cat cat--pending">{{ o.status.pending }}</span> }
      </p>
      <p class="represents">{{ tx.represents }}</p>
      <p class="dim small">{{ o.categoryNotes[d.category] }}</p>

      <dl class="meta">
        <div><dt>{{ f.title }}</dt><dd>“{{ d.title }}”</dd></div>
        <div><dt>{{ f.publisher }}</dt><dd>{{ d.publisher }}</dd></div>
        <div><dt>{{ f.type }}</dt><dd>{{ tx.type }}</dd></div>
        <div><dt>{{ f.taxon }}</dt><dd>{{ d.taxon }}</dd></div>
        <div><dt>{{ f.assessmentPeriod }}</dt><dd>{{ d.assessmentPeriod ?? '—' }}</dd></div>
        <div><dt>{{ f.observationPeriod }}</dt><dd>{{ d.observationPeriod ?? f.notStated }}</dd></div>
        <div><dt>{{ f.coverage }}</dt><dd>{{ tx.coverage }}</dd></div>
        <div><dt>{{ f.resolution }}</dt><dd>{{ d.resolution ?? f.notStated }}</dd></div>
        <div><dt>{{ f.geometry }}</dt><dd>{{ o.geometry[d.geometry] }}</dd></div>
        <div><dt>{{ f.published }}</dt><dd class="num">{{ d.published ?? f.notStated }}</dd></div>
        <div><dt>{{ f.retrieved }}</dt><dd class="num">{{ d.retrieved }}</dd></div>
        <div><dt>{{ f.licence }}</dt><dd>
          @if (d.licenceUrl) { <a [href]="d.licenceUrl" target="_blank" rel="noopener">{{ d.licence }}</a> } @else { {{ d.licence }} }
        </dd></div>
        <div class="wide"><dt>{{ f.attribution }}</dt><dd>{{ d.attribution }}</dd></div>
        @if (d.pipeline) { <div class="wide"><dt>{{ f.pipeline }}</dt><dd><code>{{ d.pipeline }}</code></dd></div> }
        <div class="wide"><dt>{{ f.id }}</dt><dd><code>{{ d.id }}</code></dd></div>
      </dl>

      <p class="links">
        <a [href]="d.sourceUrl" target="_blank" rel="noopener">{{ f.source }}<lucide-icon [img]="icons.link" [size]="12" aria-hidden="true"></lucide-icon></a>
        @if (d.metadataUrl) {
          <a [href]="d.metadataUrl" target="_blank" rel="noopener">{{ f.metadata }}<lucide-icon [img]="icons.link" [size]="12" aria-hidden="true"></lucide-icon></a>
        }
      </p>

      @for (s of sections; track s) {
        <details class="det" [open]="s === 'biases'">
          <summary>{{ o.about.sections[s] }}</summary>
          <p>{{ tx.about[s] }}</p>
        </details>
      }

      @if (legend(); as src) {
        <details class="det">
          <summary>{{ o.about.legend }}</summary>
          <img class="legend-img" [src]="src" [alt]="o.about.legend + ': ' + tx.name" loading="lazy" />
        </details>
      }
      <p class="note">{{ o.note }}</p>
    </div>
  `,
  styleUrl: './dataset-about.component.scss'
})
export class DatasetAboutComponent {
  readonly i18n = inject(I18nService);
  readonly explorer = inject(ExplorerService);
  readonly id = input.required<DatasetId>();
  readonly D = computed(() => DATASET[this.id()]);
  readonly icons = { link: ExternalLink };
  readonly sections: (keyof DatasetText['about'])[] = ['origin', 'collection', 'processing', 'temporal', 'spatial', 'biases', 'quality', 'licence'];

  readonly color = computed(() => DATASET_COLORS[this.id()] ?? null);

  /** EMODnet's own legend, for the layers it styles. */
  readonly legend = computed(() => {
    const r = this.D().render;
    if (r.kind !== 'wms') return null;
    const layer = r.legendImage ?? r.legend[0];
    if (!layer) return null;
    const p = new URLSearchParams({ SERVICE: 'WMS', VERSION: '1.3.0', REQUEST: 'GetLegendGraphic', FORMAT: 'image/png', LAYER: layer, LEGEND_OPTIONS: 'fontAntiAliasing:true' });
    return `${r.url}?${p}`;
  });
}
