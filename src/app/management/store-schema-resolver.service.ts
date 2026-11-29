import {ActivatedRouteSnapshot, Resolve} from '@angular/router';
import {ManagementClient} from './management-client.service';
import {Observable} from 'rxjs';
import {Injectable} from '@angular/core';
import {StoreSchema} from '@sapphire-cms/core';

export const STORE_SCHEMA_KEY = 'storeSchema';

@Injectable()
export class StoreSchemaResolver implements Resolve<StoreSchema> {
  constructor(private readonly managementService: ManagementClient) {
  }

  public resolve(route: ActivatedRouteSnapshot): Observable<StoreSchema> {
    const store = route.paramMap.get('store')!;
    return this.managementService.getStoreSchema(store);
  }
}
