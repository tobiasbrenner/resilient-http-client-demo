import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  provideRouter,
  withComponentInputBinding,
  withErrorBoundaries,
  withRouterResources,
} from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { provideResilientHttpClient, resilienceInterceptor } from 'resilient-http-client';
import { routes } from './app.routes';
import { mockBackendInterceptor } from './backend/mock-backend.interceptor';
import { RESILIENCE_CONFIG_VALUE } from './config/resilience.config';
import { detectLanguage, FALLBACK_LANGUAGE, LanguageService } from './core/language.service';
import { ResilienceFeedbackService } from './feedback/resilience-feedback.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withRouterResources(),
      withErrorBoundaries({
        onError: (error) => console.warn('[router error boundary]', error.message),
      }),
    ),
    provideHttpClient(
      withFetch(),
      withInterceptors([resilienceInterceptor, mockBackendInterceptor]),
    ),
    provideResilientHttpClient(RESILIENCE_CONFIG_VALUE),
    provideTranslateService({
      loader: provideTranslateHttpLoader({
        prefix: './i18n/',
        suffix: '.json',
        useHttpBackend: true,
      }),
      fallbackLang: FALLBACK_LANGUAGE,
      lang: detectLanguage(),
    }),
    provideAppInitializer(() => {
      inject(LanguageService);
      inject(ResilienceFeedbackService).start();
    }),
  ],
};
