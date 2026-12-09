import { JsonPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, input, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ResilienceEventsService, ResilienceRequestOutcome } from 'resilient-http-client';
import { filter, Subscription, take } from 'rxjs';
import { DemoApiService } from '../../api/demo-api.service';
import { ClockService } from '../../core/clock.service';
import { Skeleton } from '../../shared/skeleton';
import { Scenario } from './scenarios';

type CardStatus = 'idle' | 'loading' | ResilienceRequestOutcome;

@Component({
  selector: 'app-scenario-card',
  imports: [TranslatePipe, JsonPipe, Skeleton],
  templateUrl: './scenario-card.html',
})
export class ScenarioCard {
  public readonly scenario = input.required<Scenario>();

  private readonly api = inject(DemoApiService);
  private readonly events = inject(ResilienceEventsService);
  protected readonly clock = inject(ClockService);
  private subscription = new Subscription();

  protected readonly status = signal<CardStatus>('idle');
  protected readonly data = signal<unknown>(undefined);
  protected readonly activeRequest = computed(() =>
    this.events.activeRequests().find((request) => request.topic === this.scenario().topic),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => this.subscription.unsubscribe());
  }

  protected key(suffix: 'title' | 'description' | 'expectation'): string {
    return `scenario.${this.scenario().id}.${suffix}`;
  }

  protected run(): void {
    const scenario = this.scenario();

    this.subscription.unsubscribe();
    this.subscription = new Subscription();
    this.status.set('loading');
    this.data.set(undefined);
    this.subscription.add(
      this.events
        .on('finalize')
        .pipe(
          filter((event) => event.topic === scenario.topic),
          take(1),
        )
        .subscribe((event) => this.status.set(event.outcome)),
    );
    this.subscription.add(
      scenario.run(this.api, Date.now()).subscribe({
        next: (data) => this.data.set(data),
        error: () => this.data.set(undefined),
      }),
    );
  }

  protected cancel(): void {
    this.subscription.unsubscribe();
    this.status.set('cancelled');
  }
}
