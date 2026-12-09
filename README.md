# Resilient HTTP Client – Demo

Interactive demo of [**resilient-http-client**][library], an Angular library for resilient HTTP requests with
retries, jitter, exponential backoff, `Retry-After` support, user decisions, failover responses, signals and an
interceptor for `httpResource`.

**Live demo:** <https://tobiasbrenner.github.io/resilient-http-client-demo/>

## Purpose

Resilience is hard to explain with code alone. This demo shows **what users see** while the library deals with slow,
flaky, rate limited and failing backends:

- loading skeletons and a global "taking longer than usual" hint,
- a central **request monitor** with pending, retrying and waiting requests incl. retry countdowns,
- a live **event log** of everything the library reports,
- **toast notifications** for errors, fallback data, server back pressure and recovered requests,
- a **retry dialog** with countdown when the server asks for a long `Retry-After`,
- Angular's **error boundaries** (`@boundary` and router `errorComponent`) on top of resilient resources.

There is no real server. A **simulated backend** (an `HttpInterceptorFn`) answers all `/api` requests in the browser
with deterministic latency and failures, so every scenario is reproducible and the demo runs on GitHub Pages.

## Scenarios

| Page | Scenario | Library features |
|------|----------|------------------|
| Scenarios | Healthy endpoint | events, request state |
| Scenarios | Slow endpoint (4.5 s) | `isDelayedAfterMs`, `delayedRequests()` |
| Scenarios | Flaky endpoint (3 × 503) | `createExponentialBackoff`, `retryJitter` |
| Scenarios | Rate limited (429, `Retry-After: 5`) | Retry-After handling |
| Scenarios | Maintenance (503, `Retry-After: 45`) | `maxRetryAfterMs`, `waitForUserDecision`, `retryAt` |
| Scenarios | Recommendations (always 500) | `failoverResponse`, typed topics |
| Scenarios | Account (401) | not retryable status codes, localized `failMessage` keys |
| Scenarios | Order without / with opt-in | `post`, `retryOnMethodList`, `Idempotency-Key` |
| Signals & boundaries | Product details | `resilientResource()` inside `@boundary` with `$reset()` |
| Signals & boundaries | Prices | `httpResource()` + `resilienceInterceptor` + `resilienceContext()` |
| Router | Product pages | router resources, `withErrorBoundaries()`, `errorComponent` |

## What to look at in the code

| File | Shows |
|------|-------|
| [`src/app/app.config.ts`](src/app/app.config.ts) | Setup: `provideResilientHttpClient`, interceptor order, router features, ngx-translate |
| [`src/app/config/resilience.config.ts`](src/app/config/resilience.config.ts) | Global config, topic overrides, `failMessage` translation keys |
| [`src/app/config/resilience.topics.ts`](src/app/config/resilience.topics.ts) | Typed topics via `ResilienceTopicRegistry` |
| [`src/app/feedback/resilience-feedback.service.ts`](src/app/feedback/resilience-feedback.service.ts) | Events → toasts |
| [`src/app/monitor/request-monitor.ts`](src/app/monitor/request-monitor.ts) | State signals → request monitor |
| [`src/app/feedback/decision-dialog.ts`](src/app/feedback/decision-dialog.ts) | User decision with `retry()` / `cancel()` and `retryAt` countdown |
| [`src/app/pages/signals/signals-page.html`](src/app/pages/signals/signals-page.html) | `@boundary` + `$reset()` around a resilient resource |
| [`src/app/app.routes.ts`](src/app/app.routes.ts) | Router resources with `httpResource` + `resilienceContext` and `errorComponent` |
| [`src/app/backend/mock-routes.ts`](src/app/backend/mock-routes.ts) | The simulated endpoints |

## Internationalization

All texts, including the `failMessage` values of the resilience config, are translation keys. They are translated in
the UI with [ngx-translate](https://github.com/ngx-translate/core) (`public/i18n/en.json`, `public/i18n/de.json`). The
language can be switched at runtime and is stored in the local storage. A test makes sure both languages contain the
same keys.

## Getting started

Requirements: Node.js as defined in [`.nvmrc`](.nvmrc) and Yarn 1.

```shell
nvm use
yarn install
yarn start
```

Open <http://localhost:4200>.

### Using a local build of the library

The demo depends on the published `resilient-http-client` package. To test unpublished library changes, clone both
repositories next to each other:

```
development/
├── resilient-http-service        # library
└── resilient-http-client-demo    # this demo
```

```shell
yarn --cwd ../resilient-http-service install
yarn lib:refresh      # builds the library and switches the dependency to the local build
yarn start
```

Run `yarn lib:refresh` again after every library change. `yarn lib:published` switches back to the published
package. Do not commit `package.json` and `yarn.lock` while they point to the local build.

## Scripts

| Command             | Description |
|---------------------|-------------|
| `yarn start`        | Development server |
| `yarn build`        | Production build |
| `yarn build:pages`  | Production build with the base href for GitHub Pages |
| `yarn test`         | Unit and integration tests (Vitest) |
| `yarn format`       | Format sources with Prettier |
| `yarn lib:refresh`  | Build the local library and use it as dependency |
| `yarn lib:local`    | Use the local library build as dependency |
| `yarn lib:published`| Use the published library from npm |

## Deployment

The [CI workflow](.github/workflows/ci.yml) builds and tests every push and deploys `main` to GitHub Pages. Enable
it once in the repository settings: **Settings → Pages → Source: GitHub Actions**.

## Links

- Library: [tobiasbrenner/resilient-http-service][library]
- Documentation: [developer documentation][docs]
- npm: [resilient-http-client](https://www.npmjs.com/package/resilient-http-client)

## License

[MIT](LICENSE)

[library]: https://github.com/tobiasbrenner/resilient-http-service
[docs]: https://github.com/tobiasbrenner/resilient-http-service/blob/main/docs/README.md
