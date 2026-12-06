import {ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy} from '@angular/core';
import {filter, forkJoin, map, mergeMap, Observable, Subject, switchMap, takeUntil} from 'rxjs';
import {ActivatedRoute} from '@angular/router';
import {STORE_SCHEMA_KEY} from '../store-schema-resolver.service';
import {ContentType, Document, DocumentInfo, DocumentReference, StoreSchema} from '@sapphire-cms/core';
import {ManagementClient} from '../management-client.service';
import {ConfirmationService} from '../../layout/confirmation.service';

@Component({
  selector: 'scms-store-details',
  standalone: false,
  templateUrl: './store-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StoreDetailsComponent implements OnDestroy {
  protected readonly ContentType = ContentType;

  protected storeSchema!: StoreSchema;
  protected documents: DocumentInfo[] = [];

  private readonly destroy$ = new Subject();

  constructor(private readonly managementService: ManagementClient,
              private readonly confirmationService: ConfirmationService,
              private readonly activatedRoute: ActivatedRoute,
              private readonly cdr: ChangeDetectorRef) {
    this.activatedRoute.data
      .pipe(
        map(data => {
          this.storeSchema = data[STORE_SCHEMA_KEY];
          return this.storeSchema.store;
        }),
        mergeMap(store => this.managementService.listDocuments(store)),
        takeUntil(this.destroy$)
      ).subscribe(documents => {
        this.documents = documents;
        this.cdr.markForCheck();
      })
  }

  ngOnDestroy() {
    this.destroy$.next(null);
    this.destroy$.complete();
  }

  protected docLink(doc: DocumentInfo): string[] {
    return ['docs', ...doc.path, ...(doc.docId ? [doc.docId] : [])];
  }

  protected deleteDoc(doc: DocumentInfo) {
    const deleteTasks: Observable<Document>[] = [];

    for (const variant of doc.variants) {
      const docRef = new DocumentReference(
        doc.store,
        doc.path,
        doc.docId,
        variant,
      );

      const task = this.managementService.deleteDocument(docRef);
      deleteTasks.push(task);
    }

    this.confirmationService
      .confirm(`Delete document ${doc.docId}?`)
      .pipe(
        filter(confirmed => confirmed),
        switchMap(() => forkJoin(deleteTasks)),
        switchMap(() => this.managementService.listDocuments(this.storeSchema.store)),
      ).subscribe(documents => {
        this.documents = documents;
        this.cdr.markForCheck();
      });
  }
}
