import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { BreakpointService } from '@kmd/design-system';
import { I18nService } from '../core/i18n/i18n.service';
import { PrimerSlide } from '../core/i18n/i18n.types';
import { fmt } from '../shared/format';

/** A photo of the introduction, from Wikimedia Commons: public domain, CC0, CC BY or CC BY-SA, with its credit shown. */
export interface IntroPhoto {
  src: string;
  by: string;
  /** null: public domain (the words come from the dictionary) */
  license: string | null;
  page: string;
  /** where the crop centres (object-position) */
  pos: string;
  /** a larger copy, for the story's full-screen cover */
  wide?: string;
  /** pixel size of the larger copy, so the browser reserves its box before it loads */
  wideSize?: [number, number];
  /** a drawing shown whole (not cropped), a little taller, on a mat of its paper's colour; credited as a plate */
  mat?: string;
}

export const PHOTOS: Partial<Record<PrimerSlide['id'], IntroPhoto>> = {
  cover: {
    src: 'assets/img/intro/meadow-kiel-fjord.webp',
    // the original is 1352 px wide; it is not enlarged for the full-screen cover
    wide: 'assets/img/intro/meadow-kiel-fjord-wide.webp',
    wideSize: [1352, 947],
    by: 'Genet',
    license: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Seaweed-field_-_(Zostera_marina)_at_Baltic_Sea.jpg',
    pos: '50% 60%'
  },
  curio1: {
    src: 'assets/img/intro/laeso-roof.webp',
    by: 'Tomasz Sienicki',
    license: 'CC BY 3.0',
    page: 'https://commons.wikimedia.org/wiki/File:Tangtag_paa_Laesoe_2011_ubt-032.JPG',
    pos: '50% 55%'
  },
  // Flora Danica, fasc. 1, tab. 15 (1761), Royal Danish Library; the library's scale-bar label is painted over
  what: {
    src: 'assets/img/intro/zostera-flora-danica.webp',
    by: 'Flora Danica, tab. 15 (1761)',
    license: null,
    page: 'https://commons.wikimedia.org/wiki/File:Flora_Danica_Hft_01_Tab_0015.tif',
    pos: '50% 50%',
    mat: '#e2dac2'
  },
  chara: {
    src: 'assets/img/intro/tolypella-puck-bay.webp',
    by: 'Dawid Juszczak',
    license: 'CC BY 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Tolypella_nidifica_-_Dawid_Juszczak_-_665321519.jpeg',
    pos: '50% 40%'
  },
  why: {
    src: 'assets/img/intro/pipefish-lubeck-bay.webp',
    by: 'Lars Behnke',
    license: 'CC BY-SA 2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Syngnathus_rostellatus_(Kleine_Seenadel,_lesser_pipefish)_(28765189446).jpg',
    pos: '60% 50%'
  },
  pressures: {
    src: 'assets/img/intro/bloom-landsat.webp',
    by: 'NASA Earth Observatory (Michala Garrison)',
    license: null,
    page: 'https://commons.wikimedia.org/wiki/File:Brilliant_Bloom_in_the_Baltic_Sea_(154581_-_bloom_zoom_oli2_20250720_lrg).jpg',
    pos: '50% 50%'
  }
};

/** Median bottom salinity down to 10 m (PSU) by HELCOM sub-basin, from the HELCOM salinity layer (baltic_model.py). */
const SALINITY = [24.4, 16.7, 8.9, 7.3, 6.7, 6.2, 5.1, 3.9, 3.8, 2.3];
/** Secchi depths (m) of the two cross-sections. */
const SECCHI = [6, 3];

const SAV = '#00b894';
const THEN = '#3b7de0';
const FRESH = '#d9a441';

/**
 * The picture at the top of a card of the introduction: a photo with its caption and credit, or a small chart drawn
 * from the figures the card cites (the light a meadow needs, the salinity gradient, the depth limit then and now, Puck
 * Bay's meadows over time). Charts use the map's colours: seagrass green, the blue of the old records, amber for water
 * too fresh. Text in them wears the theme's text colours, so both looks read.
 */
