import {
  SEED_COUPONS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
} from '../data/seedCatalog.js';

export const memoryStore = {
  users: [],
  products: [...SEED_PRODUCTS],
  reviews: [...SEED_REVIEWS],
  coupons: [...SEED_COUPONS],
  orders: [],
  addresses: [],
  subscribers: [],
  carts: new Map(),
  processedPayments: new Set(),
};
