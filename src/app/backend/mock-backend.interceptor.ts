import {
  HttpErrorResponse,
  HttpHeaders,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { defer, mergeMap, Observable, throwError, timer } from 'rxjs';
import { handleMockRequest, MockResponse } from './mock-routes';

interface RequestHistory {
  attempts: number;
  firstSeenAt: number;
}

@Injectable({ providedIn: 'root' })
export class MockBackendState {
  private readonly historyByKey = new Map<string, RequestHistory>();

  public registerAttempt(key: string, now: number): RequestHistory {
    const history = this.historyByKey.get(key) ?? { attempts: 0, firstSeenAt: now };
    const updatedHistory = { ...history, attempts: history.attempts + 1 };

    this.historyByKey.set(key, updatedHistory);
    return updatedHistory;
  }

  public reset(): void {
    this.historyByKey.clear();
  }
}

const STATUS_TEXT: Record<number, string> = {
  200: 'OK',
  201: 'Created',
  401: 'Unauthorized',
  404: 'Not Found',
  429: 'Too Many Requests',
  500: 'Internal Server Error',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
};

const toObservable = (
  request: HttpRequest<unknown>,
  response: MockResponse,
): Observable<HttpResponse<unknown>> =>
  timer(response.latencyMs).pipe(
    mergeMap(() => {
      const init = {
        url: request.urlWithParams,
        status: response.status,
        statusText: STATUS_TEXT[response.status] ?? 'Unknown',
        headers: new HttpHeaders(response.headers ?? {}),
      };

      return response.status < 400
        ? [new HttpResponse({ ...init, body: response.body })]
        : throwError(() => new HttpErrorResponse({ ...init, error: response.body }));
    }),
  );

export const mockBackendInterceptor: HttpInterceptorFn = (request, next) => {
  const url = new URL(request.urlWithParams, 'http://mock.local');

  if (!url.pathname.startsWith('/api/')) {
    return next(request);
  }
  const state = inject(MockBackendState);

  return defer(() => {
    const now = Date.now();
    const history = state.registerAttempt(`${request.method} ${request.urlWithParams}`, now);

    return toObservable(
      request,
      handleMockRequest({
        method: request.method,
        path: url.pathname,
        attempt: history.attempts,
        firstSeenAt: history.firstSeenAt,
        now,
      }),
    );
  });
};
