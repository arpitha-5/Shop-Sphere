import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Order, OrderStatus } from '@/types';
import { orderService } from '@/services/shopService';
import { logout, setCredentials } from './authSlice';

const ORDERS_STORAGE_KEY = 'arpitha_orders_v2';
const ORDERS_STORAGE_PREFIX = `${ORDERS_STORAGE_KEY}:`;

interface OrderIdentity {
  id: string;
  role: 'customer' | 'admin';
}

interface OrdersState {
  orders: Order[];
  activeUserId: string | null;
  activeRole: OrderIdentity['role'] | null;
}

function getStoredIdentity(): OrderIdentity | null {
  try {
    const raw = localStorage.getItem('arpitha_auth_v2');
    if (!raw) return null;
    const user = JSON.parse(raw).user;
    if (
      typeof user?.id === 'string' &&
      (user.role === 'customer' || user.role === 'admin')
    ) {
      return { id: user.id, role: user.role };
    }
  } catch {
    return null;
  }
  return null;
}

function getOrdersStorageKey(userId: string) {
  return `${ORDERS_STORAGE_PREFIX}${encodeURIComponent(userId)}`;
}

function persistOrders(orders: Order[], identity: OrderIdentity | null) {
  if (!identity) return;
  const visibleOrders =
    identity.role === 'admin'
      ? orders
      : orders.filter((order) => order.userId === identity.id);
  try {
    localStorage.setItem(
      getOrdersStorageKey(identity.id),
      JSON.stringify(visibleOrders)
    );
  } catch {
    // ignore storage errors
  }
}

function removeOrders(userId: string) {
  try {
    localStorage.removeItem(getOrdersStorageKey(userId));
  } catch {
    // ignore storage errors
  }
}

function getActiveIdentity(state: OrdersState): OrderIdentity | null {
  return state.activeUserId && state.activeRole
    ? { id: state.activeUserId, role: state.activeRole }
    : null;
}

