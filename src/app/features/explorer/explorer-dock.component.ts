import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { LucideAngularModule, ArrowLeftRight, MapPin, RotateCw, Info } from 'lucide-angular';
import { BreakpointService, DropdownComponent, DropdownOption, SwitcherComponent, SwitcherOption, TooltipDirective } from '@kmd/design-system';
import { I18nService } from '../../core/i18n/i18n.service';
import { AppState, BalticLayer } from '../../core/state/app.state';
import { MAP_COLORS } from '../../core/map/map.service';
import { DATASET, DatasetId, PresetId } from '../../core/registry/datasets';
import { COVER_COLORS } from '../../core/explorer/renderers';
import { DATASET_COLORS, ExplorerService } from '../../core/explorer/explorer.service';
import { InfoTipComponent } from '../../shared/info-tip.component';
import { ScrollFadeDirective } from '../../shared/scroll-fade.directive';
import { fmt } from '../../shared/format';
import { SourcePickerComponent } from './source-picker.component';
import { ObsPopups } from './obs-popups.service';

interface LegendItem {
  label: string;
  /** the species, set in italics after the label (from the registry) */
  taxon?: string;
  shape: 'square' | 'faint' | 'dot' | 'disc' | 'ring' | 'ramp' | 'img';
  color?: string;
  colors?: readonly string[];
  img?: string;
  tip?: string;
}

/**
 * The explorer's dock: a dataset on each side of the divider (grouped pickers), quick comparisons, a legend per side
 * with its loading state, what can be said about the pair, the sub-basin filter, and the permanent note.
 */
@Component({
  selector: 'app-explorer-dock',
  standalone: true,
  imports: [LucideAngularModule, DropdownComponent, SwitcherComponent, TooltipDirective, InfoTipComponent, ScrollFadeDirective, SourcePickerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './explorer-dock.component.html',
  styleUrl: './explorer-dock.component.scss'
})
export class ExplorerDockComponent {
  readonly i18n = inject(I18nService);
  readonly explorer = inject(ExplorerService);
  readonly state = inject(AppState);
  readonly bp = inject(BreakpointService);
  private readonly popups = inject(ObsPopups);

  readonly icons = { swap: ArrowLeftRight, pin: MapPin, retry: RotateCw, info: Info };

  readonly presetOptions = computed<SwitcherOption<PresetId>[]>(() => {
    const p = this.i18n.t().obs.explorer.presets;
    return (['A', 'B', 'C', 'D', 'E'] as PresetId[]).map(value => ({ value, label: p[value].label, shortLabel: value, tooltip: p[value].hint }));
  });

  readonly areaOptions = computed<DropdownOption<number>[]>(() => {
    const o = this.i18n.t().obs.explorer.area;
    const subs = this.explorer.subbasins()?.features ?? [];
    return [
      { value: -1, label: o.all },
      ...subs
        .map(f => ({ value: Number(f.properties['sid']), label: String(f.properties['name']), badge: String(f.properties['HELCOM_ID']) }))
        .sort((a, b) => a.label.localeCompare(b.label))
    ];
  });

  /** Both sides: dataset, state, number drawn and legend. */
  readonly sides = computed(() => {
    const o = this.i18n.t().obs;
    const st = this.explorer.sideState();
    const counts = this.explorer.counts();
    const l = this.i18n.lang();
    return ([this.explorer.left(), this.explorer.right()] as DatasetId[]).map((id, i) => {
      const d = DATASET[id];
      const n = counts[i];
      const unit = d.render.kind === 'points' ? o.explorer.legend.countPoints : o.explorer.legend.countSquares;
      return {
        id,
        d,
        tx: o.datasets[id],
        state: st[i],
        count: n === null ? null : unit.replace('{n}', fmt(n, 0, l)),
        legend: this.legendFor(id),
        side: i as 0 | 1
      };
    });
  });

  /** The comparison's further notes are shown on request (the first two always). */
  readonly allNotes = signal(false);

  readonly compare = computed(() => {
    const o = this.i18n.t().obs.explorer.compare;
    const c = this.explorer.comparison();
    const s = this.explorer.stats()?.holas2;
    const notes = c.notes.map(k =>
      o.notes[k].replace('{n}', s ? String(s.in_holas3) : '…').replace('{m}', s ? String(s.squares) : '…').replace('{k}', s ? String(s.holas3_only) : '…')
    );
    return { level: c.level, label: o.levels[c.level], text: notes.join(' '), notes };
  });

  readonly toggles = computed(() => {
    const t = this.i18n.t();
    const on = this.state.balticLayers();
    const rows: { id: BalticLayer; label: string; hint: string; swatch: string | null }[] = [
      { id: 'noltei', label: t.legend.noltei, hint: t.layerHints.noltei, swatch: MAP_COLORS.noltei },
      { id: 'subbasins', label: t.legend.subbasins, hint: t.layerHints.subbasins, swatch: null },
      { id: 'frames', label: t.legend.frames, hint: t.layerHints.frames, swatch: MAP_COLORS.frame }
    ];
    return rows.map(r => ({ ...r, on: on[r.id] }));
  });

  private legendFor(id: DatasetId): LegendItem[] {
    const lg = this.i18n.t().obs.explorer.legend;
    const d = DATASET[id];
    const r = d.render;
    const color = DATASET_COLORS[id];
    if (r.kind === 'squares') {
      // the species by its Latin name, from the registry's taxon ("Zostera marina L. (GBIF taxon …)")
      const taxon = /^[A-Z][a-z]+ [a-z]+/.exec(d.taxon)?.[0];
      const items: LegendItem[] = [{ label: lg.square, taxon, shape: 'square', color }];
      if (r.style === 'holas3') items.push({ label: lg.doubtful, shape: 'faint', color, tip: lg.doubtfulTip });
      return items;
    }
    if (r.kind === 'points' && r.style === 'occurrence') {
      return [
        { label: lg.record, shape: 'dot', color },
        { label: lg.cluster, shape: 'disc', color }
      ];
    }
    if (r.kind === 'points') {
      return [
        { label: lg.cover, shape: 'ramp', colors: COVER_COLORS.slice(1) },
        { label: lg.coverAbsent, shape: 'ring' }
      ];
    }
    if (r.kind === 'wms') {
      const items: LegendItem[] = r.legend.map(layer => ({
        label: this.i18n.t().obs.explorer.legend.layers[layer] ?? layer,
        shape: 'img',
        img: `${r.url}?${new URLSearchParams({ SERVICE: 'WMS', VERSION: '1.3.0', REQUEST: 'GetLegendGraphic', FORMAT: 'image/png', LAYER: layer, WIDTH: '12', HEIGHT: '12' })}`
      }));
      if (id === 'emodnet-hub') items.push({ label: lg.outline, shape: 'ring' });
      return items;
    }
    return [];
  }

  pickPreset(p: PresetId | null | undefined) {
    if (p) this.explorer.setPreset(p);
  }

  pickArea(v: number) {
    this.explorer.area.set(v < 0 ? null : v);
  }

  about(id: DatasetId) {
    this.popups.about(id);
  }
}
