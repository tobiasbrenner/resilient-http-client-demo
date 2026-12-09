import { Component, computed, inject, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ResilienceEventsService, resilientResource } from 'resilient-http-client';
import { Product } from '../../api/models';
import { LanguageService } from '../../core/language.service';
import { Skeleton } from '../../shared/skeleton';

@Component({
  selector: 'app-product-details',
  imports: [TranslatePipe, Skeleton],
  templateUrl: './product-details.html',
})
export class ProductDetails {
  public readonly productId = input.required<string>();

  private readonly events = inject(ResilienceEventsService);
  protected readonly languageService = inject(LanguageService);

  protected readonly product = resilientResource<Product>(
    () => `/api/products/${this.productId()}?source=signals`,
    'PRODUCT',
  );
  protected readonly isDelayed = computed(() =>
    this.events.delayedRequests().some((request) => request.topic === 'PRODUCT'),
  );
}
