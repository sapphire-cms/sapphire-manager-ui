import {ChangeDetectionStrategy, ChangeDetectorRef, Component, HostListener, OnDestroy} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {StoreSchema,} from '@sapphire-cms/core';
import {filter, Subject, switchMap, takeUntil} from 'rxjs';
import {STORE_SCHEMA_KEY} from '../store-schema-resolver.service';
import deepEqual from 'fast-deep-equal/es6';
import {ManagementService} from '../management.service';
import {FullDocument} from '../../forms/forms.types';
import {ManagementClient} from '../management-client.service';
import {DOCUMENT_KEY} from '../document.resolver';
import {ConfirmationService} from '../../layout/confirmation.service';

@Component({
  selector: 'scms-document-edit',
  standalone: false,
  templateUrl: './document-edit.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentEditComponent implements OnDestroy {
  protected storeSchema!: StoreSchema;
  protected originalDocument!: FullDocument;
  protected editedDocument!: FullDocument;
  protected unexpectedServerError?: string;

  private readonly destroy$ = new Subject();

  constructor(private readonly managementClient: ManagementClient,
              private readonly managementService: ManagementService,
              private readonly confirmationService: ConfirmationService,
              private readonly activatedRoute: ActivatedRoute,
              private readonly cdr: ChangeDetectorRef) {
    this.activatedRoute.data
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.storeSchema = data[STORE_SCHEMA_KEY];
        this.originalDocument = (data[DOCUMENT_KEY] as FullDocument).clone();
        this.editedDocument = this.originalDocument.clone();
      });
  }

  @HostListener('document:keydown', [ '$event' ])
  public handleKeydown(event: KeyboardEvent) {
    const isSaveShortcut = (event.ctrlKey || event.metaKey)
      && event.key.toLowerCase() === 's';

    if (!isSaveShortcut) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    if (this.documentChanged) {
      this.saveChanges();
    }
  }

  protected onDocumentChange(updatedDocument: FullDocument) {
    this.editedDocument = updatedDocument;
  }

  protected get documentChanged(): boolean {
    return !deepEqual(this.originalDocument, this.editedDocument);
  }

  protected saveChanges() {
    this.managementService.saveDocument(this.editedDocument, this.storeSchema).match(
      document => {
        this.originalDocument = document.clone();
        this.editedDocument = document.clone();
        this.cdr.markForCheck();
      },
      err => {
        console.error(err);
        this.unexpectedServerError = err.message;
        this.cdr.markForCheck();
      },
      defect => {
        console.error(defect);
        this.unexpectedServerError = String(defect);
        this.cdr.markForCheck();
      },
    );
  }

  protected publish() {
    this.confirmationService
      .confirm(`Publish document ${this.originalDocument.ref.docId}?`)
      .pipe(
        filter(confirmed => confirmed),
        switchMap(() => this.managementClient.publishDocument(this.originalDocument.ref)),
      ).subscribe(() => {
        this.loadDocument();
      });
  }

  ngOnDestroy() {
    this.destroy$.next(null);
    this.destroy$.complete();
  }

  private loadDocument() {
    this.managementService.loadDocument(this.originalDocument.ref, this.storeSchema).match(
      document => {
        this.originalDocument = document.clone();
        this.editedDocument = document.clone();
        this.cdr.markForCheck();
      },
      err => {
        this.unexpectedServerError = err.message;
        this.cdr.markForCheck();
      },
      defect => {
        this.unexpectedServerError = String(defect);
        this.cdr.markForCheck();
      },
    );
  }
}
