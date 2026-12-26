import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Box,
  DollarSign,
  PackageCheck,
  Plus,
  RefreshCw,
  ShieldCheck,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/store';
import { logout } from '@/store/authSlice';
import { updateOrderStatus } from '@/store/ordersSlice';
import {
  deleteCouponEntry,
  deleteProduct,
  syncCatalogFromBackend,
  updateProductStock,
  upsertCoupon,
  upsertProduct,
} from '@/store/catalogSlice';
import {
  adminService,
  couponService,
  orderService,
  productService,
} from '@/services/shopService';
import { OrderStatus, Product } from '@/types';
import { formatCurrency } from '@/utils/pricing';
import { SafeImage } from '@/components/ui/SafeImage';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export const AdminDashboardPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.auth.user);
  const { products, reviews, coupons, backendStatus } = useAppSelector(
    (s) => s.catalog
  );
  const orders = useAppSelector((s) => s.orders.orders);
  const currency = useAppSelector((s) => s.theme.currency);

  const [activeTab, setActiveTab] = useState<
    'overview' | 'orders' | 'products' | 'coupons'
  >('overview');

  const [newName, setNewName] = useState('');
  const [newBrand, setNewBrand] = useState('Atelier Arpitha');
  const [newCategory, setNewCategory] = useState<Product['category']>('men');
  const [newPrice, setNewPrice] = useState('290');
  const [newStock, setNewStock] = useState('15');

  const [couponCode, setCouponCode] = useState('');
  const [couponValue, setCouponValue] = useState('25');
  const [couponMin, setCouponMin] = useState('100');

  const [subscribers, setSubscribers] = useState<
    { email: string; source: string; createdAt?: string }[]
  >([]);
  const [clientsList, setClientsList] = useState<
    { id?: string; name: string; email: string; role: string }[]
  >([]);

  useEffect(() => {
    if (user?.role === 'admin') {
      adminService.fetchDashboard().then((data) => {
        if (data) {
          if (Array.isArray(data.subscribers)) setSubscribers(data.subscribers);
          if (Array.isArray(data.users)) setClientsList(data.users);
        }
      });
    }
  }, [user?.role]);

  const stats = useMemo(() => {
    const paidOrders = orders.filter(
      (order) => order.paymentStatus === 'Paid' && order.status !== 'Cancelled'
    );
    const orderRevenue = paidOrders.reduce((sum, order) => sum + order.total, 0);
    const lowStock = products.filter((p) => p.stock < 15).length;
    return {
      totalRevenue: orderRevenue,
      ordersCount: orders.filter(
        (order) => !['Delivered', 'Cancelled'].includes(order.status)
      ).length,
      productsCount: products.length,
      lowStock,
    };
  }, [orders, products]);

  const monthlyRevenue = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, index) => {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
      const value = orders.reduce((sum, order) => {
        const orderDate = new Date(order.createdAt);
        if (
          order.paymentStatus === 'Paid' &&
          order.status !== 'Cancelled' &&
          orderDate.getFullYear() === monthDate.getFullYear() &&
          orderDate.getMonth() === monthDate.getMonth()
        ) {
          return sum + order.total;
        }
        return sum;
      }, 0);
      return {
        month: monthDate.toLocaleString(undefined, { month: 'short' }),
        value,
      };
    });
  }, [orders]);

  const categoryShare = useMemo(() => {
    const revenueByCategory = new Map<string, number>();
    for (const order of orders) {
      if (order.paymentStatus !== 'Paid' || order.status === 'Cancelled') continue;
      for (const item of order.items) {
        const category = products.find((product) => product.id === item.productId)?.category;
        if (!category) continue;
        revenueByCategory.set(
          category,
          (revenueByCategory.get(category) || 0) + item.price * item.quantity
        );
      }
    }
    const total = [...revenueByCategory.values()].reduce((sum, value) => sum + value, 0);
    return [...revenueByCategory.entries()]
      .map(([category, value]) => ({
        name: category.charAt(0).toUpperCase() + category.slice(1),
        pct: total > 0 ? Math.round((value / total) * 100) : 0,
      }))
      .sort((a, b) => b.pct - a.pct);
  }, [orders, products]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="ss-card p-10 space-y-4">
          <div className="w-14 h-14 rounded-full bg-[var(--ss-accent-soft)] text-[var(--ss-accent)] flex items-center justify-center mx-auto">
            <ShieldCheck size={28} />
          </div>
          <h1 className="font-display text-3xl font-semibold">
            Administrator Access Required
          </h1>
          <p className="text-sm text-[var(--ss-text-muted)]">
            This studio manages live inventory, order fulfillment, revenue analytics, and coupon controls.
            Sign in with an administrator account provisioned for this store.
          </p>
          <button
            type="button"
            onClick={() => {
              dispatch(logout());
              navigate('/auth');
            }}
            className="ss-btn-primary px-7 py-3 text-xs font-semibold"
          >
            Switch to administrator sign in
          </button>
        </div>
      </div>
    );
  }

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      toast.error('Product name required');
      return;
    }
    const priceNum = Math.max(10, Number(newPrice) || 190);
    const stockNum = Math.max(0, Number(newStock) || 10);
    const product: Product = {
      id: `custom-${Date.now()}`,
      slug: `${newName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
      name: newName.trim(),
      brand: newBrand,
      category: newCategory,
      collectionTag: 'autumn-atelier',
      price: priceNum,
      originalPrice: Math.round(priceNum * 1.2),
      discountPercent: 17,
      rating: 5.0,
      reviewCount: 1,
      images: [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85',
      ],
      colors: [{ name: 'Obsidian', hex: '#141416' }],
      sizes: ['S', 'M', 'L'],
      stock: stockNum,
      badge: 'New',
      isNewArrival: true,
      shortDescription: 'New capsule release selected for the Arpitha collection.',
      description: 'Published through the Arpitha product operations studio.',
      specifications: [{ label: 'Origin', value: 'Arpitha Collection' }],
      deliveryDays: '1–3 business days',
    };
    const saved = await productService.createProduct(product);
    dispatch(upsertProduct(saved ?? product));
    setNewName('');
    toast.success(`Published ${product.name}`);
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = couponCode.trim().toUpperCase();
    if (!cleaned) {
      toast.error('Enter a coupon code');
      return;
    }
    const val = Math.max(5, Number(couponValue) || 15);
    const min = Math.max(0, Number(couponMin) || 0);
    const newCoupon = {
      code: cleaned,
      description: `${val}% off orders above $${min}`,
      discountType: 'percent' as const,
      discountValue: val,
      minOrder: min,
      maxDiscount: 200,
    };
    const saved = await couponService.createCoupon(newCoupon);
    dispatch(upsertCoupon(saved ?? newCoupon));
    setCouponCode('');
    toast.success(`Promo code ${cleaned} activated`);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[var(--ss-border)]">
        <div>
          <div className="flex items-center gap-3">
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--ss-accent)] font-semibold">
              Operations Suite
            </p>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--ss-surface-elevated)] border border-[var(--ss-border)]">
              Backend: {backendStatus}
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
            Admin Command Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              dispatch(syncCatalogFromBackend());
              toast.success('Synced live state from backend');
            }}
            className="p-2.5 rounded-full border border-[var(--ss-border)] hover:border-[var(--ss-accent)]"
            title="Sync with backend"
            aria-label="Sync with backend"
          >
            <RefreshCw size={15} />
          </button>

          {(
            [
              { id: 'overview', label: 'Analytics' },
              { id: 'orders', label: 'Orders' },
              { id: 'products', label: 'Products & Inventory' },
              { id: 'coupons', label: 'Coupons, Clients & Reviews' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                activeTab === t.id
                  ? 'border-[var(--ss-accent)] bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)]'
                  : 'border-[var(--ss-border)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Revenue',
            value: formatCurrency(stats.totalRevenue, currency),
            delta: 'From paid orders',
            icon: <DollarSign size={18} />,
          },
          {
            label: 'Active Orders',
            value: String(stats.ordersCount),
            delta: 'Awaiting fulfillment',
            icon: <PackageCheck size={18} />,
          },
          {
            label: 'Catalog SKUs',
            value: String(stats.productsCount),
            delta: 'Active catalog listings',
            icon: <Box size={18} />,
          },
          {
            label: 'Customers & Subscribers',
            value: String(subscribers.length + clientsList.filter((client) => client.role !== 'admin').length),
            delta: 'Registered contacts',
            icon: <Users size={18} />,
          },
        ].map((kpi) => (
          <div key={kpi.label} className="ss-card p-5 space-y-2">
            <div className="flex items-center justify-between text-[var(--ss-text-muted)]">
              <span className="text-xs font-medium">{kpi.label}</span>
              <span className="text-[var(--ss-accent)]">{kpi.icon}</span>
            </div>
            <p className="font-display text-2xl sm:text-3xl font-semibold">
              {kpi.value}
            </p>
            <p className="text-[11px] text-emerald-600 font-semibold">{kpi.delta}</p>
          </div>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 ss-card p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 size={18} className="text-[var(--ss-accent)]" />
                <h3 className="font-display text-xl font-semibold">
                  6-Month Sales Velocity
                </h3>
              </div>
              <span className="text-xs text-[var(--ss-text-muted)]">{currency} Gross</span>
            </div>

            <div className="h-56 flex items-end justify-between gap-3 pt-4">
              {monthlyRevenue.map((bar) => {
                const maxValue = Math.max(...monthlyRevenue.map((entry) => entry.value), 1);
                const heightPct = bar.value > 0 ? Math.max(4, Math.round((bar.value / maxValue) * 100)) : 0;
                return (
                  <div
                    key={bar.month}
                    className="flex-1 flex flex-col items-center gap-2 h-full justify-end group"
                  >
                    <span className="text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                      {formatCurrency(bar.value, currency)}
                    </span>
                    <div
                      className="w-full max-w-[56px] rounded-t-lg bg-[var(--ss-accent)]/85 group-hover:bg-[var(--ss-accent)] transition-all"
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-xs text-[var(--ss-text-muted)] font-medium">
                      {bar.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4 ss-card p-6 space-y-4">
            <h3 className="font-display text-xl font-semibold">Category Sales</h3>
            {categoryShare.length === 0 && (
              <p className="text-sm text-[var(--ss-text-muted)]">
                Category data will appear after paid orders are recorded.
              </p>
            )}
            {categoryShare.map((cat) => (
              <div key={cat.name} className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span>{cat.name}</span>
                  <span>{cat.pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-[var(--ss-surface-elevated)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--ss-accent)]"
                    style={{ width: `${cat.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="ss-card overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-[var(--ss-border)] text-[11px] uppercase tracking-wider text-[var(--ss-text-muted)]">
                <th className="p-4">Order ID</th>
                <th className="p-4">Client</th>
                <th className="p-4">Items</th>
                <th className="p-4">Total</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Fulfillment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ss-border)] text-sm">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="p-4 font-semibold">{order.id}</td>
                  <td className="p-4">
                    <p className="font-medium">{order.customerName}</p>
                    <p className="text-xs text-[var(--ss-text-muted)]">
                      {order.customerEmail}
                    </p>
                  </td>
                  <td className="p-4 text-xs">{order.items.length} item(s)</td>
                  <td className="p-4 font-semibold">
                    {formatCurrency(order.total, currency)}
                  </td>
                  <td className="p-4 text-xs">{order.paymentStatus}</td>
                  <td className="p-4">
                    <select
                      value={order.status}
                      onChange={async (e) => {
                        const status = e.target.value as OrderStatus;
                        await orderService.updateStatus(order.id, status);
                        dispatch(updateOrderStatus({ orderId: order.id, status }));
                        toast.success(`Updated ${order.id} to ${status}`);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[var(--ss-bg)] border border-[var(--ss-border)] text-xs font-semibold"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateProduct}
            className="ss-card p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
          >
            <div className="lg:col-span-2">
              <label className="text-xs font-semibold block mb-1">New Product Title</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Cashmere Wrap Coat"
                className="w-full px-3.5 py-2 rounded-lg bg-[var(--ss-bg)] border border-[var(--ss-border)] text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Brand</label>
              <input
                type="text"
                value={newBrand}
                onChange={(e) => setNewBrand(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-[var(--ss-bg)] border border-[var(--ss-border)] text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as Product['category'])}
                className="w-full px-3.5 py-2 rounded-lg bg-[var(--ss-bg)] border border-[var(--ss-border)] text-xs"
              >
                <option value="men">Men</option>
                <option value="women">Women</option>
                <option value="electronics">Electronics</option>
                <option value="accessories">Accessories</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Price ($) / Stock</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  className="w-1/2 px-2.5 py-2 rounded-lg bg-[var(--ss-bg)] border border-[var(--ss-border)] text-xs"
                />
                <input
                  type="number"
                  value={newStock}
                  onChange={(e) => setNewStock(e.target.value)}
                  className="w-1/2 px-2.5 py-2 rounded-lg bg-[var(--ss-bg)] border border-[var(--ss-border)] text-xs"
                />
              </div>
            </div>
            <button
              type="submit"
              className="ss-btn-primary py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Plus size={14} /> Add Product
            </button>
          </form>

          <div className="ss-card overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-[var(--ss-border)] text-[11px] uppercase tracking-wider text-[var(--ss-text-muted)]">
                  <th className="p-4">Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Inventory</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ss-border)] text-sm">
                {products.slice(0, 18).map((p) => (
                  <tr key={p.id}>
                    <td className="p-4 flex items-center gap-3">
                      <div className="w-10 h-12 rounded overflow-hidden shrink-0">
                        <SafeImage
                          src={p.images[0]}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-semibold text-xs">{p.name}</p>
                        <p className="text-[11px] text-[var(--ss-text-muted)]">{p.brand}</p>
                      </div>
                    </td>
                    <td className="p-4 text-xs capitalize">{p.category}</td>
                    <td className="p-4 text-xs font-semibold">
                      {formatCurrency(p.price, currency)}
                    </td>
                    <td className="p-4">
                      <input
                        type="number"
                        min={0}
                        value={p.stock}
                        onChange={async (e) => {
                          const stock = Math.max(0, Number(e.target.value));
                          await productService.updateProduct(p.id, { stock });
                          dispatch(updateProductStock({ productId: p.id, stock }));
                        }}
                        className="w-20 px-2.5 py-1 rounded-lg bg-[var(--ss-bg)] border border-[var(--ss-border)] text-xs"
                      />
                    </td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={async () => {
                          await productService.deleteProduct(p.id);
                          dispatch(deleteProduct(p.id));
                          toast.success('Product removed from catalog');
                        }}
                        className="text-rose-500 hover:bg-rose-500/10 p-2 rounded-lg"
                        aria-label="Delete product"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="ss-card p-6 space-y-5">
            <h3 className="font-display text-xl font-semibold flex items-center gap-2">
              <Tag size={17} className="text-[var(--ss-accent)]" /> Dynamic Promo Codes
            </h3>

            <form onSubmit={handleCreateCoupon} className="grid grid-cols-4 gap-2">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="CODE (e.g. VIP30)"
                className="col-span-2 px-3 py-2 rounded-lg bg-[var(--ss-bg)] border border-[var(--ss-border)] text-xs uppercase"
              />
              <input
                type="number"
                value={couponValue}
                onChange={(e) => setCouponValue(e.target.value)}
                placeholder="% off"
                className="px-3 py-2 rounded-lg bg-[var(--ss-bg)] border border-[var(--ss-border)] text-xs"
              />
              <button
                type="submit"
                className="ss-btn-primary py-2 text-xs font-semibold"
              >
                Create
              </button>
              <div className="col-span-4 flex items-center gap-2 text-xs text-[var(--ss-text-muted)]">
                <span>Min order ($):</span>
                <input
                  type="number"
                  value={couponMin}
                  onChange={(e) => setCouponMin(e.target.value)}
                  className="w-24 px-2.5 py-1 rounded bg-[var(--ss-bg)] border border-[var(--ss-border)]"
                />
              </div>
            </form>

            <div className="space-y-2.5">
              {coupons.map((c) => (
                <div
                  key={c.code}
                  className="p-3.5 rounded-xl bg-[var(--ss-surface-elevated)] border border-[var(--ss-border)] flex justify-between items-center"
                >
                  <div>
                    <p className="font-bold text-sm">{c.code}</p>
                    <p className="text-xs text-[var(--ss-text-muted)]">{c.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await couponService.deleteCoupon(c.code);
                      dispatch(deleteCouponEntry(c.code));
                      toast.success(`Removed ${c.code}`);
                    }}
                    className="text-rose-500 p-1.5 rounded-lg hover:bg-rose-500/10"
                    aria-label={`Delete coupon ${c.code}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="ss-card p-6 space-y-3">
              <h3 className="font-display text-xl font-semibold">
                Newsletter Subscribers ({subscribers.length})
              </h3>
              {subscribers.length === 0 ? (
                <p className="text-xs text-[var(--ss-text-muted)]">
                  No new subscribers synced yet.
                </p>
              ) : (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {subscribers.map((sub) => (
                    <div
                      key={sub.email}
                      className="flex justify-between text-xs py-1.5 border-b border-[var(--ss-border)]"
                    >
                      <span className="font-medium">{sub.email}</span>
                      <span className="text-[var(--ss-text-muted)]">{sub.source}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="ss-card p-6 space-y-4">
              <h3 className="font-display text-xl font-semibold">Recent Client Reviews</h3>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {reviews.map((r) => (
                  <div
                    key={r.id}
                    className="p-4 rounded-xl bg-[var(--ss-surface-elevated)] border border-[var(--ss-border)] text-xs space-y-1"
                  >
                    <div className="flex justify-between font-semibold">
                      <span>{r.userName}</span>
                      <span>{r.rating}★</span>
                    </div>
                    <p className="font-medium">{r.title}</p>
                    <p className="text-[var(--ss-text-muted)]">{r.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
