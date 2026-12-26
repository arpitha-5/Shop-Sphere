import { createSlice, PayloadAction } from '@reduxjs/toolkit';

const WISHLIST_STORAGE_KEY = 'arpitha_wishlist_v1';

interface WishlistEntry {
  productId: string;
  collection: string;
  addedAt: string;
}

interface WishlistState {
  entries: WishlistEntry[];
  collections: string[];
}

function loadWishlist(): WishlistState {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        entries: Array.isArray(parsed.entries) ? parsed.entries : [],
        collections:
          Array.isArray(parsed.collections) && parsed.collections.length > 0
            ? parsed.collections
            : ['Favorites', 'Autumn Wardrobe', 'Tech Setup', 'Gifts'],
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    entries: [
      { productId: 'men-01', collection: 'Autumn Wardrobe', addedAt: '2026-12-01' },
      { productId: 'women-01', collection: 'Favorites', addedAt: '2026-12-03' },
      { productId: 'elec-01', collection: 'Tech Setup', addedAt: '2026-12-06' },
    ],
    collections: ['Favorites', 'Autumn Wardrobe', 'Tech Setup', 'Gifts'],
  };
}

function persistWishlist(state: WishlistState) {
  try {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

const initialState: WishlistState = loadWishlist();

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleWishlist(
      state,
      action: PayloadAction<{ productId: string; collection?: string }>
    ) {
      const { productId, collection = 'Favorites' } = action.payload;
      const exists = state.entries.find((e) => e.productId === productId);
      if (exists) {
        state.entries = state.entries.filter((e) => e.productId !== productId);
      } else {
        state.entries.unshift({
          productId,
          collection,
          addedAt: new Date().toISOString().slice(0, 10),
        });
      }
      persistWishlist(state);
    },
    assignWishlistCollection(
      state,
      action: PayloadAction<{ productId: string; collection: string }>
    ) {
      const { productId, collection } = action.payload;
      const entry = state.entries.find((e) => e.productId === productId);
      if (entry) {
        entry.collection = collection;
      }
      if (!state.collections.includes(collection)) {
        state.collections.push(collection);
      }
      persistWishlist(state);
    },
    addWishlistCollection(state, action: PayloadAction<string>) {
      const name = action.payload.trim();
      if (name && !state.collections.includes(name)) {
        state.collections.push(name);
        persistWishlist(state);
      }
    },
    clearWishlist(state) {
      state.entries = [];
      persistWishlist(state);
    },
  },
});

export const {
  toggleWishlist,
  assignWishlistCollection,
  addWishlistCollection,
  clearWishlist,
} = wishlistSlice.actions;

export default wishlistSlice.reducer;
