import { Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PRODUCTS } from '../../backend/mock-routes';
import { ErrorPanel } from '../../shared/error-panel';
import { PricesPanel } from './prices-panel';
import { ProductDetails } from './product-details';

@Component({
  selector: 'app-signals-page',
  imports: [TranslatePipe, ProductDetails, PricesPanel, ErrorPanel],
  templateUrl: './signals-page.html',
})
export class SignalsPage {
  protected readonly products = PRODUCTS;
  protected readonly selectedId = signal('1');
}
