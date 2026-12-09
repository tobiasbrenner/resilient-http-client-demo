import { Component, inject, input, Resource } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Product } from '../../api/models';
import { LanguageService } from '../../core/language.service';
import { Skeleton } from '../../shared/skeleton';

@Component({
  selector: 'app-route-product',
  imports: [TranslatePipe, Skeleton],
  templateUrl: './route-product.html',
})
export class RouteProduct {
  public readonly id = input.required<string>();
  public readonly product = input.required<Resource<Product | undefined>>();

  protected readonly languageService = inject(LanguageService);
}
