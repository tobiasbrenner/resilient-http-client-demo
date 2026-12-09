import { Component, computed, inject } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ResilienceEventsService } from 'resilient-http-client';
import { LanguageService } from '../core/language.service';
import { topicLabelKey } from '../config/resilience.topics';

@Component({
  selector: 'app-delayed-banner',
  imports: [TranslatePipe],
  templateUrl: './delayed-banner.html',
})
export class DelayedBanner {
  private readonly events = inject(ResilienceEventsService);
  private readonly translateService = inject(TranslateService);
  private readonly languageService = inject(LanguageService);

  protected readonly delayedTopics = computed(() =>
    this.events.delayedRequests().map((request) => request.topic),
  );

  protected topicNames(): string {
    this.languageService.language();

    return this.delayedTopics()
      .map((topic) => this.translateService.instant(topicLabelKey(topic)))
      .join(', ');
  }
}
