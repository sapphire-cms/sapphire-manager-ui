import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  effect,
  EventEmitter,
  input,
  Input,
  OnInit,
  Output
} from '@angular/core';
import {createHiddenStoreSchema, FieldSchema, StoreSchema, ValidationResult} from '@sapphire-cms/core';
import {EditableList, FullDocument} from '../forms.types';

@Component({
  selector: 'scms-group-list-field',
  standalone: false,
  templateUrl: './group-list-field.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GroupListFieldComponent implements OnInit {

  @Input()
  public storeSchema!: StoreSchema;

  @Input()
  public fieldSchema!: FieldSchema;

  public readonly groupDocs = input<FullDocument[]>([]);

  @Input()
  public validationResults?: ValidationResult[];

  @Output()
  public readonly groupDocsChange = new EventEmitter<FullDocument[]>();

  protected hiddenCollectionSchema!: StoreSchema;
  protected editableList: EditableList<FullDocument> = new EditableList([]);

  constructor(private readonly cdr: ChangeDetectorRef) {
    effect(() => {
      this.editableList = new EditableList<FullDocument>(this.groupDocs());
    });
  }

  ngOnInit(): void {
    this.hiddenCollectionSchema = createHiddenStoreSchema(this.storeSchema, this.fieldSchema);
  }

  protected onValueChange(index: number, newValue: FullDocument) {
    const clone = new EditableList<FullDocument>(this.editableList.toArray());
    clone.set(index, newValue);
    this.groupDocsChange.emit(clone.toArray());
  }

  protected moveUp(index: number) {
    this.editableList.moveUp(index);
    this.groupDocsChange.emit(this.editableList.toArray());
    this.cdr.markForCheck();
  }

  protected moveDown(index: number) {
    this.editableList.moveDown(index);
    this.groupDocsChange.emit(this.editableList.toArray());
    this.cdr.markForCheck();
  }

  protected delete(index: number) {
    this.editableList.delete(index);
    this.groupDocsChange.emit(this.editableList.toArray());
    this.cdr.markForCheck();
  }

  protected addItem() {
    this.editableList.add(FullDocument.createEmpty(this.hiddenCollectionSchema));
    this.groupDocsChange.emit(this.editableList.toArray());
    this.cdr.markForCheck();
  }
}
