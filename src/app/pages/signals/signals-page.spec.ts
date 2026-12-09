import { TestBed } from '@angular/core/testing';
import { configureDemoTesting, flush } from '../../testing/demo-testing';
import { SignalsPage } from './signals-page';

describe('SignalsPage', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    configureDemoTesting();
  });

  afterEach(() => vi.useRealTimers());

  const clickButton = (element: HTMLElement, text: string): void => {
    const button = Array.from(element.querySelectorAll('button')).find((candidate) =>
      candidate.textContent?.includes(text),
    );

    button?.click();
  };

  it('should show a skeleton while loading and the product afterwards', async () => {
    const fixture = TestBed.createComponent(SignalsPage);
    const element = fixture.nativeElement as HTMLElement;

    await flush(0);
    expect(element.querySelector('app-product-details .skeleton')).not.toBeNull();
    await flush(1000);
    expect(element.querySelector('app-product-details')?.textContent).toContain('Circuit Breaker');
  });

  it('should show the @boundary fallback after the resilient resource failed and recover via $reset', async () => {
    const fixture = TestBed.createComponent(SignalsPage);
    const element = fixture.nativeElement as HTMLElement;

    await flush(0);
    clickButton(element, '#4');
    await flush(5000);

    expect(element.querySelector('app-product-details')).toBeNull();
    expect(element.querySelector('app-error-panel')?.textContent).toContain(
      'This part of the page failed',
    );

    clickButton(element, 'Try again ($reset)');
    await flush(2000);

    expect(element.querySelector('app-error-panel')).toBeNull();
    expect(element.querySelector('app-product-details')?.textContent).toContain('Broken Gizmo');
  });

  it('should load prices with httpResource through the resilience interceptor', async () => {
    const fixture = TestBed.createComponent(SignalsPage);
    const element = fixture.nativeElement as HTMLElement;

    await flush(3000);
    expect(element.querySelector('app-prices-panel table')?.textContent).toContain('#4');
  });
});
