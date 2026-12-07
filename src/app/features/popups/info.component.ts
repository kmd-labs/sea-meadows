import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';

export type InfoKind = 'method-history' | 'method-baltic' | 'method-sites' | 'method-conditions' | 'sources';

/** Method description (per view, with HELCOM terms) or the register of sources and licences. */
@Component({
  selector: 'app-info',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let t = i18n.t();
    <div class="doc">
      @switch (kind()) {
        @case ('sources') {
          <p>{{ t.sources.intro }}</p>
          <ul class="sources">
            @for (s of t.sources.items; track s.url) {
              <li>
                <a [href]="s.url" target="_blank" rel="noopener">{{ s.label }}</a>
                <span class="lic">{{ s.licence }}</span>
              </li>
            }
          </ul>
        }
        @case ('method-history') {
          <ol>
            @for (step of t.method.historySteps; track $index) {
              <li>{{ step }}</li>
            }
          </ol>
          <p class="limits">{{ t.method.historyLimits }}</p>
        }
        @case ('method-conditions') {
          <ol>
            @for (step of t.method.conditionsSteps; track $index) {
              <li>{{ step }}</li>
            }
          </ol>
          <p class="limits">{{ t.method.conditionsLimits }}</p>
          <h3>{{ t.glossary }}</h3>
          <dl>
            @for (d of t.method.terms; track d.term) {
              <dt>{{ d.term }}</dt>
              <dd>{{ d.def }}</dd>
            }
          </dl>
        }
        @default {
          @let sites = kind() === 'method-sites';
          <ol>
            @for (step of sites ? t.method.siteSteps : t.method.balticSteps; track $index) {
              <li>{{ step }}</li>
            }
          </ol>
          <p class="limits">{{ sites ? t.method.siteLimits : t.method.balticLimits }}</p>
          @if (!sites) {
            <h3>{{ t.method.s2Title }}</h3>
            <ol>
              @for (step of t.method.s2Steps; track $index) {
                <li>{{ step }}</li>
              }
            </ol>
            <p class="limits">{{ t.method.s2Limits }}</p>
          }
          <h3>{{ t.glossary }}</h3>
          <dl>
            @for (d of t.method.terms; track d.term) {
              <dt>{{ d.term }}</dt>
              <dd>{{ d.def }}</dd>
            }
          </dl>
        }
      }
    </div>
  `,
  styleUrl: './popups.scss'
})
export class InfoComponent {
  readonly i18n = inject(I18nService);
  readonly kind = input<InfoKind>('method-baltic');
}
