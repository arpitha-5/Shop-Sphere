import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  applyCouponCode,
  moveToCartFromSaved,
  removeCoupon,
  removeFromCart,
  removeSavedItem,
  saveForLater,
  updateQuantity,
} from '@/store/cartSlice';
import { couponService } from '@/services/shopService';
import { calculateCartTotals, formatCurrency } from '@/utils/pricing';
import { SafeImage } from '@/components/ui/SafeImage';
import { EmptyState } from '@/components/ui/Primitives';

export const CartPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { items, savedForLater, appliedCoupon } = useAppSelector((s) => s.cart);
  const coupons = useAppSelector((s) => s.catalog.coupons);
  const currency = useAppSelector((s) => s.theme.currency);
  const [couponInput, setCouponInput] = useState('');

  const totals = calculateCartTotals(items, appliedCoupon);

  const handleApplyCoupon = async (code: string) => {
    const normalized = code.trim().toUpperCase();
    const apiCheck = await couponService.validateCoupon(normalized, totals.subtotal);
    const match =
      (apiCheck?.valid ? apiCheck.coupon : null) ??
      coupons.find((c) => c.code === normalized);
    if (!match) {
      toast.error(apiCheck?.message || 'Invalid coupon code');
      return;
    }
    if (totals.subtotal < match.minOrder) {
      toast.error(
        `Code ${match.code} requires a minimum subtotal of ${formatCurrency(match.minOrder, currency)}`
      );
      return;
    }
    dispatch(applyCouponCode(match));
    setCouponInput('');
    toast.success(`Applied ${match.code} (${match.description})`);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-14">
      <div className="border-b border-[var(--ss-border)] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--ss-accent)] font-semibold">
            Review Selection
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold mt-1">
            Shopping Bag
          </h1>
        </div>
        <Link to="/shop" className="text-xs font-semibold text-[var(--ss-accent)] hover:underline">
          ← Continue Shopping
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag size={26} />}
          title="Your Shopping Bag is Empty"
          description="Explore our seasonal outerwear, mulberry silks, and acoustic objects."
          action={
            <Link to="/shop" className="ss-btn-primary px-7 py-3 text-xs font-semibold">
              Explore Collections
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.selectedColor}-${item.selectedSize}`}
                className="ss-card p-5 flex flex-col sm:flex-row gap-5"
              >
                <Link
                  to={`/product/${item.productId}`}
                  className="w-28 h-36 rounded-xl overflow-hidden bg-[var(--ss-surface-elevated)] shrink-0"
                >
                  <SafeImage
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] uppercase tracking-widest text-[var(--ss-text-muted)] font-semibold">
                        {item.product.brand}
                      </span>
                      <Link
                        to={`/product/${item.productId}`}
                        className="font-display text-lg font-semibold block hover:text-[var(--ss-accent)]"
                      >
                        {item.product.name}
                      </Link>
                      <p className="text-xs text-[var(--ss-text-muted)] mt-1">
                        Color: <strong>{item.selectedColor}</strong> · Size:{' '}
                        <strong>{item.selectedSize}</strong>
                      </p>
                    </div>
                    <span className="text-lg font-semibold">
                      {formatCurrency(item.product.price * item.quantity, currency)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 mt-4 border-t border-[var(--ss-border)]">
                    <div className="inline-flex items-center border border-[var(--ss-border)] rounded-full">
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(
                            updateQuantity({
                              productId: item.productId,
                              selectedColor: item.selectedColor,
                              selectedSize: item.selectedSize,
                              quantity: item.quantity - 1,
                            })
                          )
                        }
                        className="p-2 hover:text-[var(--ss-accent)]"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(
                            updateQuantity({
                              productId: item.productId,
                              selectedColor: item.selectedColor,
                              selectedSize: item.selectedSize,
                              quantity: item.quantity + 1,
                            })
                          )
                        }
                        className="p-2 hover:text-[var(--ss-accent)]"
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(
                            saveForLater({
                              productId: item.productId,
                              selectedColor: item.selectedColor,
                              selectedSize: item.selectedSize,
                            })
                          )
                        }
                        className="inline-flex items-center gap-1.5 text-[var(--ss-text-muted)] hover:text-[var(--ss-accent)]"
                      >
                        <Bookmark size={14} /> Save for later
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(
                            removeFromCart({
                              productId: item.productId,
                              selectedColor: item.selectedColor,
                              selectedSize: item.selectedSize,
                            })
                          )
                        }
                        className="inline-flex items-center gap-1 text-rose-500 hover:underline"
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Card */}
          <aside className="lg:col-span-4 ss-card p-6 space-y-6 lg:sticky lg:top-24">
            <h3 className="font-display text-2xl font-semibold">Order Summary</h3>

            {/* Coupon Box */}
            <div className="space-y-2.5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleApplyCoupon(couponInput);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter a promo code"
                  className="flex-1 px-4 py-2.5 rounded-full bg-[var(--ss-bg)] border border-[var(--ss-border)] text-xs uppercase focus:outline-none focus:border-[var(--ss-accent)]"
                />
                <button
                  type="submit"
                  className="ss-btn-outline px-4 py-2.5 text-xs font-semibold hover:border-[var(--ss-accent)]"
                >
                  Apply
                </button>
              </form>

              <div className="flex flex-wrap gap-1.5">
                {coupons.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleApplyCoupon(c.code)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] bg-[var(--ss-surface-elevated)] hover:bg-[var(--ss-accent-soft)] hover:text-[var(--ss-accent)] transition-colors"
                  >
                    <Tag size={10} /> {c.code}
                  </button>
                ))}
              </div>

              {appliedCoupon && (
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-emerald-500/10 text-emerald-600 text-xs">
                  <span>
                    Applied <strong>{appliedCoupon.code}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => dispatch(removeCoupon())}
                    className="underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2.5 text-sm border-t border-[var(--ss-border)] pt-4">
              <div className="flex justify-between text-[var(--ss-text-muted)]">
                <span>Subtotal</span>
                <span>{formatCurrency(totals.subtotal, currency)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Coupon Discount</span>
                  <span>-{formatCurrency(totals.discount, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-[var(--ss-text-muted)]">
                <span>Estimated Tax (8%)</span>
                <span>{formatCurrency(totals.tax, currency)}</span>
              </div>
              <div className="flex justify-between text-[var(--ss-text-muted)]">
                <span>Shipping</span>
                <span>
                  {totals.shippingFee === 0
                    ? 'Complimentary'
                    : formatCurrency(totals.shippingFee, currency)}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-lg pt-3 border-t border-[var(--ss-border)]">
                <span>Final Total</span>
                <span>{formatCurrency(totals.total, currency)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full ss-btn-primary py-3.5 text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90"
            >
              Proceed to Checkout <ArrowRight size={16} />
            </button>
          </aside>
        </div>
      )}

      {/* Saved For Later */}
      {savedForLater.length > 0 && (
        <section className="space-y-5 pt-6 border-t border-[var(--ss-border)]">
          <h2 className="font-display text-2xl font-semibold">
            Saved For Later ({savedForLater.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {savedForLater.map((item) => (
              <div
                key={`${item.productId}-${item.selectedColor}-${item.selectedSize}`}
                className="ss-card p-4 space-y-3"
              >
                <div className="aspect-[4/5] rounded-lg overflow-hidden bg-[var(--ss-surface-elevated)]">
                  <SafeImage
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="font-display text-base font-semibold line-clamp-1">
                    {item.product.name}
                  </h4>
                  <p className="text-xs text-[var(--ss-text-muted)]">
                    {formatCurrency(item.product.price, currency)} · {item.selectedSize}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        moveToCartFromSaved({
                          productId: item.productId,
                          selectedColor: item.selectedColor,
                          selectedSize: item.selectedSize,
                        })
                      )
                    }
                    className="flex-1 ss-btn-primary py-2 text-xs font-semibold"
                  >
                    Move to Bag
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        removeSavedItem({
                          productId: item.productId,
                          selectedColor: item.selectedColor,
                          selectedSize: item.selectedSize,
                        })
                      )
                    }
                    className="p-2 rounded-full border border-[var(--ss-border)] hover:text-rose-500"
                    aria-label="Delete saved item"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