const SEED_ORDERS: Order[] = [
  {
    id: 'ORD-884920',
    userId: 'user-demo-1',
    customerName: 'Arpitha Medharametla',
    customerEmail: 'arpitha@arpitha.store',
    items: [
      {
        productId: 'men-01',
        name: 'Double-Breasted Cashmere Wool Overcoat',
        brand: 'Atelier Arpitha',
        image:
          'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=900&q=85',
        price: 420,
        quantity: 1,
        selectedColor: 'Camel',
        selectedSize: 'M',
      },
      {
        productId: 'acc-01',
        name: 'Atelier Automatic Sapphire Chronograph',
        brand: 'Atelier Arpitha',
        image:
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85',
        price: 680,
        quantity: 1,
        selectedColor: 'Silver / Saddle',
        selectedSize: '40mm',
      },
    ],
    shippingAddress: {
      id: 'addr-1',
      fullName: 'Arpitha Medharametla',
      phone: '+1 (415) 890-3421',
      line1: '742 Madison Avenue, Suite 14B',
      city: 'New York',
      state: 'NY',
      postalCode: '10065',
      country: 'United States',
      label: 'Home',
      isDefault: true,
    },
    deliveryMethod: 'express',
    paymentMethod: 'razorpay',
    paymentStatus: 'Paid',
    paymentId: 'pay_Q9x7Lp4091',
    subtotal: 1100,
    discount: 160,
    tax: 75.2,
    shippingFee: 0,
    total: 1015.2,
    couponCode: 'ARPITHA20',
    status: 'Shipped',
    estimatedDelivery: 'Dec 15, 2026',
    createdAt: '2026-12-10T10:30:00Z',
    timeline: [
      {
        status: 'Confirmed',
        timestamp: 'Dec 10, 10:32 AM',
        description: 'Order verified & payment captured securely.',
        completed: true,
      },
      {
        status: 'Processing',
        timestamp: 'Dec 10, 02:15 PM',
        description: 'Atelier quality inspection completed.',
        completed: true,
      },
      {
        status: 'Packed',
        timestamp: 'Dec 11, 09:40 AM',
        description: 'Wrapped in archival garment dust bags.',
        completed: true,
      },
      {
        status: 'Shipped',
        timestamp: 'Dec 11, 06:20 PM',
        description: 'Dispatched via DHL Priority Air Courier.',
        completed: true,
      },
      {
        status: 'Out for Delivery',
        timestamp: 'Expected Dec 15',
        description: 'Courier arriving at local New York hub.',
        completed: false,
      },
      {
        status: 'Delivered',
        timestamp: 'Expected Dec 15',
        description: 'Signature required upon delivery.',
        completed: false,
      },
    ],
  },
  {
    id: 'ORD-883104',
    userId: 'user-demo-1',
    customerName: 'Arpitha Medharametla',
    customerEmail: 'arpitha@arpitha.store',
    items: [
      {
        productId: 'elec-01',
        name: 'Kuro Reference ANC Wireless Headphones',
        brand: 'Kuro Acoustics',
        image:
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85',
        price: 389,
        quantity: 1,
        selectedColor: 'Anodized Black',
        selectedSize: 'One Size',
      },
    ],
    shippingAddress: {
      id: 'addr-2',
      fullName: 'Arpitha Medharametla',
      phone: '+1 (415) 890-3421',
      line1: '180 Mercer Street, Studio 4',
      city: 'New York',
      state: 'NY',
      postalCode: '10012',
      country: 'United States',
      label: 'Work',
    },
    deliveryMethod: 'standard',
    paymentMethod: 'card',
    paymentStatus: 'Paid',
    paymentId: 'pay_P8w2Mn2201',
    subtotal: 389,
    discount: 0,
    tax: 31.12,
    shippingFee: 0,
    total: 420.12,
    status: 'Delivered',
    estimatedDelivery: 'Nov 28, 2026',
    createdAt: '2026-11-24T14:10:00Z',
    timeline: [
      {
        status: 'Confirmed',
        timestamp: 'Nov 24, 02:12 PM',
        description: 'Order confirmed.',
        completed: true,
      },
      {
        status: 'Processing',
        timestamp: 'Nov 24, 05:00 PM',
        description: 'Acoustic QA check passed.',
        completed: true,
      },
      {
        status: 'Packed',
        timestamp: 'Nov 25, 08:45 AM',
        description: 'Sealed in protective acoustic transit case.',
        completed: true,
      },
      {
        status: 'Shipped',
        timestamp: 'Nov 25, 04:10 PM',
        description: 'Departed Tokyo Fulfillment Center.',
        completed: true,
      },
      {
        status: 'Out for Delivery',
        timestamp: 'Nov 28, 08:20 AM',
        description: 'With courier in Manhattan.',
        completed: true,
      },
      {
        status: 'Delivered',
        timestamp: 'Nov 28, 01:44 PM',
        description: 'Signed by Arpitha Medharametla at front reception.',
        completed: true,
      },
    ],
  },
];

