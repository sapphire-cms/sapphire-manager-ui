import {ChangeDetectionStrategy, Component} from '@angular/core';
import {ConfirmationService} from '../confirmation.service';

@Component({
  selector: 'scms-confirmation-modal',
  standalone: false,
  templateUrl: './confirmation-modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmationModalComponent {
  constructor(protected readonly confirmationService: ConfirmationService) {
  }
}
