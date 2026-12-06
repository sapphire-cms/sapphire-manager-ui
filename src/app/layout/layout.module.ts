import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './navbar/navbar.component';
import {SharedModule} from '../shared/shared.module';
import {RouterLink} from '@angular/router';
import {LoaderComponent} from './loader/loader.component';
import {ConfirmationModalComponent} from './confirmation-modal/confirmation-modal.component';

@NgModule({
  declarations: [
    NavbarComponent,
    LoaderComponent,
    ConfirmationModalComponent,
  ],
  exports: [
    NavbarComponent,
    LoaderComponent,
    ConfirmationModalComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    RouterLink,
  ]
})
export class LayoutModule { }
