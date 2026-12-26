import api from './api';
import { Address, Coupon, Order, OrderStatus, Product, Review, User } from '@/types';

export interface RazorpayOrder {
  mode: 'live' | 'mock';
  orderId: string;
  amount: number;
  currency: string;
  keyId?: string;
}

export interface RazorpayPaymentProof {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string; contact?: string };
  handler: (proof: RazorpayPaymentProof) => void;
  modal: { ondismiss: () => void };
}

interface RazorpayCheckout {
  open(): void;
  on(event: string, handler: () => void): void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayCheckout;
  }
}

let razorpayScriptPromise: Promise<boolean> | null = null;

function loadRazorpayScript(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
  return razorpayScriptPromise;
}

export const healthService = {
  async check(): Promise<{
    status: string;
    database: 'mongodb' | 'in-memory-fallback';
  } | null> {
    try {
      const { data } = await api.get('/health');
      return data;
    } catch {
      return null;
    }
  },
};

export const authService = {
  async login(
    email: string,
    password: string
  ): Promise<{ user: User; token: string } | null> {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      return data;
    } catch {
      return null;
    }
  },
  async register(
    name: string,
    email: string,
    password: string
  ): Promise<{ user: User; token: string } | null> {
    try {
      const { data } = await api.post('/auth/register', { name, email, password });
      return data;
    } catch {
      return null;
    }
  },
};

export const productService = {
  async fetchProducts(params?: Record<string, string | number>): Promise<Product[] | null> {
    try {
      const { data } = await api.get('/products', { params });
      return Array.isArray(data.products) ? data.products : null;
    } catch {
      return null;
    }
  },
  async fetchProductById(id: string): Promise<{ product: Product; reviews: Review[] } | null> {
    try {
      const { data } = await api.get(`/products/${id}`);
      return data.product ? { product: data.product, reviews: data.reviews ?? [] } : null;
    } catch {
      return null;
    }
  },
  async fetchAllReviews(): Promise<Review[] | null> {
    try {
      const { data } = await api.get('/reviews');
      return Array.isArray(data.reviews) ? data.reviews : null;
    } catch {
      return null;
    }
  },
  async addReview(
    productId: string,
    payload: { userName: string; rating: number; title: string; comment: string }
  ): Promise<Review | null> {
    try {
      const { data } = await api.post(`/products/${productId}/reviews`, payload);
      return data.review ?? null;
    } catch {
      return null;
    }
  },
  async createProduct(product: Product): Promise<Product | null> {
    try {
      const { data } = await api.post('/products', product);
      return data.product ?? null;
    } catch {
      return null;
    }
  },
  async updateProduct(id: string, patch: Partial<Product>): Promise<Product | null> {
    try {
      const { data } = await api.put(`/products/${id}`, patch);
      return data.product ?? null;
    } catch {
      return null;
    }
  },
  async deleteProduct(id: string): Promise<boolean> {
    try {
      await api.delete(`/products/${id}`);
      return true;
    } catch {
      return false;
    }
  },
};

export const couponService = {
  async fetchCoupons(): Promise<Coupon[] | null> {
    try {
      const { data } = await api.get('/coupons');
      return Array.isArray(data.coupons) ? data.coupons : null;
    } catch {
      return null;
    }
  },
  async validateCoupon(code: string, subtotal: number) {
    try {
      const { data } = await api.post('/coupons/validate', { code, subtotal });
      return data as { valid: boolean; coupon?: Coupon; message?: string };
    } catch {
      return null;
    }
  },
  async createCoupon(payload: Coupon): Promise<Coupon | null> {
    try {
      const { data } = await api.post('/coupons', payload);
      return data.coupon ?? null;
    } catch {
      return null;
    }
  },
  async deleteCoupon(code: string): Promise<boolean> {
    try {
      await api.delete(`/coupons/${code}`);
      return true;
    } catch {
      return false;
    }
  },
};

export const addressService = {
  async fetchAddresses(): Promise<Address[] | null> {
    try {
      const { data } = await api.get('/addresses');
      return Array.isArray(data.addresses) ? data.addresses : null;
    } catch {
      return null;
    }
  },
  async createAddress(addr: Omit<Address, 'id'>): Promise<Address | null> {
    try {
      const { data } = await api.post('/addresses', addr);
      return data.address ?? null;
    } catch {
      return null;
    }
  },
  async deleteAddress(id: string): Promise<boolean> {
    try {
      await api.delete(`/addresses/${id}`);
      return true;
    } catch {
      return false;
    }
  },
};

export const paymentService = {
  async createRazorpayOrder(amount: number, currency = 'USD'): Promise<RazorpayOrder | null> {
    try {
      const { data } = await api.post('/payments/create', { amount, currency });
      return data;
    } catch {
      return null;
    }
  },
  async verifyPayment(payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature?: string;
    mode?: string;
  }): Promise<{ verified: boolean; paymentId?: string } | null> {
    try {
      const { data } = await api.post('/payments/verify', payload);
      return data;
    } catch {
      return null;
    }
  },
  async openCheckout(
    order: RazorpayOrder,
    prefill: { name: string; email: string; contact?: string },
    description: string
  ): Promise<RazorpayPaymentProof | null> {
    if (!order.keyId || !(await loadRazorpayScript())) {
      return null;
    }
    const RazorpayConstructor = window.Razorpay;
    if (!RazorpayConstructor) return null;

    return new Promise((resolve) => {
      const checkout = new RazorpayConstructor({
        key: order.keyId as string,
        amount: order.amount,
        currency: order.currency,
        name: 'Arpitha',
        description,
        order_id: order.orderId,
        prefill,
        handler: resolve,
        modal: { ondismiss: () => resolve(null) },
      });
      checkout.on('payment.failed', () => resolve(null));
      checkout.open();
    });
  },
};

export const orderService = {
  async fetchOrders(): Promise<Order[] | null> {
    try {
      const { data } = await api.get('/orders/my-orders');
      return Array.isArray(data.orders) ? data.orders : null;
    } catch {
      return null;
    }
  },
  async createOrder(
    orderPayload: Partial<Order> & {
      razorpayOrderId: string;
      razorpaySignature?: string;
      paymentMode: 'live' | 'mock';
    }
  ): Promise<Order | null> {
    try {
      const { data } = await api.post('/orders', orderPayload);
      return data.order ?? null;
    } catch {
      return null;
    }
  },
  async updateStatus(orderId: string, status: OrderStatus): Promise<Order | null> {
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { status });
      return data.order ?? null;
    } catch {
      return null;
    }
  },
  async cancelOrder(orderId: string): Promise<Order | null> {
    try {
      const { data } = await api.post(`/orders/${orderId}/cancel`);
      return data.order ?? null;
    } catch {
      return null;
    }
  },
  async requestReturn(orderId: string, reason: string): Promise<Order | null> {
    try {
      const { data } = await api.post(`/orders/${orderId}/return`, { reason });
      return data.order ?? null;
    } catch {
      return null;
    }
  },
};

export const newsletterService = {
  async subscribe(email: string, source = 'storefront') {
    try {
      const { data } = await api.post('/newsletter/subscribe', { email, source });
      return data as { subscribed: boolean; message: string };
    } catch {
      return null;
    }
  },
};

export const conciergeService = {
  async recommend(query: string): Promise<{ reply: string; products: Product[] } | null> {
    try {
      const { data } = await api.post('/concierge/recommend', { query });
      return data;
    } catch {
      return null;
    }
  },
};

export const adminService = {
  async fetchDashboard() {
    try {
      const { data } = await api.get('/admin/dashboard');
      return data;
    } catch {
      return null;
    }
  },
};
