import { Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ErrorPanel } from '../../shared/error-panel';

@Component({
  selector: 'app-route-product-error',
  imports: [TranslatePipe, ErrorPanel],
  templateUrl: './route-product-error.html',
})
export class RouteProductError {
  public readonly error = input<Error>();
  public readonly id = input<string>();
}
