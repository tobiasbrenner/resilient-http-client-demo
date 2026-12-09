import { handleMockRequest, MAINTENANCE_DURATION_MS } from './mock-routes';

const request = (method: string, path: string, attempt = 1, now = 0, firstSeenAt = 0) =>
  handleMockRequest({ method, path, attempt, now, firstSeenAt });

describe('Mock backend routes', () => {
  it('should answer healthy endpoints', () => {
    expect(request('GET', '/api/products').status).toBe(200);
  });

  it('should fail the stock endpoint three times before it recovers', () => {
    expect([1, 2, 3, 4].map((attempt) => request('GET', '/api/stock', attempt).status)).toEqual([
      503, 503, 503, 200,
    ]);
  });

  it('should rate limit the first search with Retry-After', () => {
    expect(request('GET', '/api/search', 1)).toEqual(
      expect.objectContaining({ status: 429, headers: { 'Retry-After': '5' } }),
    );
    expect(request('GET', '/api/search', 2).status).toBe(200);
  });

  it('should be under maintenance until the maintenance window passed', () => {
    expect(request('GET', '/api/inventory/sync', 1, 10000, 0)).toEqual(
      expect.objectContaining({ status: 503, headers: { 'Retry-After': '35' } }),
    );
    expect(request('GET', '/api/inventory/sync', 2, MAINTENANCE_DURATION_MS, 0).status).toBe(200);
  });

  it('should fail product 4 three times', () => {
    expect(
      [1, 2, 3, 4].map((attempt) => request('GET', '/api/products/4', attempt).status),
    ).toEqual([500, 500, 500, 200]);
  });

  it('should answer 404 for unknown routes and products', () => {
    expect(request('GET', '/api/unknown').status).toBe(404);
    expect(request('GET', '/api/products/99').status).toBe(404);
    expect(request('DELETE', '/api/products').status).toBe(404);
  });
});
