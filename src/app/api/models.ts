export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
}

export interface AnnualReport {
  year: number;
  revenue: number;
  growth: number;
}

export interface Stock {
  productId: string;
  available: number;
}

export interface SearchResult {
  query: string;
  hits: string[];
}

export interface InventorySync {
  syncedItems: number;
  finishedAt: string;
}

export interface Recommendation {
  title: string;
  personalized: boolean;
}

export interface Account {
  name: string;
  email: string;
}

export interface Order {
  orderId: string;
  status: string;
}

export interface Price {
  productId: string;
  price: number;
  currency: string;
}
