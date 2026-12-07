import { ChangeDetectionStrategy, Component, ElementRef, HostListener, computed, inject, input, output, signal, viewChildren } from '@angular/core';
import { LucideAngularModule, ChevronDown, Info } from 'lucide-angular';
import { TooltipDirective } from '@kmd/design-system';
import { I18nService } from '../../core/i18n/i18n.service';
import { DATASETS, DatasetId, GROUPS, isModelled } from '../../core/registry/datasets';
import { DATASET_COLORS, ExplorerService } from '../../core/explorer/explorer.service';

/**
 * The dataset on one side of the divider: a button with the current source, and a menu grouped by kind of source
 * (historical records, regional assessments, field monitoring, habitat maps), each entry with its period, coverage and
 * type. The design system's dropdown has no groups and no second line, hence this listbox.
 */
@Component({
  selector: 'app-source-picker',
  standalone: true,
  imports: [LucideAngularModule, TooltipDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let o = i18n.t().obs;
    @let cur = o.datasets[value()];
    <button
      type="button"
      class="trigger"
      [attr.aria-label]="label() + ': ' + cur.name"
      aria-haspopup="listbox"
      [attr.aria-expanded]="open()"
      (click)="toggle()"
      (keydown)="onTriggerKey($event)">
      <i class="sw" [attr.data-kind]="kindOf(value())" [style.--sw]="color(value())"></i>
      <span class="trigger__text">{{ cur.short }}</span>
      <lucide-icon [img]="icons.down" [size]="14" aria-hidden="true"></lucide-icon>
    </button>
    @if (open()) {
      <div class="menu glass-panel glass-panel--quiet" role="listbox" [attr.aria-label]="label()" (keydown)="onMenuKey($event)">
        @for (g of groups(); track g.id) {
          <div class="menu__group" role="group" [attr.aria-label]="o.groups[g.id]">
            <div class="menu__head">{{ o.groups[g.id] }}</div>
            @for (d of g.items; track d.id) {
              @let tx = o.datasets[d.id];
              <div class="opt" [class.opt--on]="d.id === value()">
                <button
                  #opt
                  type="button"
                  class="opt__btn"
                  role="option"
                  [attr.aria-selected]="d.id === value()"
                  (click)="choose(d.id)">
                  <i class="sw" [attr.data-kind]="kindOf(d.id)" [style.--sw]="color(d.id)"></i>
                  <span class="opt__body">
                    <span class="opt__name">
                      {{ tx.name }}
                      @if (!explorer.available(d.id)) { <span class="tag tag--pending">{{ o.explorer.pendingTag }}</span> }
                      @if (modelled(d.id)) { <span class="tag">{{ o.explorer.modelledTag }}</span> }
                    </span>
                    <span class="opt__meta">{{ o.categories[d.category] }} · {{ d.observationPeriod ?? d.assessmentPeriod ?? o.fields.notStated }}</span>
                    <span class="opt__meta">{{ tx.coverage }}</span>
                  </span>
                </button>
                <button
                  type="button"
                  class="opt__info"
                  [attr.aria-label]="o.about.button + ': ' + tx.name"
                  [appTooltip]="o.about.button"
                  (click)="about.emit(d.id); open.set(false)">
                  <lucide-icon [img]="icons.info" [size]="14" aria-hidden="true"></lucide-icon>
                </button>
              </div>
            }
          </div>
        }
      </div>
    }
  `,
  styleUrl: './source-picker.component.scss',
  host: { '[class.right]': 'side() === 1' }
})
export class SourcePickerComponent {
  readonly i18n = inject(I18nService);
  readonly explorer = inject(ExplorerService);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly opts = viewChildren<ElementRef<HTMLButtonElement>>('opt');

  readonly side = input<0 | 1>(0);
  readonly value = input.required<DatasetId>();
  readonly label = input<string>('');
  readonly pick = output<DatasetId>();
  readonly about = output<DatasetId>();

  readonly open = signal(false);
  readonly icons = { down: ChevronDown, info: Info };

  readonly groups = computed(() =>
    GROUPS.map(id => ({ id, items: DATASETS.filter(d => d.explorer && d.group === id) })).filter(g => g.items.length)
  );

  color(id: DatasetId) {
    return DATASET_COLORS[id] ?? 'var(--color-text-desc)';
  }

  kindOf(id: DatasetId) {
    if (!this.explorer.available(id)) return 'pending';
    const k = DATASETS.find(d => d.id === id)!.render.kind;
    return k === 'points' ? 'points' : k === 'wms' ? 'wms' : 'squares';
  }

  modelled(id: DatasetId) {
    return isModelled(DATASETS.find(d => d.id === id)!.category);
  }

  toggle() {
    this.open.update(v => !v);
    if (this.open()) this.focusSelected();
  }

  choose(id: DatasetId) {
    this.pick.emit(id);
    this.open.set(false);
    (this.host.nativeElement.querySelector('.trigger') as HTMLElement | null)?.focus();
  }

  onTriggerKey(e: KeyboardEvent) {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      this.open.set(true);
      this.focusSelected();
    }
  }

  onMenuKey(e: KeyboardEvent) {
    const list = this.opts().map(r => r.nativeElement);
    const i = list.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = list.length;
      list[(i + (e.key === 'ArrowDown' ? 1 : -1) + n) % n]?.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      this.open.set(false);
      (this.host.nativeElement.querySelector('.trigger') as HTMLElement | null)?.focus();
    }
  }

  private focusSelected() {
    requestAnimationFrame(() => {
      const el = this.host.nativeElement.querySelector('.opt--on .opt__btn') as HTMLElement | null;
      (el ?? this.opts()[0]?.nativeElement)?.focus();
    });
  }

  @HostListener('document:pointerdown', ['$event'])
  outside(e: PointerEvent) {
    if (this.open() && !this.host.nativeElement.contains(e.target as Node)) this.open.set(false);
  }
}
