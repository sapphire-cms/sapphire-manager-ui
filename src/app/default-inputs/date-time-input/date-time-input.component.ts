import {ChangeDetectionStrategy, Component} from '@angular/core';
import {AbstractInput} from '../../inputs-base/abstract-input';

@Component({
  selector: 'scms-date-time-input',
  standalone: false,
  templateUrl: './date-time-input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DateTimeInputComponent extends AbstractInput<string> {
  protected onInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const utcDateTime = new Date(input.value).toISOString().replace('.000Z', 'Z');
    console.log(utcDateTime);
    this.valueChange.emit(utcDateTime);
  }

  protected get localDateTime(): string {
    if (!this.value) {
      return '';
    }

    const date = new Date(this.value);
    const offset = date.getTimezoneOffset() * 60_000;

    return new Date(date.getTime() - offset)
      .toISOString()
      .slice(0, 19);
  }
}
