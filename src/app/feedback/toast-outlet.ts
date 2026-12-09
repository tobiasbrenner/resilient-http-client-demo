import { Component, inject } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../core/language.service';
import { topicLabelKey } from '../config/resilience.topics';
import { Toast, ToastService } from './toast.service';

@Component({
  selector: 'app-toast-outlet',
  imports: [TranslatePipe],
  templateUrl: './toast-outlet.html',
})
export class ToastOutlet {
  protected readonly toastService = inject(ToastService);
  protected readonly languageService = inject(LanguageService);
  private readonly translateService = inject(TranslateService);

  protected params(toast: Toast): Record<string, string | number> {
    this.languageService.language();

    return toast.topic
      ? { ...toast.params, topic: this.translateService.instant(topicLabelKey(toast.topic)) }
      : toast.params;
  }
}
