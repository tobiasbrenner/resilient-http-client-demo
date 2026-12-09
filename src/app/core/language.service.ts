import { computed, DOCUMENT, effect, inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

export type Language = 'en' | 'de';

export const LANGUAGES: Language[] = ['en', 'de'];
export const FALLBACK_LANGUAGE: Language = 'en';

const STORAGE_KEY = 'resilient-http-client-demo.language';

const isLanguage = (value: unknown): value is Language => LANGUAGES.includes(value as Language);

export const detectLanguage = (): Language => {
  const storedLanguage = globalThis.localStorage?.getItem(STORAGE_KEY);

  if (isLanguage(storedLanguage)) {
    return storedLanguage;
  }
  return globalThis.navigator?.language?.startsWith('de') ? 'de' : FALLBACK_LANGUAGE;
};

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly translateService = inject(TranslateService);
  private readonly document = inject(DOCUMENT);

  public readonly language = computed<Language>(() => {
    const language = this.translateService.currentLang();

    return isLanguage(language) ? language : FALLBACK_LANGUAGE;
  });

  constructor() {
    effect(() => {
      const language = this.language();

      this.document.documentElement.lang = language;
      globalThis.localStorage?.setItem(STORAGE_KEY, language);
    });
  }

  public use(language: Language): void {
    this.translateService.use(language).subscribe();
  }

  public formatTime(timestamp: number): string {
    return new Intl.DateTimeFormat(this.language(), { timeStyle: 'medium' }).format(timestamp);
  }

  public formatCurrency(value: number, currency = 'EUR'): string {
    return new Intl.NumberFormat(this.language(), { style: 'currency', currency }).format(value);
  }
}