@Component({
  selector: 'app-intro-figure',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // on a phone the charts are drawn with larger type (a chart 520 units wide shrinks to about 340 px)
  host: { '[class.compact]': 'compact()' },
  template: `
    @let f = i18n.t().primer.figures;
    @if (photo(); as ph) {
      <figure class="fig fig--photo">
        <img
          [src]="ph.src"
          [alt]="ph.alt"
          [class.mat]="!!ph.mat"
          [style.background]="ph.mat ?? null"
          [style.object-position]="ph.pos"
          loading="lazy"
          decoding="async" />
        <figcaption>
          {{ ph.caption }}
          <a [href]="ph.page" target="_blank" rel="noopener">{{ ph.mat ? f.plateBy : f.photoBy }} {{ ph.by }}, {{ ph.license }}</a>
        </figcaption>
      </figure>
    } @else if (id() === 'needs') {
      @let c = needs();
      <figure class="fig fig--chart">
        <svg [attr.viewBox]="'0 0 520 ' + (c[0].top + 160)" role="img" [attr.aria-label]="f.needs.aria">
          <defs>
            @for (p of c; track $index) {
              <linearGradient [attr.id]="'sun' + $index" x1="0" y1="0" x2="0" y2="1">
                @for (s of p.stops; track $index) {
                  <stop class="light" [attr.offset]="s.o" [attr.stop-opacity]="s.a" />
                }
              </linearGradient>
            }
          </defs>
          @for (p of c; track $index) {
            <text class="t-head" [attr.x]="p.x0" [attr.y]="p.top - 22">{{ p.title }}</text>
            <text class="t-note" [attr.x]="p.x0" [attr.y]="p.top - 8">{{ p.secchi }}</text>
            <rect class="water" [attr.x]="p.x0" [attr.y]="p.top" [attr.width]="p.w" height="150" rx="6" />
            <rect [attr.x]="p.x0" [attr.y]="p.top" [attr.width]="p.w" height="150" rx="6" [attr.fill]="'url(#sun' + $index + ')'" />
            <path class="bed" [attr.d]="p.bed" />
            @for (b of p.blades; track $index) {
              <path class="blade" [attr.d]="b" [attr.stroke]="sav" />
            }
            <line class="limit" [attr.x1]="p.x0" [attr.x2]="p.x0 + p.w" [attr.y1]="p.limitY" [attr.y2]="p.limitY" />
            <text class="t-limit" [attr.x]="p.x0 + p.w - 6" [attr.y]="p.limitY - 5">{{ p.limit }}</text>
          }
        </svg>
        <figcaption>{{ f.needs.caption }}</figcaption>
      </figure>
    } @else if (id() === 'north') {
      @let c = north();
      <figure class="fig fig--chart">
        <svg [attr.viewBox]="'0 0 520 ' + c.h" role="img" [attr.aria-label]="f.north.aria">
          <rect class="band" [attr.x]="c.band[0]" [attr.y]="c.top - 4" [attr.width]="c.band[1] - c.band[0]" [attr.height]="c.h - c.top + 4" />
          <text class="t-band" [attr.x]="(c.band[0] + c.band[1]) / 2" [attr.y]="c.top - 9">{{ f.north.band }}</text>
          @for (r of c.rows; track r.label) {
            <text class="t-label" [attr.x]="c.x0 - 6" [attr.y]="r.y + c.bar / 2 + 4">{{ r.label }}</text>
            <rect [attr.x]="c.x0" [attr.y]="r.y" [attr.width]="r.w" [attr.height]="c.bar" rx="2" [attr.fill]="r.color" />
            <text class="t-value" [attr.x]="c.x0 + r.w + 5" [attr.y]="r.y + c.bar / 2 + 4">{{ r.value }}</text>
          }
        </svg>
        <figcaption>{{ f.north.caption }}</figcaption>
      </figure>
    } @else if (id() === 'loss') {
      @let c = loss();
      <figure class="fig fig--chart">
        <svg viewBox="0 0 520 178" role="img" [attr.aria-label]="f.loss.aria">
          @for (g of c.grid; track g.label) {
            <line class="grid" x1="120" x2="420" [attr.y1]="g.y" [attr.y2]="g.y" />
            <text class="t-tick" x="112" [attr.y]="g.y + 3.5">{{ g.label }}</text>
          }
          <path class="surface" d="M120,30 q10,-4 20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0" />
          @for (b of c.bars; track b.label) {
            <text class="t-head" [attr.x]="b.x + 35" y="18" text-anchor="middle">{{ b.label }}</text>
            <rect [attr.x]="b.x" y="31" width="70" [attr.height]="b.h" rx="3" [attr.fill]="b.color" [attr.fill-opacity]="b.alpha" />
            @if (b.whisker; as w) {
              <line class="whisker" [attr.x1]="b.x + 35" [attr.x2]="b.x + 35" [attr.y1]="w[0]" [attr.y2]="w[1]" />
              <line class="whisker" [attr.x1]="b.x + 27" [attr.x2]="b.x + 43" [attr.y1]="w[0]" [attr.y2]="w[0]" />
              <line class="whisker" [attr.x1]="b.x + 27" [attr.x2]="b.x + 43" [attr.y1]="w[1]" [attr.y2]="w[1]" />
            }
            <text class="t-value" [attr.x]="b.x + 80" [attr.y]="b.labelY">{{ b.value }}</text>
          }
        </svg>
        <figcaption>{{ f.loss.caption }}</figcaption>
      </figure>
    } @else if (id() === 'recovery') {
      @let c = recovery();
      <figure class="fig fig--chart">
        <svg viewBox="0 0 520 172" role="img" [attr.aria-label]="f.recovery.aria">
          <line class="axis" x1="110" x2="410" y1="140" y2="140" />
          @for (b of c; track b.label) {
            <!-- dashed: the source says "most of the seabed", not a figure -->
            <rect
              [attr.x]="b.x - 32"
              [attr.y]="b.y"
              width="64"
              [attr.height]="140 - b.y"
              rx="3"
              [attr.fill]="b.color"
              [attr.fill-opacity]="b.alpha"
              [attr.stroke]="b.open ? b.color : null"
              [attr.stroke-dasharray]="b.open ? '5 4' : null" />
            <text class="t-value" [attr.x]="b.x" [attr.y]="b.y - 6" text-anchor="middle">{{ b.value }}</text>
            <text class="t-tick" [attr.x]="b.x" y="157" style="text-anchor: middle">{{ b.label }}</text>
          }
        </svg>
        <figcaption>{{ f.recovery.caption }}</figcaption>
      </figure>
    }
  `,
  styles: `
    :host {
      display: block;
    }

    .fig {
      margin: 0 0 14px;
    }

    .fig--photo img {
      display: block;
      width: 100%;
      height: var(--fig-h, 160px);
      object-fit: cover;
      border-radius: 12px;
      background: var(--color-surface-muted, rgba(127, 127, 127, 0.15));
    }

    /* a botanical plate: whole, on its own paper, a little taller than the photos */
    .fig--photo img.mat {
      height: calc(var(--fig-h, 160px) * 1.4);
      padding: 6px 10px;
      box-sizing: border-box;
      object-fit: contain;
    }

    .fig--chart svg {
      display: block;
      width: 100%;
      height: auto;
      max-height: var(--fig-chart-h, 190px);
      overflow: visible;
    }

    figcaption {
      margin-top: 6px;
      font-size: 11.5px;
      line-height: 1.45;
      color: var(--color-text-dim);

      /* a long credit wraps on narrow screens instead of widening the page */
      a {
        color: inherit;
        text-decoration: underline;
        text-decoration-color: var(--color-line-strong);
        text-underline-offset: 2px;
      }

      a:hover {
        color: var(--color-text-bright);
      }
    }

    text {
      font-family: var(--font-family);
    }

    .t-head {
      font-size: 12px;
      font-weight: 600;
      fill: var(--color-text-bright);
    }

    .t-note,
    .t-label,
    .t-tick {
      font-size: 11.5px;
      fill: var(--color-text-desc);
    }

    .t-label,
    .t-tick {
      text-anchor: end;
    }

    .t-value {
      font: 600 11.5px var(--font-family-mono);
      fill: var(--color-text-bright);
    }

    .t-limit {
      font-size: 10.5px;
      font-weight: 600;
      text-anchor: end;
      fill: var(--color-text-bright);
      paint-order: stroke;
      stroke: var(--color-panel-bg-solid);
      stroke-width: 3px;
      stroke-linejoin: round;
    }

    .t-band {
      font-size: 10.5px;
      font-weight: 600;
      text-anchor: middle;
      fill: #9a6a12;
    }

    :host-context([data-theme='dark']) .t-band {
      fill: #f0c46a;
    }

    /* deep water underneath, the daylight over it fading with depth */
    .water {
      fill: #1d567f;
    }

    .light {
      stop-color: #eef9ff;
    }

    .bed {
      fill: #dcc38c;
      stroke: #a8864a;
      stroke-width: 1;
    }

    .blade {
      fill: none;
      stroke-width: 1.6;
      stroke-linecap: round;
    }

    .limit {
      stroke: var(--color-text-bright);
      stroke-width: 1;
      stroke-dasharray: 4 3;
    }

    .band {
      fill: ${FRESH};
      fill-opacity: 0.16;
    }

    .grid {
      stroke: var(--color-line);
      stroke-width: 1;
    }

    .axis {
      stroke: var(--color-line-strong);
      stroke-width: 1;
    }

    .surface {
      fill: none;
      stroke: #58a6e0;
      stroke-width: 1.5;
    }

    .whisker {
      stroke: var(--color-text-bright);
      stroke-width: 1.4;
    }

    :host(.compact) .t-head {
      font-size: 16px;
    }

    :host(.compact) .t-note,
    :host(.compact) .t-label,
    :host(.compact) .t-tick,
    :host(.compact) .t-limit,
    :host(.compact) .t-value {
      font-size: 15px;
    }

    :host(.compact) .t-band {
      font-size: 14.5px;
    }

    :host-context([data-theme='dark']) .water {
      fill: #06182a;
    }

    :host-context([data-theme='dark']) .light {
      stop-color: #6fc3e6;
    }

    :host-context([data-theme='dark']) .bed {
      fill: #4a3f2b;
      stroke: #8a7550;
    }
  `
})
export class IntroFigureComponent {
  readonly i18n = inject(I18nService);
  private readonly bp = inject(BreakpointService);
  readonly id = input.required<PrimerSlide['id']>();
  readonly compact = computed(() => this.bp.mobile());
  readonly sav = SAV;

