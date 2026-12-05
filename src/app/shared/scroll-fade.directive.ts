import { AfterViewInit, Directive, ElementRef, NgZone, OnDestroy, inject } from '@angular/core';

/**
 * Marks a horizontally scrolling row with `data-fade="start" | "end" | "both"` while there is more content on that
 * side, so CSS can fade the cut edge and show that the row scrolls. Nothing is set when everything fits.
 */
@Directive({ selector: '[scrollFade]', standalone: true })
export class ScrollFadeDirective implements AfterViewInit, OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly zone = inject(NgZone);
  private readonly resize = new ResizeObserver(() => this.update());
  private readonly onScroll = () => this.update();

  ngAfterViewInit() {
    this.zone.runOutsideAngular(() => {
      this.el.addEventListener('scroll', this.onScroll, { passive: true });
      this.resize.observe(this.el);
    });
    this.update();
  }

  ngOnDestroy() {
    this.el.removeEventListener('scroll', this.onScroll);
    this.resize.disconnect();
  }

  private update() {
    const { scrollLeft, scrollWidth, clientWidth } = this.el;
    const start = scrollLeft > 2;
    const end = scrollLeft + clientWidth < scrollWidth - 2;
    const v = start && end ? 'both' : start ? 'start' : end ? 'end' : '';
    if (v) this.el.dataset['fade'] = v;
    else delete this.el.dataset['fade'];
  }
}
