import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { configureDemoTesting, flush } from '../../testing/demo-testing';

describe('Router demo', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    vi.useFakeTimers();
    configureDemoTesting();
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => vi.useRealTimers());

  const navigate = async (url: string): Promise<HTMLElement> => {
    const navigation = harness.navigateByUrl(url);

    await flush(0);
    await navigation;
    return harness.routeNativeElement as HTMLElement;
  };

  it('should load a product page via a resilient router resource', async () => {
    const element = await navigate('/router/products/2');

    await flush(3000);
    expect(element.textContent).toContain('Flaky Widget');
  });

  it('should show the route errorComponent when the resource finally failed', async () => {
    const element = await navigate('/router/products/4');

    await flush(5000);
    expect(element.querySelector('app-route-product-error')?.textContent).toContain(
      'The product page could not be shown',
    );
  });
});
