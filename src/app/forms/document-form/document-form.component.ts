import {ChangeDetectionStrategy, Component, effect, EventEmitter, input, Input, Output} from '@angular/core';
import {StoreSchema, ValidationResult} from '@sapphire-cms/core';
import {FullDocument, PrimitiveList, PrimitiveValue} from '../forms.types';

@Component({
  selector: 'scms-document-form',
  standalone: false,
  templateUrl: './document-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentFormComponent {

  @Input()
  public storeSchema!: StoreSchema;

  public document = input<FullDocument>();

  @Output()
  public readonly documentChange = new EventEmitter<FullDocument>();

  protected editedDocument?: FullDocument;

  constructor() {
    effect(() => {
      this.editedDocument = this.document()?.clone();
    });
  }

  protected getPrimitiveValue(fieldName: string): PrimitiveValue | undefined {
    return this.editedDocument!.content[fieldName] as PrimitiveValue | undefined;
  }

  protected getPrimitiveList(fieldName: string): PrimitiveList {
    return (this.editedDocument!.content[fieldName] || []) as PrimitiveList;
  }

  protected getGroupDoc(fieldName: string): FullDocument | undefined {
    return this.editedDocument!.content[fieldName] as FullDocument | undefined;
  }

  protected getGroupDocList(fieldName: string): FullDocument[] {
    return (this.editedDocument!.content[fieldName] || []) as FullDocument[];
  }

  protected getValidationResults(fieldName: string): ValidationResult[] {
    return this.editedDocument!.validation
      ? this.editedDocument!.validation!.fields[fieldName]
      : [];
  }

  protected onFieldValueChange(
    fieldName: string,
    newValue:
      | PrimitiveValue
      | PrimitiveList
      | FullDocument
      | FullDocument[]
      | undefined) {
    this.editedDocument!.content[fieldName] = newValue;
    this.documentChange.emit(this.editedDocument);
  }
}
