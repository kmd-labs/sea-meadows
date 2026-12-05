import { AfterViewInit, Directive, ElementRef, NgZone, OnDestroy, inject, input } from '@angular/core';

/**
 * Marks a scrolling box with `data-fade="start" | "end" | "both"` while there is more content on that side, so CSS
 * can fade the cut edge and show that the box scrolls. Nothing is set when everything fits. A row by default;
 * `scrollFade="y"` for a column (its text may change, so it is watched too).
 */
@Directive({ selector: '[scrollFade]', standalone: true })
export class ScrollFadeDirective implements AfterViewInit, OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly zone = inject(NgZone);
  private readonly resize = new ResizeObserver(() => this.update());
  private readonly content = new MutationObserver(() => this.update());
  private readonly onScroll = () => this.update();

  /** The direction: '' (the attribute alone) or 'x' for a row, 'y' for a column. */
  readonly scrollFade = input<'' | 'x' | 'y'>('');

  ngAfterViewInit() {
    this.zone.runOutsideAngular(() => {
      this.el.addEventListener('scroll', this.onScroll, { passive: true });
      this.resize.observe(this.el);
      if (this.scrollFade() === 'y') this.content.observe(this.el, { subtree: true, childList: true, characterData: true });
    });
    this.update();
  }

  ngOnDestroy() {
    this.el.removeEventListener('scroll', this.onScroll);
    this.resize.disconnect();
    this.content.disconnect();
  }

  private update() {
    const y = this.scrollFade() === 'y';
    const pos = y ? this.el.scrollTop : this.el.scrollLeft;
    const size = y ? this.el.scrollHeight : this.el.scrollWidth;
    const view = y ? this.el.clientHeight : this.el.clientWidth;
    const start = pos > 2;
    const end = pos + view < size - 2;
    const v = start && end ? 'both' : start ? 'start' : end ? 'end' : '';
    if (v) this.el.dataset['fade'] = v;
    else delete this.el.dataset['fade'];
  }
}
