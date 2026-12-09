import { _ } from '@ngx-translate/core';
import { createExponentialBackoff, ResilienceConfig } from 'resilient-http-client';
import './resilience.topics';

export const RESILIENCE_CONFIG_VALUE: Partial<ResilienceConfig> = {
  isDelayedAfterMs: 1500,
  topicToConfigDict: {
    PRODUCT_LIST: {
      failMessage: _('error.productList'),
    },
    ANNUAL_REPORT: {
      failMessage: _('error.annualReport'),
    },
    STOCK: {
      retryIntervalInMillisList: createExponentialBackoff({ retries: 4, initialDelayMs: 1000 }),
      failMessage: _('error.stock'),
    },
    SEARCH: {
      failMessage: _('error.search'),
    },
    INVENTORY_SYNC: {
      waitForUserDecision: true,
      failMessage: _('error.inventorySync'),
    },
    RECOMMENDATIONS: {
      failoverResponse: [
        { title: 'Bestseller: Resilience Handbook', personalized: false },
        { title: 'Bestseller: Retry Patterns', personalized: false },
      ],
      failMessage: _('error.recommendations'),
    },
    ACCOUNT: {
      failMessage: _('error.account'),
    },
    PLACE_ORDER: {
      failMessage: _('error.placeOrder'),
    },
    PLACE_ORDER_IDEMPOTENT: {
      retryOnMethodList: ['POST'],
      retryIntervalInMillisList: [1000, 2000],
      failMessage: _('error.placeOrder'),
    },
    PRODUCT: {
      retryIntervalInMillisList: [500, 1000],
      failMessage: _('error.product'),
    },
    PRICES: {
      failMessage: _('error.prices'),
    },
    ROUTE_PRODUCT: {
      retryIntervalInMillisList: [500, 1000],
      failMessage: _('error.routeProduct'),
    },
  },
};