  readonly photo = computed(() => {
    const p = PHOTOS[this.id()];
    if (!p) return null;
    const f = this.i18n.t().primer.figures;
    const words = f[this.id() as 'cover' | 'what' | 'chara' | 'why' | 'pressures' | 'curio1'];
    return { ...p, license: p.license ?? f.publicDomain, alt: words.alt, caption: words.caption };
  });

  /** Two cross-sections of a sloping seabed; the meadow reaches as deep as about 11% of the surface light. */
  readonly needs = computed(() => {
    const f = this.i18n.t().primer.figures.needs;
    const lang = this.i18n.lang();
    const top = this.compact() ? 46 : 36;
    const y = (z: number) => top + z * 15;
    return SECCHI.map((s, i) => {
      const x0 = i ? 272 : 8;
      const w = 240;
      const kd = 1.7 / s; // Poole & Atkins: light attenuation from Secchi depth
      const z11 = Math.log(1 / 0.11) / kd;
      const stops = Array.from({ length: 11 }, (_, k) => ({ o: k / 10, a: +Math.exp(-kd * k).toFixed(3) }));
      // the seabed slopes from 0.5 m at the shore (left) to 10 m (right)
      const bx = (z: number) => x0 + ((z - 0.5) / 9.5) * w;
      const b = top + 150;
      const bed = `M${x0},${y(0.5)} L${x0 + w},${y(10)} L${x0 + w},${b} L${x0 + 6},${b} Q${x0},${b} ${x0},${b - 6} Z`;
      const blades: string[] = [];
      for (let z = 1; z <= Math.min(z11, 10); z += 0.22) {
        const bx0 = bx(z);
        const by0 = y(z);
        const hgt = 11 + ((z * 37) % 6);
        const lean = ((z * 53) % 6) - 3;
        blades.push(`M${bx0.toFixed(1)},${by0.toFixed(1)} q${(lean / 2).toFixed(1)},${(-hgt / 2).toFixed(1)} ${lean.toFixed(1)},${(-hgt).toFixed(1)}`);
      }
      return {
        x0,
        w,
        top,
        stops,
        bed,
        blades,
        limitY: y(z11),
        title: i ? f.murky : f.clear,
        secchi: f.secchi.replace('{m}', fmt(s, 0, lang)),
        limit: f.limit.replace('{m}', fmt(Math.round(z11), 0, lang))
      };
    });
  });

