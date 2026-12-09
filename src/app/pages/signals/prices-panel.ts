import { httpResource } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { resilienceContext } from 'resilient-http-client';
import { Price } from '../../api/models';
import { LanguageService } from '../../core/language.service';
import { Skeleton } from '../../shared/skeleton';

@Component({
  selector: 'app-prices-panel',
  imports: [TranslatePipe, Skeleton],
  templateUrl: './prices-panel.html',
})
export class PricesPanel {
  protected readonly languageService = inject(LanguageService);
  protected readonly reloadCount = signal(0);

  protected readonly prices = httpResource<Price[]>(() => ({
    url: `/api/prices?load=${this.reloadCount()}`,
    context: resilienceContext<Price[]>('PRICES'),
  }));
}
