import { Injectable, computed, inject } from '@angular/core';
import { PopupService } from '@kmd/design-system';
import { I18nService } from '../../core/i18n/i18n.service';
import { DatasetId } from '../../core/registry/datasets';
import { ExplorerService, Hit } from '../../core/explorer/explorer.service';
import { AreaProfileComponent } from './area-profile.component';
import { DatasetAboutComponent } from './dataset-about.component';

/** The explorer's popups: "About this dataset" and the area profile of a clicked place. */
@Injectable({ providedIn: 'root' })
export class ObsPopups {
  private readonly popup = inject(PopupService);
  private readonly i18n = inject(I18nService);
  private readonly explorer = inject(ExplorerService);
  /** Opens the HELCOM sub-basin popup (set by the app, which owns it). */
  openSubbasin: (sid: number) => void = () => undefined;

  private close() {
    return [{ label: computed(() => this.i18n.t().close), variant: 'default' as const }];
  }

  about(id: DatasetId) {
    this.popup.open({
      id: `about-${id}`,
      title: computed(() => this.i18n.t().obs.datasets[id].name),
      subtitle: computed(() => this.i18n.t().obs.about.title),
      component: DatasetAboutComponent,
      componentInputs: { id },
      size: 'lg',
      actions: this.close()
    });
  }

  profile(lng: number, lat: number, hits: Hit[]) {
    this.popup.open({
      id: 'area-profile',
      title: computed(() => this.i18n.t().obs.profile.title),
      component: AreaProfileComponent,
      componentInputs: {
        lng,
        lat,
        hits,
        openAbout: (id: DatasetId) => this.about(id),
        openSubbasin: (sid: number) => this.openSubbasin(sid),
        zoom: (c: Parameters<ExplorerService['zoomTo']>[0]) => {
          this.popup.close();
          this.explorer.zoomTo(c);
        }
      },
      size: 'md',
      actions: this.close()
    });
  }
}
