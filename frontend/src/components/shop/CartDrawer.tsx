import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Bookmark,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  removeFromCart,
  saveForLater,
  setCartDrawerOpen,
  updateQuantity,
} from '@/store/cartSlice';
import {
  FREE_SHIPPING_THRESHOLD,
  calculateCartTotals,
  formatCurrency,
} from '@/utils/pricing';
import { SafeImage } from '@/components/ui/SafeImage';

export const CartDrawer: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { items, appliedCoupon, drawerOpen } = useAppSelector((s) => s.cart);
  const currency = useAppSelector((s) => s.theme.currency);

  const totals = calculateCartTotals(items, appliedCoupon);
  const shippingProgress = Math.min(
    100,
    Math.round((totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <AnimatePresence>
      {drawerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end"
          onClick={() => dispatch(setCartDrawerOpen(false))}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-[var(--ss-surface)] border-l border-[var(--ss-border)] flex flex-col"
          >
            {/* Header */}
            <div className="p-5 border-b border-[var(--ss-border)] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag size={20} className="text-[var(--ss-accent)]" />
                <h3 className="font-display text-xl font-semibold">
                  Shopping Bag ({items.reduce((s, i) => s + i.quantity, 0)})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => dispatch(setCartDrawerOpen(false))}
                className="p-2 rounded-full hover:bg-[var(--ss-surface-elevated)]"
                aria-label="Close bag"
              >
                <X size={18} />
              </button>
            </div>

            {/* Free Shipping Progress */}
            {items.length > 0 && (
              <div className="px-5 py-3 bg-[var(--ss-surface-elevated)] border-b border-[var(--ss-border)]">
                <div className="flex items-center gap-2 text-xs font-medium text-[var(--ss-text)] mb-1.5">
                  <Truck size={14} className="text-[var(--ss-accent)]" />
                  {totals.freeShippingRemaining > 0 ? (
                    <span>
                      Add{' '}
                      <strong>{formatCurrency(totals.freeShippingRemaining, currency)}</strong>{' '}
                      for complimentary express shipping
                    </span>
                  ) : (
                    <span>You unlocked complimentary express shipping!</span>
                  )}
                </div>
                <div className="w-full h-1.5 rounded-full bg-[var(--ss-border)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--ss-accent)] transition-all duration-500"
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-10">
                  <div className="w-16 h-16 rounded-full bg-[var(--ss-accent-soft)] text-[var(--ss-accent)] flex items-center justify-center mb-4">
                    <ShoppingBag size={26} />
                  </div>
                  <h4 className="font-display text-xl font-semibold mb-1">
                    Your bag is empty
                  </h4>
                  <p className="text-xs text-[var(--ss-text-muted)] max-w-xs mb-6">
                    Explore our seasonal tailoring, audio hardware, and signature essentials.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      dispatch(setCartDrawerOpen(false));
                      navigate('/shop');
                    }}
                    className="ss-btn-primary px-6 py-2.5 text-xs font-semibold"
                  >
                    Discover Collection
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={`${item.productId}-${item.selectedColor}-${item.selectedSize}`}
                    className="flex gap-3.5 pb-4 border-b border-[var(--ss-border)]"
                  >
                    <Link
                      to={`/product/${item.productId}`}
                      onClick={() => dispatch(setCartDrawerOpen(false))}
                      className="w-20 h-24 rounded-lg overflow-hidden shrink-0 bg-[var(--ss-surface-elevated)]"
                    >
                      <SafeImage
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${item.productId}`}
                          onClick={() => dispatch(setCartDrawerOpen(false))}
                          className="text-sm font-semibold text-[var(--ss-text)] hover:text-[var(--ss-accent)] line-clamp-1"
                        >
                          {item.product.name}
                        </Link>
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
                          className="text-[var(--ss-text-muted)] hover:text-rose-500 p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      <p className="text-xs text-[var(--ss-text-muted)] mt-0.5">
                        {item.selectedColor} · {item.selectedSize}
                      </p>

                      <div className="flex items-center justify-between mt-3">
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
                            className="p-1.5 hover:text-[var(--ss-accent)]"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="px-2.5 text-xs font-semibold">
                            {item.quantity}
                          </span>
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
                            className="p-1.5 hover:text-[var(--ss-accent)]"
                            aria-label="Increase quantity"
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        <span className="text-sm font-semibold">
                          {formatCurrency(item.product.price * item.quantity, currency)}
                        </span>
                      </div>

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
                        className="mt-2 inline-flex items-center gap-1 text-[11px] text-[var(--ss-text-muted)] hover:text-[var(--ss-accent)]"
                      >
                        <Bookmark size={11} />
                        Save for later
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-5 border-t border-[var(--ss-border)] bg-[var(--ss-surface)] space-y-3">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[var(--ss-text-muted)]">
                    <span>Subtotal</span>
                    <span>{formatCurrency(totals.subtotal, currency)}</span>
                  </div>
                  {totals.discount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-medium">
                      <span>Coupon ({appliedCoupon?.code})</span>
                      <span>-{formatCurrency(totals.discount, currency)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold text-base pt-1.5 border-t border-[var(--ss-border)]">
                    <span>Estimated Total</span>
                    <span>{formatCurrency(totals.total, currency)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      dispatch(setCartDrawerOpen(false));
                      navigate('/cart');
                    }}
                    className="ss-btn-outline py-3 text-xs font-semibold hover:border-[var(--ss-accent)]"
                  >
                    View Full Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      dispatch(setCartDrawerOpen(false));
                      navigate('/checkout');
                    }}
                    className="ss-btn-primary py-3 text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90"
                  >
                    Checkout <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
