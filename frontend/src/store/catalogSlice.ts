import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { COUPONS, INITIAL_PRODUCTS, INITIAL_REVIEWS } from '@/data/catalog';
import { Coupon, Product, Review } from '@/types';
import {
  couponService,
  healthService,
  productService,
} from '@/services/shopService';

const CATALOG_STORAGE_KEY = 'arpitha_catalog_meta_v2';

export type BackendStatus = 'checking' | 'mongodb' | 'in-memory-fallback' | 'offline-cache';

interface CatalogState {
  products: Product[];
  reviews: Review[];
  coupons: Coupon[];
  backendStatus: BackendStatus;
  recentlyViewedIds: string[];
  comparisonIds: string[];
  recentSearches: string[];
  quickViewProductId: string | null;
  searchOverlayOpen: boolean;
  compareModalOpen: boolean;
}

function loadMeta() {
  try {
    const raw = localStorage.getItem(CATALOG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        recentlyViewedIds: Array.isArray(parsed.recentlyViewedIds)
          ? parsed.recentlyViewedIds
          : [],
        recentSearches: Array.isArray(parsed.recentSearches)
          ? parsed.recentSearches
          : [],
        customProducts: Array.isArray(parsed.products) ? parsed.products : null,
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : null,
        coupons: Array.isArray(parsed.coupons) ? parsed.coupons : null,
      };
    }
  } catch {
    // ignore
  }
  return {
    recentlyViewedIds: [],
    recentSearches: [],
    customProducts: null,
    reviews: null,
    coupons: null,
  };
}

function persistMeta(state: CatalogState) {
  try {
    localStorage.setItem(
      CATALOG_STORAGE_KEY,
      JSON.stringify({
        recentlyViewedIds: state.recentlyViewedIds,
        recentSearches: state.recentSearches,
        products: state.products,
        reviews: state.reviews,
        coupons: state.coupons,
      })
    );
  } catch {
    // ignore
  }
}

export const syncCatalogFromBackend = createAsyncThunk(
  'catalog/syncFromBackend',
  async () => {
    const health = await healthService.check();
    if (!health) {
      return { status: 'offline-cache' as BackendStatus, products: null, reviews: null, coupons: null };
    }
    const [products, reviews, coupons] = await Promise.all([
      productService.fetchProducts(),
      productService.fetchAllReviews(),
      couponService.fetchCoupons(),
    ]);
    return {
      status: health.database as BackendStatus,
      products,
      reviews,
      coupons,
    };
  }
);

const meta = loadMeta();

const initialState: CatalogState = {
  products: import.meta.env.DEV ? meta.customProducts ?? INITIAL_PRODUCTS : [],
  reviews: import.meta.env.DEV ? meta.reviews ?? INITIAL_REVIEWS : [],
  coupons: import.meta.env.DEV ? meta.coupons ?? COUPONS : [],
  backendStatus: 'checking',
  recentlyViewedIds: meta.recentlyViewedIds,
  comparisonIds: [],
  recentSearches: meta.recentSearches,
  quickViewProductId: null,
  searchOverlayOpen: false,
  compareModalOpen: false,
};

const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {
    recordRecentlyViewed(state, action: PayloadAction<string>) {
      const id = action.payload;
      state.recentlyViewedIds = [
        id,
        ...state.recentlyViewedIds.filter((item) => item !== id),
      ].slice(0, 8);
      persistMeta(state);
    },
    toggleComparison(state, action: PayloadAction<string>) {
      const id = action.payload;
      if (state.comparisonIds.includes(id)) {
        state.comparisonIds = state.comparisonIds.filter((c) => c !== id);
      } else if (state.comparisonIds.length < 4) {
        state.comparisonIds.push(id);
      }
    },
    clearComparison(state) {
      state.comparisonIds = [];
      state.compareModalOpen = false;
    },
    setCompareModalOpen(state, action: PayloadAction<boolean>) {
      state.compareModalOpen = action.payload;
    },
    setQuickViewProductId(state, action: PayloadAction<string | null>) {
      state.quickViewProductId = action.payload;
    },
    setSearchOverlayOpen(state, action: PayloadAction<boolean>) {
      state.searchOverlayOpen = action.payload;
    },
    addRecentSearch(state, action: PayloadAction<string>) {
      const term = action.payload.trim();
      if (!term) return;
      state.recentSearches = [
        term,
        ...state.recentSearches.filter((s) => s.toLowerCase() !== term.toLowerCase()),
      ].slice(0, 6);
      persistMeta(state);
    },
    addReview(state, action: PayloadAction<Omit<Review, 'id' | 'createdAt'>>) {
      const review: Review = {
        ...action.payload,
        id: `rev-${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      state.reviews.unshift(review);
      const product = state.products.find((p) => p.id === review.productId);
      if (product) {
        const prodReviews = state.reviews.filter((r) => r.productId === product.id);
        const avg =
          prodReviews.reduce((sum, r) => sum + r.rating, 0) / prodReviews.length;
        product.rating = Number(avg.toFixed(1));
        product.reviewCount += 1;
      }
      persistMeta(state);
    },
    upsertProduct(state, action: PayloadAction<Product>) {
      const idx = state.products.findIndex((p) => p.id === action.payload.id);
      if (idx !== -1) {
        state.products[idx] = action.payload;
      } else {
        state.products.unshift(action.payload);
      }
      persistMeta(state);
    },
    deleteProduct(state, action: PayloadAction<string>) {
      state.products = state.products.filter((p) => p.id !== action.payload);
      persistMeta(state);
    },
    updateProductStock(
      state,
      action: PayloadAction<{ productId: string; stock: number }>
    ) {
      const prod = state.products.find((p) => p.id === action.payload.productId);
      if (prod) {
        prod.stock = Math.max(0, action.payload.stock);
        persistMeta(state);
      }
    },
    upsertCoupon(state, action: PayloadAction<Coupon>) {
      const idx = state.coupons.findIndex((c) => c.code === action.payload.code);
      if (idx !== -1) state.coupons[idx] = action.payload;
      else state.coupons.unshift(action.payload);
      persistMeta(state);
    },
    deleteCouponEntry(state, action: PayloadAction<string>) {
      state.coupons = state.coupons.filter((c) => c.code !== action.payload);
      persistMeta(state);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(syncCatalogFromBackend.fulfilled, (state, action) => {
      state.backendStatus = action.payload.status;
      if (action.payload.products) {
        state.products = action.payload.products;
      }
      if (action.payload.reviews) {
        state.reviews = action.payload.reviews;
      }
      if (action.payload.coupons) {
        state.coupons = action.payload.coupons;
      }
      persistMeta(state);
    });
  },
});

export const {
  recordRecentlyViewed,
  toggleComparison,
  clearComparison,
  setCompareModalOpen,
  setQuickViewProductId,
  setSearchOverlayOpen,
  addRecentSearch,
  addReview,
  upsertProduct,
  deleteProduct,
  updateProductStock,
  upsertCoupon,
  deleteCouponEntry,
} = catalogSlice.actions;

export default catalogSlice.reducer;
