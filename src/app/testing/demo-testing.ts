import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { EnvironmentProviders, Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  provideRouter,
  withComponentInputBinding,
  withErrorBoundaries,
  withRouterResources,
} from '@angular/router';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { provideResilientHttpClient, resilienceInterceptor } from 'resilient-http-client';
import en from '../../../public/i18n/en.json';
import { routes } from '../app.routes';
import { mockBackendInterceptor } from '../backend/mock-backend.interceptor';
import { RESILIENCE_CONFIG_VALUE } from '../config/resilience.config';

export const provideDemoTesting = (): Array<Provider | EnvironmentProviders> => [
  provideRouter(routes, withComponentInputBinding(), withRouterResources(), withErrorBoundaries()),
  provideHttpClient(withInterceptors([resilienceInterceptor, mockBackendInterceptor])),
  provideResilientHttpClient({ ...RESILIENCE_CONFIG_VALUE, retryJitter: 'none' }),
  provideTranslateService({ fallbackLang: 'en', lang: 'en' }),
];

export const configureDemoTesting = (): void => {
  TestBed.configureTestingModule({ providers: provideDemoTesting() });
  TestBed.inject(TranslateService).setTranslation('en', en);
};

export const flush = async (milliseconds: number): Promise<void> => {
  await vi.advanceTimersByTimeAsync(milliseconds);
  TestBed.tick();
  await vi.advanceTimersByTimeAsync(0);
  TestBed.tick();
};
