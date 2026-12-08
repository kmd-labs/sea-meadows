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
          <!-- each source a card that opens it: its name, its licence or citation, and where it lives -->
          <ul class="src-cards">
            @for (s of t.sources.items; track s.url) {
              <li>
                <a class="src-card" [href]="s.url" target="_blank" rel="noopener">
                  <span class="src-card__title">{{ s.label }}</span>
                  <span class="src-card__lic">{{ s.licence }}</span>
                  <span class="src-card__host">{{ host(s.url) }} ↗</span>
                </a>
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

  /** The site a source lives on, e.g. metadata.helcom.fi. */
  host(url: string) {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  }
}
