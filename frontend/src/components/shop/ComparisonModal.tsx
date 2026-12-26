import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeftRight, ShoppingBag, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  clearComparison,
  setCompareModalOpen,
  toggleComparison,
} from '@/store/catalogSlice';
import { addToCart } from '@/store/cartSlice';
import { SafeImage } from '@/components/ui/SafeImage';
import { RatingStars } from '@/components/ui/Primitives';
import { formatCurrency } from '@/utils/pricing';

export const ComparisonBarAndModal: React.FC = () => {
  const dispatch = useAppDispatch();
  const { comparisonIds, compareModalOpen, products } = useAppSelector(
    (s) => s.catalog
  );
  const currency = useAppSelector((s) => s.theme.currency);

  const selectedProducts = comparisonIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <>
      {/* Floating Comparison Tray */}
      <AnimatePresence>
        {selectedProducts.length > 0 && !compareModalOpen && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-2xl ss-card px-4 py-3 flex items-center justify-between gap-4 shadow-2xl"
          >
            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
              <span className="text-xs font-semibold text-[var(--ss-accent)] shrink-0 flex items-center gap-1.5">
                <ArrowLeftRight size={14} /> Compare ({selectedProducts.length}/4)
              </span>
              {selectedProducts.map((p) => (
                <div
                  key={p.id}
                  className="relative w-10 h-10 rounded-lg overflow-hidden border border-[var(--ss-border)] shrink-0 group"
                >
                  <SafeImage
                    src={p.images[0]}
                    alt={p.name}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => dispatch(toggleComparison(p.id))}
                    className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                    aria-label={`Remove ${p.name}`}
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => dispatch(clearComparison())}
                className="text-xs text-[var(--ss-text-muted)] hover:text-[var(--ss-text)] px-2"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => dispatch(setCompareModalOpen(true))}
                className="ss-btn-primary px-4 py-2 text-xs font-semibold"
              >
                Compare Now
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full Comparison Modal */}
      <AnimatePresence>
        {compareModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => dispatch(setCompareModalOpen(false))}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl ss-card p-6 max-h-[88vh] overflow-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[var(--ss-border)] mb-6">
                <div>
                  <h3 className="font-display text-2xl font-semibold">
                    Side-by-Side Comparison
                  </h3>
                  <p className="text-xs text-[var(--ss-text-muted)]">
                    Compare specifications, pricing, and delivery estimates
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => dispatch(setCompareModalOpen(false))}
                  className="p-2 rounded-full hover:bg-[var(--ss-surface-elevated)]"
                  aria-label="Close comparison"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead>
                    <tr className="border-b border-[var(--ss-border)]">
                      <th className="py-3 pr-4 text-xs uppercase tracking-wider text-[var(--ss-text-muted)] w-40">
                        Attribute
                      </th>
                      {selectedProducts.map((p) => (
                        <th key={p.id} className="p-3 align-top min-w-[180px]">
                          <div className="aspect-[4/5] w-36 rounded-lg overflow-hidden mb-3 bg-[var(--ss-surface-elevated)]">
                            <SafeImage
                              src={p.images[0]}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <p className="text-[10px] uppercase tracking-widest text-[var(--ss-accent)]">
                            {p.brand}
                          </p>
                          <Link
                            to={`/product/${p.id}`}
                            onClick={() => dispatch(setCompareModalOpen(false))}
                            className="font-display text-base font-semibold hover:text-[var(--ss-accent)] block mt-0.5"
                          >
                            {p.name}
                          </Link>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--ss-border)] text-sm">
                    <tr>
                      <td className="py-3 pr-4 font-medium text-[var(--ss-text-muted)]">
                        Price
                      </td>
                      {selectedProducts.map((p) => (
                        <td key={p.id} className="p-3 font-semibold">
                          {formatCurrency(p.price, currency)}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-[var(--ss-text-muted)]">
                        Rating
                      </td>
                      {selectedProducts.map((p) => (
                        <td key={p.id} className="p-3">
                          <RatingStars rating={p.rating} count={p.reviewCount} />
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-[var(--ss-text-muted)]">
                        Availability
                      </td>
                      {selectedProducts.map((p) => (
                        <td key={p.id} className="p-3 text-xs">
                          {p.stock > 0 ? `${p.stock} units in stock` : 'Sold Out'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-[var(--ss-text-muted)]">
                        Delivery
                      </td>
                      {selectedProducts.map((p) => (
                        <td key={p.id} className="p-3 text-xs">
                          {p.deliveryDays}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-[var(--ss-text-muted)]">
                        Key Spec
                      </td>
                      {selectedProducts.map((p) => (
                        <td key={p.id} className="p-3 text-xs text-[var(--ss-text-muted)]">
                          {p.specifications[0]?.label}: {p.specifications[0]?.value}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4" />
                      {selectedProducts.map((p) => (
                        <td key={p.id} className="p-3">
                          <button
                            type="button"
                            onClick={() => {
                              dispatch(addToCart({ product: p }));
                              toast.success(`Added ${p.name} to bag`);
                            }}
                            className="ss-btn-primary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
                          >
                            <ShoppingBag size={13} /> Add to Bag
                          </button>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
