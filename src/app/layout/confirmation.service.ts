import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject, Observable, defer, take, finalize } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ConfirmationService {
  private readonly _message$ = new BehaviorSubject<string | undefined>(undefined);
  public readonly message = this._message$.asObservable();

  private readonly _response$ = new Subject<boolean>();

  public confirm(message: string): Observable<boolean> {
    return defer(() => {
      this._message$.next(message);

      return this._response$.pipe(
        take(1),
        finalize(() => this._message$.next(undefined)),
      );
    });
  }

  public accept(): void {
    this._response$.next(true);
  }

  public cancel(): void {
    this._response$.next(false);
  }
}
