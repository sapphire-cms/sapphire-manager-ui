import {ChangeDetectionStrategy, Component, Input} from '@angular/core';
import {StoreSchema} from '@sapphire-cms/core';

@Component({
  selector: 'scms-doc-path-navbar',
  standalone: false,
  templateUrl: './doc-path-navbar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocPathNavbarComponent {

  @Input()
  public storeSchema!: StoreSchema;

  @Input()
  public path: string[] = [];

  @Input()
  public docId?: string;

  protected get docLink(): string[] {
    return [ '/management', 'stores', this.storeSchema.store, 'docs', ...this.path, ...(this.docId ? [this.docId] : [])];
  }
}
