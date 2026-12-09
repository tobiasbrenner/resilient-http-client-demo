import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ResilienceEvent, ResilienceEventsService } from 'resilient-http-client';
import { scan } from 'rxjs';
import { formatRemaining } from '../core/clock.service';
import { LanguageService } from '../core/language.service';
import { topicLabelKey } from '../config/resilience.topics';

const MAX_EVENTS = 50;

interface EventDetail {
  key: string;
  params: Record<string, string | number>;
}

@Component({
  selector: 'app-event-log',
  imports: [TranslatePipe],
  templateUrl: './event-log.html',
})
export class EventLog {
  protected readonly languageService = inject(LanguageService);
  protected readonly topicLabelKey = topicLabelKey;
  private readonly translateService = inject(TranslateService);
  private readonly clearedAt = signal(0);
  private readonly events = toSignal(
    inject(ResilienceEventsService).events$.pipe(
      scan((eventList: ResilienceEvent[], event) => [event, ...eventList].slice(0, MAX_EVENTS), []),
    ),
    { initialValue: [] },
  );

  protected readonly visibleEvents = computed(() =>
    this.events().filter((event) => event.timestamp >= this.clearedAt()),
  );

  protected clear(): void {
    this.clearedAt.set(Date.now() + 1);
  }

  protected detail(event: ResilienceEvent): EventDetail | null {
    this.languageService.language();

    switch (event.type) {
      case 'retry':
        return {
          key: 'eventLog.detail.retry',
          params: {
            retryCount: event.retryCount,
            remaining: formatRemaining(event.nextRetryInMs),
            status: event.failedOnStatusCode,
          },
        };
      case 'waitingForUserDecision':
        return {
          key: 'eventLog.detail.waiting',
          params: {
            status: event.failedOnStatusCode,
            retryAt: event.retryAt ? this.languageService.formatTime(event.retryAt) : '-',
          },
        };
      case 'fail':
        return { key: 'eventLog.detail.fail', params: { status: event.failedOnStatusCode ?? '-' } };
      case 'finalize':
        return {
          key: 'eventLog.detail.finalize',
          params: {
            outcome: this.translateService.instant(`outcome.${event.outcome}`),
            duration: formatRemaining(event.durationMs),
          },
        };
      default:
        return null;
    }
  }
}
