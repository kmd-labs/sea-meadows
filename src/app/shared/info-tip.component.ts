import { ChangeDetectionStrategy, Component, ElementRef, inject, input } from '@angular/core';
import { LucideAngularModule, Info } from 'lucide-angular';
import { TooltipService } from '@kmd/design-system';

/**
 * A small (i) that carries the longer description of a label: on hover with a mouse, on focus with a keyboard,
 * and on tap on touch screens. Screen readers get the text as the button's label.
 */
@Component({
  selector: 'app-info-tip',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="tip"
      [attr.aria-label]="text()"
      (pointerenter)="enter($event)"
      (pointerleave)="leave($event)"
      (click)="tap($event)"
      (focus)="show()"
      (blur)="hide()">
      <lucide-icon [img]="icon" [size]="size()" aria-hidden="true"></lucide-icon>
    </button>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
      vertical-align: middle;
    }

    .tip {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 18px;
      height: 18px;
      margin: -3px -3px -3px 0;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: none;
      color: inherit;
      opacity: 0.55;
      cursor: help;
      transition: opacity 0.15s ease;
    }

    /* a 26 px target around the 18 px icon (WCAG 2.5.8), without changing the layout */
    .tip::after {
      content: '';
      position: absolute;
      inset: -4px;
      border-radius: 50%;
    }

    .tip:hover,
    .tip:focus-visible {
      opacity: 1;
      outline: none;
    }

    .tip:focus-visible {
      box-shadow: 0 0 0 2px var(--color-accent);
    }
  `
})
export class InfoTipComponent {
  readonly text = input.required<string>();
  readonly size = input(13);
  readonly icon = Info;
  private readonly tooltip = inject(TooltipService);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  show(autoHideMs = 0) {
    const r = this.el.nativeElement.getBoundingClientRect();
    // long texts open towards the larger free space: upwards from the dock, downwards from the header
    const top = r.top > window.innerHeight / 2;
    this.tooltip.show(this.text(), r.left + r.width / 2, top ? r.top - 8 : r.bottom + 8, top ? 'top' : 'bottom', autoHideMs);
  }

  hide() {
    this.tooltip.hide();
  }

  enter(e: PointerEvent) {
    if (e.pointerType === 'mouse') this.show();
  }

  leave(e: PointerEvent) {
    if (e.pointerType === 'mouse') this.hide();
  }

  tap(e: MouseEvent) {
    // never toggles the chip or opens what the tip sits on
    e.stopPropagation();
    e.preventDefault();
    if ((e as PointerEvent).pointerType !== 'mouse') this.show(6000);
  }
}
