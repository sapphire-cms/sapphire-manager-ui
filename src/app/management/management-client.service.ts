import {Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {catchError, defer, finalize, Observable, throwError} from 'rxjs';
import {
  BranchInfo,
  Document,
  DocumentContent,
  DocumentInfo,
  DocumentReference,
  InvalidDocumentError,
  StoreSchema,
} from '@sapphire-cms/core';
import {Outcome} from 'defectless';
import {MissingDocumentError, UnexpectedServerError} from '../../utils/errors';
import {environment} from '../../environments/environment';
import {LoaderService} from '../layout/loader.service';

export type MediaMetadata = {
  mimeType: string;
  title?: string;
  alt?: string;
  caption?: string;
};

type CreateTransactionResponse = {
  transactionId: string;
};

@Injectable()
export class ManagementClient {
  constructor(private readonly http: HttpClient,
              private loaderService: LoaderService) {
  }

  public listStores(): Observable<StoreSchema[]> {
    return defer(() => {
      this.loaderService.loading = true;

      return this.http
        .get<StoreSchema[]>(environment.baseUrl + '/rest/management/stores')
        .pipe(
          finalize(() => {
            this.loaderService.loading = false;
          })
        );
    });
  }

  public getStoreSchema(store: string): Observable<StoreSchema> {
    return defer(() => {
      this.loaderService.loading = true;

      return this.http
        .get<StoreSchema>(environment.baseUrl + `/rest/management/stores/${store}`)
        .pipe(
          finalize(() => {
            this.loaderService.loading = false;
          })
        );
    });
  }

  public listDocuments(store: string): Observable<DocumentInfo[]> {
    return defer(() => {
      this.loaderService.loading = true;

      return this.http
        .get<DocumentInfo[]>(environment.baseUrl + `/rest/management/stores/${store}/list`)
        .pipe(
          finalize(() => {
            this.loaderService.loading = false;
          })
        );
    });
  }

  public fetchDocument(docRef: DocumentReference): Outcome<Document, MissingDocumentError | UnexpectedServerError> {
    return Outcome.fromCallback((onSuccess, onFailure) => {
      this.loaderService.loading = true;

      this.http
        .get<Document>(environment.baseUrl + `/rest/management/stores/${docRef.store}/docs`, {
          params: ManagementClient.docRefToParams(docRef),
        })
        .pipe(
          catchError(err => {
            if (err.status === 404) {
              onFailure(new MissingDocumentError(err.error));
            } else {
              onFailure(new UnexpectedServerError(err.error));
            }

            return throwError(() => err);
          }),
          finalize(() => {
            this.loaderService.loading = false;
          }),
        )
        .subscribe(doc => onSuccess(doc));
    });
  }

  public putDocument(docRef: DocumentReference, content: DocumentContent, transactionId?: string): Outcome<Document, InvalidDocumentError | UnexpectedServerError> {
    let params = ManagementClient.docRefToParams(docRef);
    if (transactionId) {
      params = params.set('t', transactionId);
    }

    return Outcome.fromCallback((onSuccess, onFailure) => {
      this.loaderService.loading = true;

      this.http
        .put<Document>(environment.baseUrl + `/rest/management/stores/${docRef.store}/docs`, content, {
          params,
        })
        .pipe(
          catchError(err => {
            if (err.status === 400) {
              onFailure(err.error);
            } else {
              onFailure(new UnexpectedServerError(err.error));
            }

            return throwError(() => err);
          }),
          finalize(() => {
            this.loaderService.loading = false;
          }),
        )
        .subscribe(doc => onSuccess(doc));
    });
  }

  public deleteDocument(docRef: DocumentReference, transactionId?: string): Observable<Document> {
    let params = ManagementClient.docRefToParams(docRef);
    if (transactionId) {
      params = params.set('t', transactionId);
    }

    return defer(() => {
      this.loaderService.loading = true;

      return this.http
        .delete<Document>(environment.baseUrl + `/rest/management/stores/${docRef.store}/docs`, {
          params,
        })
        .pipe(
          finalize(() => {
            this.loaderService.loading = false;
          })
        );
    });
  }

  public publishDocument(docRef: DocumentReference): Observable<void> {
    return defer(() => {
      this.loaderService.loading = true;

      return this.http
        .post<void>(environment.baseUrl + `/rest/management/stores/${docRef.store}/actions/publish`, null, {
          params: ManagementClient.docRefToParams(docRef),
        })
        .pipe(
          finalize(() => {
            this.loaderService.loading = false;
          })
        );
    });
  }

  public startTransaction(): Outcome<string, UnexpectedServerError> {
    return Outcome.fromCallback((onSuccess, onFailure) => {
      this.loaderService.loading = true;

      this.http
        .post<CreateTransactionResponse>(`${environment.baseUrl}/rest/management/persistence/transaction`, null)
        .pipe(
          catchError(err => {
            onFailure(new UnexpectedServerError(err.error));
            return throwError(() => err);
          }),
          finalize(() => {
            this.loaderService.loading = false;
          }),
        )
        .subscribe(response => onSuccess(response.transactionId));
    });
  }

  public completeTransaction(transactionId: string): Outcome<void, UnexpectedServerError> {
    return Outcome.fromCallback((onSuccess, onFailure) => {
      this.loaderService.loading = true;

      this.http
        .post<void>(`${environment.baseUrl}/rest/management/persistence/transaction/${transactionId}/complete`, null)
        .pipe(
          catchError(err => {
            onFailure(new UnexpectedServerError(err.error));
            return throwError(() => err);
          }),
          finalize(() => {
            this.loaderService.loading = false;
          }),
        )
        .subscribe(() => onSuccess());
    });
  }

  public abortTransaction(transactionId: string): Outcome<void, UnexpectedServerError> {
    return Outcome.fromCallback((onSuccess, onFailure) => {
      this.loaderService.loading = true;

      this.http
        .delete<void>(`${environment.baseUrl}/rest/management/persistence/transaction/${transactionId}`)
        .pipe(
          catchError(err => {
            onFailure(new UnexpectedServerError(err.error));
            return throwError(() => err);
          }),
          finalize(() => {
            this.loaderService.loading = false;
          }),
        )
        .subscribe(() => onSuccess());
    });
  }

  public listMedia(path: string[]): Outcome<(DocumentInfo | BranchInfo)[], UnexpectedServerError> {
    let params = new HttpParams();

    path.forEach(token => {
      params = params.append('p', token);
    });

    return Outcome.fromCallback((onSuccess, onFailure) => {
      this.loaderService.loading = true;

      this.http
        .get<(DocumentInfo | BranchInfo)[]>(`${environment.baseUrl}/rest/management/media`, { params })
        .pipe(
          catchError(err => {
            onFailure(new UnexpectedServerError(err.error));
            return throwError(() => err);
          }),
          finalize(() => {
            this.loaderService.loading = false;
          }),
        )
        .subscribe((response) => onSuccess(response));
    });
  }

  public uploadMedia(path: string[], mediaId: string, meta: MediaMetadata, file: File): Outcome<void, UnexpectedServerError> {
    const formData = new FormData();

    formData.append(
      'meta',
      new Blob(
        [ JSON.stringify(meta) ],
        { type: 'application/json' },
      )
    );

    formData.append(
      'content',
      file,
      file.name,
    );

    let params = new HttpParams();

    path.forEach(token => {
      params = params.append('p', token);
    });

    params = params.append('i', mediaId);

    return Outcome.fromCallback((onSuccess, onFailure) => {
      this.loaderService.loading = true;

      this.http
        .post<void>(`${environment.baseUrl}/rest/management/media`, formData, { params })
        .pipe(
          catchError(err => {
            onFailure(new UnexpectedServerError(err.error));
            return throwError(() => err);
          }),
          finalize(() => {
            this.loaderService.loading = false;
          }),
        )
        .subscribe(() => onSuccess());
    });
  }

  public deleteMedia(path: string[], mediaId: string): Outcome<void, UnexpectedServerError> {
    let params = new HttpParams();

    path.forEach(token => {
      params = params.append('p', token);
    });

    params = params.append('i', mediaId);

    return Outcome.fromCallback((onSuccess, onFailure) => {
      this.loaderService.loading = true;

      this.http
        .delete<void>(`${environment.baseUrl}/rest/management/media`, { params })
        .pipe(
          catchError(err => {
            onFailure(new UnexpectedServerError(err.error));
            return throwError(() => err);
          }),
          finalize(() => {
            this.loaderService.loading = false;
          }),
        )
        .subscribe(() => onSuccess());
    });
  }

  private static docRefToParams(docRef: DocumentReference): HttpParams {
    let params = new HttpParams();

    docRef.path.forEach(token => {
      params = params.append('p', token);
    });

    if (docRef.docId) {
      params = params.set('d', docRef.docId);
    }

    if (docRef.variant) {
      params = params.set('v', docRef.variant);
    }

    return params;
  }
}
