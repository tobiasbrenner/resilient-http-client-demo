import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { MockBackendState } from './backend/mock-backend.interceptor';
import { Language, LANGUAGES, LanguageService } from './core/language.service';
import { DecisionDialog } from './feedback/decision-dialog';
import { DelayedBanner } from './feedback/delayed-banner';
import { ToastOutlet } from './feedback/toast-outlet';
import { ToastService } from './feedback/toast.service';
import { EventLog } from './monitor/event-log';
import { RequestMonitor } from './monitor/request-monitor';

@Component({
  selector: 'app-root',
  imports: [
    TranslatePipe,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    DelayedBanner,
    DecisionDialog,
    ToastOutlet,
    RequestMonitor,
    EventLog,
  ],
  templateUrl: './app.html',
})
export class App {
  protected readonly languageService = inject(LanguageService);
  protected readonly languages = LANGUAGES;
  private readonly mockBackendState = inject(MockBackendState);
  private readonly toastService = inject(ToastService);

  protected readonly libraryUrl = 'https://github.com/tobiasbrenner/resilient-http-service';
  protected readonly docsUrl =
    'https://github.com/tobiasbrenner/resilient-http-service/blob/main/docs/README.md';

  protected changeLanguage(language: string): void {
    this.languageService.use(language as Language);
  }

  protected resetBackend(): void {
    this.mockBackendState.reset();
    this.toastService.show({
      type: 'info',
      titleKey: 'app.resetBackend',
      messageKey: 'app.backendReset',
    });
  }
}
