import {ChangeDetectionStrategy, Component} from '@angular/core';
import {AbstractInput} from '../../inputs-base/abstract-input';

@Component({
  selector: 'scms-date-input',
  standalone: false,
  templateUrl: './date-input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DateInputComponent extends AbstractInput<string> {
  protected onInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.valueChange.emit(input.value);
  }
}
