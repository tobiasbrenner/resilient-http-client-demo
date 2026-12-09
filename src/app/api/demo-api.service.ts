import { inject, Injectable } from '@angular/core';
import { ResilientHttpClientService } from 'resilient-http-client';
import { Observable } from 'rxjs';
import {
  Account,
  AnnualReport,
  InventorySync,
  Order,
  Product,
  Recommendation,
  SearchResult,
  Stock,
} from './models';

export type OrderTopic = 'PLACE_ORDER' | 'PLACE_ORDER_IDEMPOTENT';

@Injectable({ providedIn: 'root' })
export class DemoApiService {
  private readonly http = inject(ResilientHttpClientService);

  public productList(run: number): Observable<Product[]> {
    return this.http.get<Product[]>(`/api/products?run=${run}`, 'PRODUCT_LIST');
  }

  public annualReport(run: number): Observable<AnnualReport> {
    return this.http.get<AnnualReport>(`/api/reports/annual?run=${run}`, 'ANNUAL_REPORT');
  }

  public stock(run: number): Observable<Stock> {
    return this.http.get<Stock>(`/api/stock?run=${run}`, 'STOCK');
  }

  public search(run: number): Observable<SearchResult> {
    return this.http.get<SearchResult>(`/api/search?run=${run}`, 'SEARCH');
  }

  public inventorySync(run: number): Observable<InventorySync> {
    return this.http.get<InventorySync>(`/api/inventory/sync?run=${run}`, 'INVENTORY_SYNC');
  }

  public recommendations(run: number): Observable<Recommendation[]> {
    return this.http.get<Recommendation[]>(`/api/recommendations?run=${run}`, 'RECOMMENDATIONS');
  }

  public account(run: number): Observable<Account> {
    return this.http.get<Account>(`/api/account?run=${run}`, 'ACCOUNT');
  }

  public placeOrder(run: number, topic: OrderTopic): Observable<Order> {
    return this.http.post<Order>(
      `/api/orders?run=${run}`,
      { items: [{ productId: '1', quantity: 2 }] },
      topic,
      { headers: { 'Idempotency-Key': crypto.randomUUID() } },
    );
  }
}