function loadOrders(identity: OrderIdentity | null): Order[] {
  if (!identity) {
    try {
      localStorage.removeItem(ORDERS_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    return [];
  }

  try {
    const userKey = getOrdersStorageKey(identity.id);
    const storedOrders = localStorage.getItem(userKey);
    const isLegacyData = !storedOrders;
    const raw = storedOrders || localStorage.getItem(ORDERS_STORAGE_KEY);
    localStorage.removeItem(ORDERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const visibleOrders =
          identity.role === 'admin'
            ? parsed
            : parsed.filter((order: Order) => order.userId === identity.id);
        if (isLegacyData) persistOrders(visibleOrders, identity);
        return visibleOrders;
      }
    }
  } catch {
    // ignore storage errors
  }

  try {
    if (
      import.meta.env.DEV &&
      localStorage.getItem('arpitha_load_sample_orders') === 'true'
    ) {
      return identity.role === 'admin'
        ? SEED_ORDERS
        : SEED_ORDERS.filter((order) => order.userId === identity.id);
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

export const syncOrdersFromBackend = createAsyncThunk(
  'orders/syncFromBackend',
  async (userId: string) => {
    const orders = await orderService.fetchOrders();
    return { userId, orders };
  }
);

const initialIdentity = getStoredIdentity();
const initialState: OrdersState = {
  orders: loadOrders(initialIdentity),
  activeUserId: initialIdentity?.id ?? null,
  activeRole: initialIdentity?.role ?? null,
};

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    createOrder(state, action: PayloadAction<Order>) {
      state.orders.unshift(action.payload);
      persistOrders(state.orders, getActiveIdentity(state));
    },
    updateOrderStatus(
      state,
      action: PayloadAction<{ orderId: string; status: OrderStatus }>
    ) {
      const order = state.orders.find((o) => o.id === action.payload.orderId);
      if (!order) return;
      order.status = action.payload.status;

      const stageOrder: OrderStatus[] = [
        'Confirmed',
        'Processing',
        'Packed',
        'Shipped',
        'Out for Delivery',
        'Delivered',
      ];
      const targetIdx = stageOrder.indexOf(action.payload.status);
      if (targetIdx !== -1) {
        order.timeline.forEach((step) => {
          const stepIdx = stageOrder.indexOf(step.status);
          if (stepIdx !== -1) {
            step.completed = stepIdx <= targetIdx;
            if (stepIdx === targetIdx) {
              step.timestamp = 'Updated just now';
            }
          }
        });
      }
      persistOrders(state.orders, getActiveIdentity(state));
    },
    cancelOrder(state, action: PayloadAction<string>) {
      const order = state.orders.find((o) => o.id === action.payload);
      if (
        order &&
        ['Pending', 'Confirmed', 'Processing', 'Packed'].includes(order.status)
      ) {
        order.status = 'Cancelled';
        order.timeline.push({
          status: 'Cancelled',
          timestamp: 'Just now',
          description: 'Cancelled by customer. Refund review is required.',
          completed: true,
        });
        persistOrders(state.orders, getActiveIdentity(state));
      }
    },
    requestReturn(
      state,
      action: PayloadAction<{ orderId: string; reason: string }>
    ) {
      const order = state.orders.find((o) => o.id === action.payload.orderId);
      if (order && order.status === 'Delivered') {
        order.status = 'Return Requested';
        order.returnReason = action.payload.reason;
        order.timeline.push({
          status: 'Return Requested',
          timestamp: 'Just now',
          description: `Return requested: ${action.payload.reason}`,
          completed: true,
        });
        persistOrders(state.orders, getActiveIdentity(state));
      }
    },
  },
  extraReducers: (builder) => {
    builder.addCase(setCredentials, (state, action) => {
      const identity = {
        id: action.payload.user.id,
        role: action.payload.user.role,
      };
      if (state.activeUserId && state.activeUserId !== identity.id) {
        removeOrders(state.activeUserId);
      }
      state.activeUserId = identity.id;
      state.activeRole = identity.role;
      state.orders = loadOrders(identity);
    });
    builder.addCase(logout, (state) => {
      if (state.activeUserId) removeOrders(state.activeUserId);
      state.activeUserId = null;
      state.activeRole = null;
      state.orders = [];
    });
    builder.addCase(syncOrdersFromBackend.fulfilled, (state, action) => {
      const { userId, orders } = action.payload;
      if (state.activeUserId !== userId || !orders) return;
      const identity = { id: userId, role: state.activeRole ?? 'customer' };
      state.orders =
        identity.role === 'admin'
          ? orders
          : orders.filter((order) => order.userId === userId);
      persistOrders(state.orders, identity);
    });
  },
});

export const { createOrder, updateOrderStatus, cancelOrder, requestReturn } =
  ordersSlice.actions;

export default ordersSlice.reducer;
