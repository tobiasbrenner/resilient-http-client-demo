import { Account, AnnualReport, Order, Price, Product, Recommendation, Stock } from '../api/models';

export interface MockRequest {
  method: string;
  path: string;
  attempt: number;
  firstSeenAt: number;
  now: number;
}

export interface MockResponse {
  status: number;
  body?: unknown;
  headers?: Record<string, string>;
  latencyMs: number;
}

interface MockRoute {
  method: string;
  pattern: RegExp;
  handle(request: MockRequest, match: RegExpMatchArray): MockResponse;
}

export const MAINTENANCE_DURATION_MS = 45000;

export const PRODUCTS: Product[] = [
  { id: '1', name: 'Circuit Breaker', price: 49, description: 'Answers instantly, every time.' },
  { id: '2', name: 'Flaky Widget', price: 19, description: 'Fails once, then works reliably.' },
  { id: '3', name: 'Slow Gadget', price: 99, description: 'Takes its time to respond.' },
  { id: '4', name: 'Broken Gizmo', price: 5, description: 'Fails three times before it works.' },
];

const ok = (body: unknown, latencyMs = 400, status = 200): MockResponse => ({
  status,
  body,
  latencyMs,
});

const fail = (status: number, latencyMs = 300, headers?: Record<string, string>): MockResponse => ({
  status,
  headers,
  latencyMs,
  body: { message: `Simulated ${status}` },
});

const ROUTES: MockRoute[] = [
  {
    method: 'GET',
    pattern: /^\/api\/products$/,
    handle: () => ok(PRODUCTS),
  },
  {
    method: 'GET',
    pattern: /^\/api\/reports\/annual$/,
    handle: () => ok({ year: 2026, revenue: 1250000, growth: 12.5 } satisfies AnnualReport, 4500),
  },
  {
    method: 'GET',
    pattern: /^\/api\/stock$/,
    handle: ({ attempt }) =>
      attempt <= 3 ? fail(503) : ok({ productId: '1', available: 42 } satisfies Stock),
  },
  {
    method: 'GET',
    pattern: /^\/api\/search$/,
    handle: ({ attempt }) =>
      attempt === 1
        ? fail(429, 200, { 'Retry-After': '5' })
        : ok({ query: 'resilience', hits: ['Retry-After', 'Jitter', 'Backoff'] }),
  },
  {
    method: 'GET',
    pattern: /^\/api\/inventory\/sync$/,
    handle: ({ now, firstSeenAt }) => {
      const remainingMs = firstSeenAt + MAINTENANCE_DURATION_MS - now;

      return remainingMs > 0
        ? fail(503, 300, { 'Retry-After': String(Math.ceil(remainingMs / 1000)) })
        : ok({ syncedItems: 1337, finishedAt: new Date(now).toISOString() });
    },
  },
  {
    method: 'GET',
    pattern: /^\/api\/recommendations$/,
    handle: () => fail(500),
  },
  {
    method: 'GET',
    pattern: /^\/api\/account$/,
    handle: () => fail(401),
  },
  {
    method: 'POST',
    pattern: /^\/api\/orders$/,
    handle: ({ attempt }) =>
      attempt === 1
        ? fail(502)
        : ok(
            { orderId: `ORD-${attempt}${Date.now() % 1000}`, status: 'confirmed' } satisfies Order,
            600,
            201,
          ),
  },
  {
    method: 'GET',
    pattern: /^\/api\/products\/(\d+)$/,
    handle: ({ attempt }, match) => {
      const product = PRODUCTS.find(({ id }) => id === match[1]);

      if (!product) {
        return fail(404);
      }
      switch (product.id) {
        case '2':
          return attempt === 1 ? fail(503) : ok(product, 500);
        case '3':
          return ok(product, 3000);
        case '4':
          return attempt <= 3 ? fail(500) : ok(product, 500);
        default:
          return ok(product, 500);
      }
    },
  },
  {
    method: 'GET',
    pattern: /^\/api\/prices$/,
    handle: ({ attempt }) =>
      attempt === 1
        ? fail(502)
        : ok(
            PRODUCTS.map(
              ({ id, price }) => ({ productId: id, price, currency: 'EUR' }) satisfies Price,
            ),
          ),
  },
];

export const handleMockRequest = (request: MockRequest): MockResponse => {
  for (const route of ROUTES) {
    const match = request.path.match(route.pattern);

    if (route.method === request.method && match) {
      return route.handle(request, match);
    }
  }
  return fail(404, 100);
};

export type { Account, Recommendation };
