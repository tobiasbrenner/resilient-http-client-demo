import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { configureDemoTesting } from './testing/demo-testing';

describe('App', () => {
  beforeEach(() => configureDemoTesting());

  it('should render the shell with navigation, monitor and event log', async () => {
    const fixture = TestBed.createComponent(App);

    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('h1')?.textContent).toContain('Resilient HTTP Client');
    expect(element.querySelectorAll('.app-nav a').length).toBe(3);
    expect(element.textContent).toContain('Request monitor');
    expect(element.textContent).toContain('Event log');
  });
});
