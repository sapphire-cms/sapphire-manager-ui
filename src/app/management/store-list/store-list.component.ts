import {ChangeDetectionStrategy, Component, Input} from '@angular/core';
import {ContentType, StoreSchema} from '@sapphire-cms/core';

type StoreSchemaGroup = {
  preset: string;
  stores: StoreSchema[];
};

@Component({
  selector: 'scms-store-list',
  standalone: false,
  templateUrl: './store-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StoreList {
  protected readonly ContentType = ContentType;
  protected readonly presetShown = new Map<string, boolean>([[ 'default', true ]]);

  @Input()
  public stores!: StoreSchema[];

  protected get groupedByPreset(): StoreSchemaGroup[] {
    const groups = new Map<string, StoreSchema[]>();

    for (const store of this.stores) {
      const group = groups.get(store.preset) ?? [];
      group.push(store);
      groups.set(store.preset, group);
    }

    return Array.from(groups, ([preset, stores]) => ({
      preset,
      stores,
    })).sort((a, b) =>
      a.preset === 'default' ? -1 : b.preset === 'default' ? 1 : 0,
    );
  }

  protected togglePreset(preset: string) {
    const value = this.presetShown.get(preset) ?? false;
    this.presetShown.set(preset, !value);
  }
}
