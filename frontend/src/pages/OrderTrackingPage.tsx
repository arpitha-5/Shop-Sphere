import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Check,
  MapPin,
  Package,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/store';
import { cancelOrder, requestReturn } from '@/store/ordersSlice';
import { orderService } from '@/services/shopService';
import { formatCurrency } from '@/utils/pricing';
import { SafeImage } from '@/components/ui/SafeImage';

export const OrderTrackingPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const orders = useAppSelector((s) => s.orders.orders);
  const currency = useAppSelector((s) => s.theme.currency);

  const selectedId = searchParams.get('id') || orders[0]?.id || '';
  const [lookupInput, setLookupInput] = useState(selectedId);
  const [returnReason, setReturnReason] = useState('');
  const [showReturnBox, setShowReturnBox] = useState(false);

  const order =
    orders.find((o) => o.id.toLowerCase() === selectedId.toLowerCase()) ??
    orders[0];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupInput.trim()) return;
    setSearchParams({ id: lookupInput.trim() });
  };

  const canCancel =
    order && ['Pending', 'Confirmed', 'Processing', 'Packed'].includes(order.status);
  const canReturn = order && order.status === 'Delivered';

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[var(--ss-border)]">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--ss-accent)] font-semibold">
            Order Status
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold mt-1">
            Order Tracking
          </h1>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ss-text-muted)]"
            />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="Order ID (e.g. ORD-884920)"
              className="w-full pl-9 pr-4 py-2.5 rounded-full bg-[var(--ss-surface)] border border-[var(--ss-border)] text-xs focus:outline-none focus:border-[var(--ss-accent)]"
            />
          </div>
          <button
            type="submit"
            className="ss-btn-primary px-5 py-2.5 text-xs font-semibold"
          >
            Track
          </button>
        </form>
      </div>

      {/* Order Selector Chips */}
      {orders.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {orders.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => {
                setLookupInput(o.id);
                setSearchParams({ id: o.id });
              }}
              className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                order?.id === o.id
                  ? 'border-[var(--ss-accent)] bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)]'
                  : 'border-[var(--ss-border)] hover:border-[var(--ss-accent)]'
              }`}
            >
              {o.id} · {o.status}
            </button>
          ))}
        </div>
      )}

      {!order ? (
        <div className="ss-card p-12 text-center">
          <Package size={32} className="mx-auto text-[var(--ss-accent)] mb-3" />
          <h3 className="font-display text-2xl font-semibold">No Orders Found</h3>
          <Link to="/shop" className="ss-btn-primary px-6 py-2.5 text-xs font-semibold mt-4 inline-block">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Timeline */}
          <div className="lg:col-span-7 ss-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--ss-border)]">
              <div>
                <h2 className="font-display text-2xl font-semibold">{order.id}</h2>
                <p className="text-xs text-[var(--ss-text-muted)]">
                  Estimated Arrival: <strong>{order.estimatedDelivery}</strong>
                </p>
              </div>
              <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[var(--ss-accent-soft)] text-[var(--ss-accent)]">
                {order.status}
              </span>
            </div>

            <div className="space-y-6 relative pl-4">
              <div className="absolute left-[27px] top-3 bottom-3 w-0.5 bg-[var(--ss-border)]" />
              {order.timeline.map((step, idx) => (
                <motion.div
                  key={`${step.status}-${idx}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="relative flex items-start gap-4"
                >
                  <div
                    className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      step.completed
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[var(--ss-surface)] border-2 border-[var(--ss-border)]'
                    }`}
                  >
                    {step.completed && <Check size={12} />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold">{step.status}</h4>
                      <span className="text-[11px] text-[var(--ss-text-muted)]">
                        {step.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--ss-text-muted)] mt-0.5">
                      {step.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Cancellation / Return Rules */}
            <div className="pt-4 border-t border-[var(--ss-border)] flex flex-wrap gap-3">
              {canCancel && (
                <button
                  type="button"
                  onClick={async () => {
                    await orderService.cancelOrder(order.id);
                    dispatch(cancelOrder(order.id));
                    toast.success('Order cancelled and refund initiated');
                  }}
                  className="px-4 py-2 rounded-full border border-rose-500/40 text-rose-500 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-rose-500/10"
                >
                  <XCircle size={14} /> Cancel Order
                </button>
              )}

              {canReturn && (
                <button
                  type="button"
                  onClick={() => setShowReturnBox(!showReturnBox)}
                  className="ss-btn-outline px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <RotateCcw size={14} /> Request Return
                </button>
              )}
            </div>

            {showReturnBox && canReturn && (
              <div className="p-4 rounded-xl bg-[var(--ss-surface-elevated)] space-y-3">
                <textarea
                  rows={2}
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  placeholder="Reason for return (e.g., sizing adjustment)..."
                  className="w-full p-3 rounded-lg bg-[var(--ss-surface)] border border-[var(--ss-border)] text-xs"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!returnReason.trim()) {
                      toast.error('Please enter a return reason');
                      return;
                    }
                    await orderService.requestReturn(order.id, returnReason.trim());
                    dispatch(
                      requestReturn({ orderId: order.id, reason: returnReason.trim() })
                    );
                    setShowReturnBox(false);
                    toast.success('Return request submitted');
                  }}
                  className="ss-btn-primary px-5 py-2 text-xs font-semibold"
                >
                  Submit Return Request
                </button>
              </div>
            )}
          </div>

          {/* Order Items & Address */}
          <div className="lg:col-span-5 space-y-6">
            <div className="ss-card p-6 space-y-4">
              <h3 className="font-display text-xl font-semibold">Items in Shipment</h3>
              <div className="space-y-3">
                {order.items.map((item, idx) => (
                  <div key={`${item.productId}-${idx}`} className="flex items-center gap-3">
                    <div className="w-14 h-16 rounded-lg overflow-hidden shrink-0 bg-[var(--ss-surface-elevated)]">
                      <SafeImage
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold truncate">{item.name}</p>
                      <p className="text-[11px] text-[var(--ss-text-muted)]">
                        {item.selectedColor} · {item.selectedSize} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="text-xs font-semibold">
                      {formatCurrency(item.price * item.quantity, currency)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-[var(--ss-border)] flex justify-between font-semibold text-sm">
                <span>Total Paid ({order.paymentStatus})</span>
                <span>{formatCurrency(order.total, currency)}</span>
              </div>
            </div>

            <div className="ss-card p-6 space-y-2 text-xs">
              <div className="flex items-center gap-2 font-semibold text-sm mb-1">
                <MapPin size={15} className="text-[var(--ss-accent)]" />
                Delivery Destination
              </div>
              <p className="font-semibold">{order.shippingAddress.fullName}</p>
              <p className="text-[var(--ss-text-muted)]">{order.shippingAddress.line1}</p>
              <p className="text-[var(--ss-text-muted)]">
                {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                {order.shippingAddress.postalCode}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
