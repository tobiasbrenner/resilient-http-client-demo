import {
  Account,
  AnnualReport,
  InventorySync,
  Order,
  Price,
  Product,
  Recommendation,
  SearchResult,
  Stock,
} from '../api/models';

declare module 'resilient-http-client' {
  interface ResilienceTopicRegistry {
    PRODUCT_LIST: Product[];
    ANNUAL_REPORT: AnnualReport;
    STOCK: Stock;
    SEARCH: SearchResult;
    INVENTORY_SYNC: InventorySync;
    RECOMMENDATIONS: Recommendation[];
    ACCOUNT: Account;
    PLACE_ORDER: Order;
    PLACE_ORDER_IDEMPOTENT: Order;
    PRODUCT: Product;
    PRICES: Price[];
    ROUTE_PRODUCT: Product;
  }
}

export const topicLabelKey = (topic: string): string => `topic.${topic}`;
