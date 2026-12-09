import { DestroyRef, inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { _ } from '@ngx-translate/core';
import { ResilienceEventsService } from 'resilient-http-client';
import { formatRemaining } from '../core/clock.service';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class ResilienceFeedbackService {
  private readonly events = inject(ResilienceEventsService);
  private readonly toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly retryCountByRequestId = new Map<string, number>();
  private readonly retryAfterNotified = new Set<string>();

  public start(): void {
    this.events
      .on('retry')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((event) => {
        this.retryCountByRequestId.set(event.requestId, event.retryCount);
        if (event.retryAfterMs !== null && !this.retryAfterNotified.has(event.requestId)) {
          this.retryAfterNotified.add(event.requestId);
          this.toastService.show({
            type: 'warning',
            titleKey: _('toast.retryAfter.title'),
            messageKey: _('toast.retryAfter.message'),
            topic: event.topic,
            params: { remaining: formatRemaining(event.nextRetryInMs) },
          });
        }
      });

    this.events
      .on('fail')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((event) =>
        this.toastService.show(
          event.hasFailoverResponse
            ? {
                type: 'info',
                titleKey: _('toast.failover.title'),
                messageKey: _('toast.failover.message'),
                topic: event.topic,
              }
            : {
                type: 'error',
                titleKey: _('toast.error.title'),
                messageKey: event.message || _('error.generic'),
                topic: event.topic,
                retryAt: event.retryAt,
              },
        ),
      );

    this.events
      .on('finalize')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((event) => {
        const retryCount = this.retryCountByRequestId.get(event.requestId) ?? 0;

        if (event.outcome === 'success' && retryCount > 0) {
          this.toastService.show({
            type: 'success',
            titleKey: _('toast.recovered.title'),
            messageKey: _('toast.recovered.message'),
            topic: event.topic,
            params: { retryCount },
          });
        }
        this.retryCountByRequestId.delete(event.requestId);
        this.retryAfterNotified.delete(event.requestId);
      });
  }
}
