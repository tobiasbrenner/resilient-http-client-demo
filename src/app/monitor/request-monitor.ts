import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ResilienceEventsService, ResilientRequestState } from 'resilient-http-client';
import { ClockService, formatRemaining } from '../core/clock.service';
import { topicLabelKey } from '../config/resilience.topics';

@Component({
  selector: 'app-request-monitor',
  imports: [TranslatePipe],
  templateUrl: './request-monitor.html',
})
export class RequestMonitor {
  protected readonly events = inject(ResilienceEventsService);
  protected readonly clock = inject(ClockService);
  protected readonly topicLabelKey = topicLabelKey;

  protected elapsed(request: ResilientRequestState): string {
    return formatRemaining(this.clock.now() - request.startedAt);
  }
}
