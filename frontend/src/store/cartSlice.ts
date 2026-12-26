import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartItem, Coupon, Product } from '@/types';
import { COUPONS } from '@/data/catalog';

const CART_STORAGE_KEY = 'arpitha_cart_v1';

interface CartState {
  items: CartItem[];
  savedForLater: CartItem[];
  appliedCoupon: Coupon | null;
  drawerOpen: boolean;
}

function loadCartState(): Pick<CartState, 'items' | 'savedForLater' | 'appliedCoupon'> {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        items: Array.isArray(parsed.items) ? parsed.items : [],
        savedForLater: Array.isArray(parsed.savedForLater) ? parsed.savedForLater : [],
        appliedCoupon: parsed.appliedCoupon ?? null,
      };
    }
  } catch {
    // ignore storage error
  }
  return {
    items: [],
    savedForLater: [],
    appliedCoupon: null,
  };
}

function persistCart(state: CartState) {
  try {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        items: state.items,
        savedForLater: state.savedForLater,
        appliedCoupon: state.appliedCoupon,
      })
    );
  } catch {
    // ignore storage error
  }
}

const loaded = loadCartState();

const initialState: CartState = {
  items: loaded.items,
  savedForLater: loaded.savedForLater,
  appliedCoupon: loaded.appliedCoupon,
  drawerOpen: false,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(
      state,
      action: PayloadAction<{
        product: Product;
        quantity?: number;
        selectedColor?: string;
        selectedSize?: string;
        openDrawer?: boolean;
      }>
    ) {
      const {
        product,
        quantity = 1,
        selectedColor = product.colors[0]?.name ?? 'Default',
        selectedSize = product.sizes[0] ?? 'One Size',
        openDrawer = true,
      } = action.payload;

      const existing = state.items.find(
        (item) =>
          item.productId === product.id &&
          item.selectedColor === selectedColor &&
          item.selectedSize === selectedSize
      );

      if (existing) {
        existing.quantity = Math.min(product.stock || 99, existing.quantity + quantity);
      } else {
        state.items.push({
          productId: product.id,
          product,
          quantity: Math.min(product.stock || 99, Math.max(1, quantity)),
          selectedColor,
          selectedSize,
        });
      }

      if (openDrawer) {
        state.drawerOpen = true;
      }
      persistCart(state);
    },
    removeFromCart(
      state,
      action: PayloadAction<{ productId: string; selectedColor: string; selectedSize: string }>
    ) {
      const { productId, selectedColor, selectedSize } = action.payload;
      state.items = state.items.filter(
        (item) =>
          !(
            item.productId === productId &&
            item.selectedColor === selectedColor &&
            item.selectedSize === selectedSize
          )
      );
      persistCart(state);
    },
    updateQuantity(
      state,
      action: PayloadAction<{
        productId: string;
        selectedColor: string;
        selectedSize: string;
        quantity: number;
      }>
    ) {
      const { productId, selectedColor, selectedSize, quantity } = action.payload;
      const item = state.items.find(
        (i) =>
          i.productId === productId &&
          i.selectedColor === selectedColor &&
          i.selectedSize === selectedSize
      );
      if (item) {
        if (quantity <= 0) {
          state.items = state.items.filter((i) => i !== item);
        } else {
          item.quantity = Math.min(item.product.stock || 99, quantity);
        }
      }
      persistCart(state);
    },
    saveForLater(
      state,
      action: PayloadAction<{ productId: string; selectedColor: string; selectedSize: string }>
    ) {
      const { productId, selectedColor, selectedSize } = action.payload;
      const idx = state.items.findIndex(
        (i) =>
          i.productId === productId &&
          i.selectedColor === selectedColor &&
          i.selectedSize === selectedSize
      );
      if (idx !== -1) {
        const [removed] = state.items.splice(idx, 1);
        const alreadySaved = state.savedForLater.some(
          (s) =>
            s.productId === removed.productId &&
            s.selectedColor === removed.selectedColor &&
            s.selectedSize === removed.selectedSize
        );
        if (!alreadySaved) {
          state.savedForLater.push(removed);
        }
      }
      persistCart(state);
    },
    moveToCartFromSaved(
      state,
      action: PayloadAction<{ productId: string; selectedColor: string; selectedSize: string }>
    ) {
      const { productId, selectedColor, selectedSize } = action.payload;
      const idx = state.savedForLater.findIndex(
        (i) =>
          i.productId === productId &&
          i.selectedColor === selectedColor &&
          i.selectedSize === selectedSize
      );
      if (idx !== -1) {
        const [saved] = state.savedForLater.splice(idx, 1);
        const existing = state.items.find(
          (i) =>
            i.productId === saved.productId &&
            i.selectedColor === saved.selectedColor &&
            i.selectedSize === saved.selectedSize
        );
        if (existing) {
          existing.quantity += saved.quantity;
        } else {
          state.items.push(saved);
        }
      }
      persistCart(state);
    },
    removeSavedItem(
      state,
      action: PayloadAction<{ productId: string; selectedColor: string; selectedSize: string }>
    ) {
      const { productId, selectedColor, selectedSize } = action.payload;
      state.savedForLater = state.savedForLater.filter(
        (i) =>
          !(
            i.productId === productId &&
            i.selectedColor === selectedColor &&
            i.selectedSize === selectedSize
          )
      );
      persistCart(state);
    },
    applyCouponCode(state, action: PayloadAction<string | Coupon>) {
      if (typeof action.payload === 'string') {
        const normalized = action.payload.trim().toUpperCase();
        state.appliedCoupon = COUPONS.find((c) => c.code === normalized) ?? null;
      } else {
        state.appliedCoupon = action.payload;
      }
      persistCart(state);
    },
    removeCoupon(state) {
      state.appliedCoupon = null;
      persistCart(state);
    },
    setCartDrawerOpen(state, action: PayloadAction<boolean>) {
      state.drawerOpen = action.payload;
    },
    clearCart(state) {
      state.items = [];
      state.appliedCoupon = null;
      persistCart(state);
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  saveForLater,
  moveToCartFromSaved,
  removeSavedItem,
  applyCouponCode,
  removeCoupon,
  setCartDrawerOpen,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
