import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Heart, ShoppingBag, Truck, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/store';
import { setQuickViewProductId } from '@/store/catalogSlice';
import { addToCart } from '@/store/cartSlice';
import { toggleWishlist } from '@/store/wishlistSlice';
import { SafeImage } from '@/components/ui/SafeImage';
import { PriceDisplay, RatingStars } from '@/components/ui/Primitives';

export const QuickViewModal: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { quickViewProductId, products } = useAppSelector((s) => s.catalog);
  const wishlistEntries = useAppSelector((s) => s.wishlist.entries);

  const product = products.find((p) => p.id === quickViewProductId) ?? null;

  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors[0]?.name ?? 'Default');
      setSelectedSize(product.sizes[0] ?? 'One Size');
      setActiveImg(0);
    }
  }, [product]);

  const isWishlisted = product
    ? wishlistEntries.some((e) => e.productId === product.id)
    : false;

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => dispatch(setQuickViewProductId(null))}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl ss-card overflow-hidden grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto relative"
          >
            <button
              type="button"
              onClick={() => dispatch(setQuickViewProductId(null))}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-[var(--ss-surface)]/90 border border-[var(--ss-border)] flex items-center justify-center hover:border-[var(--ss-accent)]"
              aria-label="Close quick view"
            >
              <X size={16} />
            </button>

            {/* Gallery */}
            <div className="bg-[var(--ss-surface-elevated)] p-4 flex flex-col gap-3">
              <div className="aspect-[4/5] rounded-xl overflow-hidden">
                <SafeImage
                  src={product.images[activeImg] ?? product.images[0]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              {product.images.length > 1 && (
                <div className="flex gap-2">
                  {product.images.map((img, i) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setActiveImg(i)}
                      className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                        activeImg === i
                          ? 'border-[var(--ss-accent)]'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <SafeImage src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="p-6 md:p-8 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div>
                  <span className="text-xs uppercase tracking-[0.2em] text-[var(--ss-accent)] font-semibold">
                    {product.brand}
                  </span>
                  <h2 className="font-display text-2xl font-semibold mt-1">
                    {product.name}
                  </h2>
                  <div className="mt-2 flex items-center justify-between">
                    <RatingStars rating={product.rating} count={product.reviewCount} />
                    <span className="text-xs text-emerald-600 font-medium">
                      {product.stock > 0 ? `${product.stock} Available` : 'Sold Out'}
                    </span>
                  </div>
                </div>

                <PriceDisplay
                  price={product.price}
                  originalPrice={product.originalPrice}
                  size="lg"
                />

                <p className="text-sm text-[var(--ss-text-muted)] leading-relaxed">
                  {product.shortDescription}
                </p>

                {/* Color */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ss-text-muted)]">
                    Color: <span className="text-[var(--ss-text)]">{selectedColor}</span>
                  </label>
                  <div className="flex items-center gap-2.5 mt-2">
                    {product.colors.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-transform ${
                          selectedColor === c.name
                            ? 'border-[var(--ss-accent)] scale-110'
                            : 'border-black/15'
                        }`}
                        style={{ backgroundColor: c.hex }}
                        title={c.name}
                      >
                        {selectedColor === c.name && (
                          <Check size={12} className="text-white drop-shadow" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-[var(--ss-text-muted)]">
                    Size / Variant
                  </label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {product.sizes.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSelectedSize(s)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                          selectedSize === s
                            ? 'border-[var(--ss-accent)] bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)]'
                            : 'border-[var(--ss-border)] hover:border-[var(--ss-text)]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-[var(--ss-text-muted)] pt-1">
                  <Truck size={14} className="text-[var(--ss-accent)]" />
                  <span>Estimated delivery: {product.deliveryDays}</span>
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-[var(--ss-border)]">
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    disabled={product.stock === 0}
                    onClick={() => {
                      dispatch(
                        addToCart({
                          product,
                          quantity: 1,
                          selectedColor,
                          selectedSize,
                        })
                      );
                      dispatch(setQuickViewProductId(null));
                      toast.success(`Added ${product.name} to bag`);
                    }}
                    className="flex-1 ss-btn-primary py-3 text-xs font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50"
                  >
                    <ShoppingBag size={15} />
                    Add to Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => dispatch(toggleWishlist({ productId: product.id }))}
                    className="px-4 rounded-full border border-[var(--ss-border)] hover:border-[var(--ss-accent)] flex items-center justify-center"
                    aria-label="Wishlist"
                  >
                    <Heart
                      size={16}
                      className={isWishlisted ? 'fill-rose-500 text-rose-500' : ''}
                    />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    dispatch(setQuickViewProductId(null));
                    navigate(`/product/${product.id}`);
                  }}
                  className="w-full py-2.5 text-xs font-semibold text-[var(--ss-accent)] inline-flex items-center justify-center gap-1 hover:underline"
                >
                  View Full Details & Reviews <ArrowRight size={13} />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
