import { TestBed } from '@angular/core/testing';
import { Mock } from 'vitest';
import { ResilienceEvent, ResilienceEventsService } from 'resilient-http-client';
import { DemoApiService } from '../../api/demo-api.service';
import { ResilienceFeedbackService } from '../../feedback/resilience-feedback.service';
import { ToastService } from '../../feedback/toast.service';
import { configureDemoTesting, flush } from '../../testing/demo-testing';

describe('Scenarios with the simulated backend', () => {
  let api: DemoApiService;
  let toastService: ToastService;
  let eventList: ResilienceEvent[];
  let result: Mock<(value: unknown) => void>;
  let error: Mock<(error: unknown) => void>;

  beforeEach(() => {
    vi.useFakeTimers();
    configureDemoTesting();
    TestBed.inject(ResilienceFeedbackService).start();
    api = TestBed.inject(DemoApiService);
    toastService = TestBed.inject(ToastService);
    eventList = [];
    TestBed.inject(ResilienceEventsService).events$.subscribe((event) => eventList.push(event));
    result = vi.fn<(value: unknown) => void>();
    error = vi.fn<(error: unknown) => void>();
  });

  afterEach(() => vi.useRealTimers());

  const eventTypes = (): string[] => eventList.map((event) => event.type);

  it('should load a healthy endpoint without retries', async () => {
    api.productList(1).subscribe(result);
    await flush(1000);

    expect(result).toHaveBeenCalledWith(
      expect.arrayContaining([expect.objectContaining({ id: '1' })]),
    );
    expect(eventTypes()).toEqual(['start', 'finalize']);
  });

  it('should mark a slow endpoint as delayed', async () => {
    api.annualReport(1).subscribe(result);
    await flush(2000);

    expect(TestBed.inject(ResilienceEventsService).delayedRequests().length).toBe(1);
    await flush(3000);
    expect(result).toHaveBeenCalled();
  });

  it('should recover a flaky endpoint with exponential backoff and notify the user', async () => {
    api.stock(1).subscribe(result);
    await flush(10000);

    expect(result).toHaveBeenCalledWith({ productId: '1', available: 42 });
    expect(
      eventList.filter((event) => event.type === 'retry').map((event) => event.nextRetryInMs),
    ).toEqual([1000, 2000, 4000]);
    expect(toastService.toasts()).toContainEqual(
      expect.objectContaining({
        type: 'success',
        messageKey: 'toast.recovered.message',
        params: { retryCount: 3 },
      }),
    );
  });

  it('should respect the Retry-After header of a rate limited endpoint', async () => {
    api.search(1).subscribe(result);
    await flush(1000);

    expect(eventList.find((event) => event.type === 'retry')).toEqual(
      expect.objectContaining({ nextRetryInMs: 5000, retryAfterMs: 5000 }),
    );
    expect(toastService.toasts()).toContainEqual(expect.objectContaining({ type: 'warning' }));
    expect(result).not.toHaveBeenCalled();
    await flush(5000);
    expect(result).toHaveBeenCalled();
  });

  it('should wait for the user decision and the remaining Retry-After time during maintenance', async () => {
    const events = TestBed.inject(ResilienceEventsService);

    api.inventorySync(1).subscribe(result);
    await flush(1000);

    const [waitingRequest] = events.requestsWaitingForUserDecision();

    expect(waitingRequest.retryAt).toBeGreaterThan(Date.now() + 40000);
    waitingRequest.retry();
    await flush(30000);
    expect(result).not.toHaveBeenCalled();
    await flush(16000);
    expect(result).toHaveBeenCalledWith(expect.objectContaining({ syncedItems: 1337 }));
  });

  it('should show the failover response and inform the user', async () => {
    api.recommendations(1).subscribe(result);
    await flush(10000);

    expect(result).toHaveBeenCalledWith([
      expect.objectContaining({ personalized: false }),
      expect.objectContaining({ personalized: false }),
    ]);
    expect(toastService.toasts()).toContainEqual(
      expect.objectContaining({ type: 'info', messageKey: 'toast.failover.message' }),
    );
  });

  it('should not retry a 401 and show the localized fail message key', async () => {
    api.account(1).subscribe({ error });
    await flush(1000);

    expect(error).toHaveBeenCalled();
    expect(eventTypes()).toEqual(['start', 'fail', 'finalize']);
    expect(toastService.toasts()).toContainEqual(
      expect.objectContaining({ type: 'error', messageKey: 'error.account', topic: 'ACCOUNT' }),
    );
  });

  it('should not retry a POST without opt-in', async () => {
    api.placeOrder(1, 'PLACE_ORDER').subscribe({ error });
    await flush(5000);

    expect(error).toHaveBeenCalled();
    expect(eventTypes()).not.toContain('retry');
  });

  it('should retry a POST with opt-in', async () => {
    api.placeOrder(1, 'PLACE_ORDER_IDEMPOTENT').subscribe(result);
    await flush(5000);

    expect(result).toHaveBeenCalledWith(expect.objectContaining({ status: 'confirmed' }));
    expect(eventTypes()).toContain('retry');
  });
});
