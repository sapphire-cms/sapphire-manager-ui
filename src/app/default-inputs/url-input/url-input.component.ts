import {ChangeDetectionStrategy, Component} from '@angular/core';
import {AbstractInput} from '../../inputs-base/abstract-input';

@Component({
  selector: 'scms-url-input',
  standalone: false,
  templateUrl: './url-input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UrlInputComponent extends AbstractInput<string> {
  protected onInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.invalid = !!input.value && input.validity.typeMismatch;
    this.valueChange.emit(input.value);
  }
}
