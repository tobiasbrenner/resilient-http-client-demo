import { ResilienceTopic } from 'resilient-http-client';
import { Observable } from 'rxjs';
import { DemoApiService } from '../../api/demo-api.service';

export interface Scenario {
  id: string;
  topic: ResilienceTopic;
  features: string[];
  run(api: DemoApiService, run: number): Observable<unknown>;
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'success',
    topic: 'PRODUCT_LIST',
    features: ['events', 'skeleton'],
    run: (api, run) => api.productList(run),
  },
  {
    id: 'slow',
    topic: 'ANNUAL_REPORT',
    features: ['isDelayedAfterMs', 'delayedRequests()'],
    run: (api, run) => api.annualReport(run),
  },
  {
    id: 'flaky',
    topic: 'STOCK',
    features: ['createExponentialBackoff', 'retryJitter'],
    run: (api, run) => api.stock(run),
  },
  {
    id: 'rateLimit',
    topic: 'SEARCH',
    features: ['429', 'Retry-After'],
    run: (api, run) => api.search(run),
  },
  {
    id: 'maintenance',
    topic: 'INVENTORY_SYNC',
    features: ['503', 'maxRetryAfterMs', 'waitForUserDecision', 'retryAt'],
    run: (api, run) => api.inventorySync(run),
  },
  {
    id: 'failover',
    topic: 'RECOMMENDATIONS',
    features: ['failoverResponse', 'typed topics'],
    run: (api, run) => api.recommendations(run),
  },
  {
    id: 'unauthorized',
    topic: 'ACCOUNT',
    features: ['retryOnStatusCodeList', 'failMessage key'],
    run: (api, run) => api.account(run),
  },
  {
    id: 'orderUnsafe',
    topic: 'PLACE_ORDER',
    features: ['POST', 'retryOnMethodList'],
    run: (api, run) => api.placeOrder(run, 'PLACE_ORDER'),
  },
  {
    id: 'orderIdempotent',
    topic: 'PLACE_ORDER_IDEMPOTENT',
    features: ['POST opt-in', 'Idempotency-Key'],
    run: (api, run) => api.placeOrder(run, 'PLACE_ORDER_IDEMPOTENT'),
  },
];
