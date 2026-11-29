import {ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {createHiddenStoreSchema, FieldSchema, StoreSchema} from '@sapphire-cms/core';
import {FullDocument} from '../forms.types';

@Component({
  selector: 'scms-group-field',
  standalone: false,
  templateUrl: './group-field.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GroupFieldComponent implements OnInit {

  @Input()
  public storeSchema!: StoreSchema;

  @Input()
  public fieldSchema!: FieldSchema;

  @Input()
  public groupDoc?: FullDocument;

  @Output()
  public readonly groupDocChange = new EventEmitter<FullDocument>();

  protected hiddenCollectionSchema!: StoreSchema;

  ngOnInit(): void {
    this.hiddenCollectionSchema = createHiddenStoreSchema(this.storeSchema, this.fieldSchema);

    if (this.fieldSchema.required) {
      this.createEmptyDoc();
    }
  }

  protected createEmptyDoc() {
    this.groupDoc = FullDocument.createEmpty(this.hiddenCollectionSchema);
    this.groupDocChange.emit(this.groupDoc);
  }

  protected delete() {
    this.groupDoc = undefined;
    this.groupDocChange.emit(this.groupDoc);
  }
}
