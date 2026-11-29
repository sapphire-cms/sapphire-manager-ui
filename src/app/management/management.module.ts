import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {StoreList} from './store-list/store-list.component';
import {ManagementClient} from './management-client.service';
import {provideHttpClient, withInterceptorsFromDi} from '@angular/common/http';
import {ManagementComponent} from './management/management.component';
import {RouterLink, RouterModule} from '@angular/router';
import {StoreDetailsComponent} from './store-details/store-details.component';
import {StoreSchemaResolver} from './store-schema-resolver.service';
import {DocumentEditComponent} from './document-edit/document-edit.component';
import {routes} from './management-routes';
import {FormsModule} from '../forms/forms.module';
import {DefaultInputsModule} from '../default-inputs/default-inputs.module';
import {DocumentCreateComponent} from './document-create/document-create.component';
import {ContentTypeIconComponent} from './content-type-icon/content-type-icon.component';
import {DocPathNavbarComponent} from './doc-path-navbar/doc-path-navbar.component';
import {ReferenceInputComponent} from './reference-input/reference-input.component';
import {InputsRegistryService} from '../inputs-base/inputs-registry.service';
import {DocumentPickerComponent} from './document-picker/document-picker.component';
import {ManagementService} from './management.service';
import {DocumentStatusBarComponent} from './document-status-bar/document-status-bar.component';
import {AuthenticationModule} from '../authentication/authentication.module';
import {DocumentResolver} from './document.resolver';
import {MediaManagerComponent} from './media-manager/media-manager.component';
import {MediaUploadComponent} from './media-upload/media-upload.component';
import {ReactiveFormsModule} from "@angular/forms";
import {MediaInputComponent} from './media-input/media-input.component';
import {MediaPathNavbarComponent} from './media-path-navbar/media-path-navbar.component';
import {MediaPickerComponent} from './media-picker/media-picker.component';
import {MediaThumbnailComponent} from './media-thumbnail/media-thumbnail.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    FormsModule,
    AuthenticationModule,
    DefaultInputsModule,  // TODO: think where to place it
    RouterLink,
    ReactiveFormsModule,
  ],
  declarations: [
    ContentTypeIconComponent,
    DocPathNavbarComponent,
    StoreList,
    ManagementComponent,
    StoreDetailsComponent,
    DocumentStatusBarComponent,
    DocumentCreateComponent,
    DocumentEditComponent,
    DocumentPickerComponent,
    ReferenceInputComponent,
    MediaInputComponent,
    MediaManagerComponent,
    MediaUploadComponent,
    MediaPathNavbarComponent,
    MediaPickerComponent,
    MediaThumbnailComponent,
  ],
  providers: [
    provideHttpClient(withInterceptorsFromDi()),
    ManagementClient,
    ManagementService,
    StoreSchemaResolver,
    DocumentResolver,
  ]
})
export class ManagementModule {
  constructor(inputsRegistry: InputsRegistryService) {
    inputsRegistry.register('reference', ReferenceInputComponent);
    inputsRegistry.register('media', MediaInputComponent);
  }
}
