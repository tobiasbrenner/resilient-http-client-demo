import { Component, computed, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ResilienceEventsService } from 'resilient-http-client';
import { ClockService } from '../core/clock.service';
import { LanguageService } from '../core/language.service';
import { topicLabelKey } from '../config/resilience.topics';

@Component({
  selector: 'app-decision-dialog',
  imports: [TranslatePipe],
  templateUrl: './decision-dialog.html',
})
export class DecisionDialog {
  private readonly events = inject(ResilienceEventsService);
  protected readonly clock = inject(ClockService);
  protected readonly languageService = inject(LanguageService);
  protected readonly topicLabelKey = topicLabelKey;

  protected readonly request = computed(() => this.events.requestsWaitingForUserDecision()[0]);
  protected readonly waitingCount = computed(
    () => this.events.requestsWaitingForUserDecision().length,
  );

  protected isRetryAllowedNow(retryAt: number | null): boolean {
    return retryAt === null || retryAt <= this.clock.now();
  }
}
