import {ChangeDetectionStrategy, Component} from '@angular/core';
import {AbstractInput} from '../../inputs-base/abstract-input';

@Component({
  selector: 'scms-time-input',
  standalone: false,
  templateUrl: './time-input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimeInputComponent extends AbstractInput<string> {
  protected onInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.valueChange.emit(input.value);
  }
}