  /** Bottom salinity by sub-basin, with the band where seagrass reaches its limit (5–6 PSU). */
  readonly north = computed(() => {
    const f = this.i18n.t().primer.figures.north;
    const lang = this.i18n.lang();
    const compact = this.compact();
    const x0 = compact ? 206 : 162;
    const k = compact ? 10.5 : 12; // units per PSU
    const top = compact ? 24 : 20;
    const gap = compact ? 21 : 15;
    const bar = compact ? 14 : 10;
    const rows = SALINITY.map((v, i) => ({
      label: f.basins[i] ?? '',
      y: top + i * gap,
      w: v * k,
      value: fmt(v, 1, lang),
      color: v >= 6 ? SAV : FRESH
    }));
    return { rows, x0, top, bar, band: [x0 + 5 * k, x0 + 6 * k], h: top + SALINITY.length * gap + 2 };
  });

  /** How deep meadows reach on Denmark's open coasts: 7 m in 1880–1930, 4.3–5.4 m today. */
  readonly loss = computed(() => {
    const f = this.i18n.t().primer.figures.loss;
    const lang = this.i18n.lang();
    const y = (z: number) => 31 + z * 16;
    return {
      grid: [0, 2, 4, 6, 8].map(z => ({ y: y(z), label: `${z} m` })),
      bars: [
        { label: f.then, x: 170, h: y(7) - 31, color: THEN, alpha: 0.75, whisker: null, labelY: y(7) - 2, value: `${fmt(7, 0, lang)} m` },
        {
          label: f.now,
          x: 290,
          h: y(4.85) - 31,
          color: SAV,
          alpha: 0.9,
          whisker: [y(4.3), y(5.4)] as [number, number],
          labelY: y(4.85) + 4,
          value: `${fmt(4.3, 1, lang)}–${fmt(5.4, 1, lang)} m`
        }
      ]
    };
  });

  /** Meadows in inner Puck Bay: most of the seabed before the 1950s, 16 km² in 1987, about 48 km² in 2009. */
  readonly recovery = computed(() => {
    const f = this.i18n.t().primer.figures.recovery;
    const lang = this.i18n.lang();
    const y = (v: number) => 140 - v * 1.04;
    // before 1950 meadows covered "most of the seabed" of the lagoon (about 105 km²): drawn as an open bar, without a number
    const vals: [number, string, string, number, boolean][] = [
      [90, f.most, THEN, 0.22, true],
      [16, `${fmt(16, 0, lang)} km²`, SAV, 0.9, false],
      [48, `~${fmt(48, 0, lang)} km²`, SAV, 0.9, false]
    ];
    return vals.map(([v, value, color, alpha, open], i) => ({ x: 160 + i * 110, y: y(v), value, color, alpha, open, label: f.years[i] ?? '' }));
  });
}
