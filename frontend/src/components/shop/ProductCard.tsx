import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Eye,
  Heart,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Product } from '@/types';
import { useAppDispatch, useAppSelector } from '@/store';
import { addToCart } from '@/store/cartSlice';
import { toggleWishlist } from '@/store/wishlistSlice';
import { setQuickViewProductId, toggleComparison } from '@/store/catalogSlice';
import { SafeImage } from '@/components/ui/SafeImage';
import { PriceDisplay, RatingStars } from '@/components/ui/Primitives';

interface ProductCardProps {
  product: Product;
  viewMode?: 'grid' | 'list';
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  viewMode = 'grid',
}) => {
  const dispatch = useAppDispatch();
  const wishlistEntries = useAppSelector((s) => s.wishlist.entries);
  const comparisonIds = useAppSelector((s) => s.catalog.comparisonIds);
  const [hovered, setHovered] = useState(false);

  const isWishlisted = wishlistEntries.some((e) => e.productId === product.id);
  const isCompared = comparisonIds.includes(product.id);

  const primaryImage = product.images[0];
  const secondaryImage = product.images[1] ?? product.images[0];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(
      addToCart({
        product,
        quantity: 1,
        selectedColor: product.colors[0]?.name ?? 'Default',
        selectedSize: product.sizes[0] ?? 'One Size',
      })
    );
    toast.success(`Added ${product.name} to bag`);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWishlist({ productId: product.id }));
    toast.success(
      isWishlisted ? 'Removed from wishlist' : `Saved ${product.name} to wishlist`
    );
  };

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isCompared && comparisonIds.length >= 4) {
      toast.error('Compare up to 4 products at a time');
      return;
    }
    dispatch(toggleComparison(product.id));
    toast.success(
      isCompared ? 'Removed from comparison' : 'Added to side-by-side compare'
    );
  };

  if (viewMode === 'list') {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="ss-card overflow-hidden p-4 flex flex-col sm:flex-row gap-6 group"
      >
        <Link
          to={`/product/${product.id}`}
          className="relative w-full sm:w-56 aspect-[4/5] rounded-lg overflow-hidden shrink-0 bg-[var(--ss-surface-elevated)]"
        >
          <SafeImage
            src={primaryImage}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          {product.discountPercent > 0 && (
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)]">
              -{product.discountPercent}%
            </span>
          )}
        </Link>

        <div className="flex-1 flex flex-col justify-between py-1">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--ss-text-muted)] font-semibold">
                  {product.brand}
                </p>
                <Link
                  to={`/product/${product.id}`}
                  className="font-display text-xl font-semibold text-[var(--ss-text)] hover:text-[var(--ss-accent)] transition-colors mt-1 block"
                >
                  {product.name}
                </Link>
              </div>
              <PriceDisplay price={product.price} originalPrice={product.originalPrice} size="lg" />
            </div>

            <div className="mt-2">
              <RatingStars rating={product.rating} count={product.reviewCount} />
            </div>
            <p className="text-sm text-[var(--ss-text-muted)] mt-3 leading-relaxed max-w-2xl">
              {product.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-4 border-t border-[var(--ss-border)]">
            <div className="flex items-center gap-2">
              {product.colors.map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className="w-4 h-4 rounded-full border border-black/15"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
              <span className="text-xs text-[var(--ss-text-muted)] ml-2">
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleWishlist}
                className="p-2.5 rounded-full border border-[var(--ss-border)] hover:border-[var(--ss-accent)] transition-colors"
                aria-label="Toggle wishlist"
              >
                <Heart
                  size={16}
                  className={isWishlisted ? 'fill-rose-500 text-rose-500' : ''}
                />
              </button>
              <button
                type="button"
                onClick={() => dispatch(setQuickViewProductId(product.id))}
                className="p-2.5 rounded-full border border-[var(--ss-border)] hover:border-[var(--ss-accent)] transition-colors"
                aria-label="Quick view"
              >
                <Eye size={16} />
              </button>
              <button
                type="button"
                onClick={handleCompare}
                className={`p-2.5 rounded-full border transition-colors ${
                  isCompared
                    ? 'border-[var(--ss-accent)] bg-[var(--ss-accent-soft)] text-[var(--ss-accent)]'
                    : 'border-[var(--ss-border)] hover:border-[var(--ss-accent)]'
                }`}
                aria-label="Compare product"
              >
                <ArrowLeftRight size={16} />
              </button>
              <button
                type="button"
                disabled={product.stock === 0}
                onClick={handleQuickAdd}
                className="ss-btn-primary px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-2 hover:opacity-90 disabled:opacity-50"
              >
                <ShoppingBag size={14} />
                Add to Bag
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="ss-card overflow-hidden group flex flex-col"
    >
      <Link
        to={`/product/${product.id}`}
        className="relative aspect-[4/5] overflow-hidden bg-[var(--ss-surface-elevated)] block"
      >
        <SafeImage
          src={primaryImage}
          alt={product.name}
          className={`w-full h-full object-cover transition-all duration-700 ${
            hovered && secondaryImage !== primaryImage
              ? 'opacity-0 scale-105'
              : 'opacity-100 group-hover:scale-105'
          }`}
        />
        {secondaryImage !== primaryImage && (
          <SafeImage
            src={secondaryImage}
            alt={`${product.name} alternate view`}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
              hovered ? 'opacity-100 scale-105' : 'opacity-0 scale-100'
            }`}
          />
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.badge && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[var(--ss-surface)]/90 backdrop-blur-md text-[var(--ss-text)] border border-[var(--ss-border)]">
              <Sparkles size={10} className="text-[var(--ss-accent)]" />
              {product.badge}
            </span>
          )}
          {product.discountPercent > 0 && (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)] w-fit">
              -{product.discountPercent}%
            </span>
          )}
        </div>

        {/* Floating Top-Right Actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
          <motion.button
            whileTap={{ scale: 0.85 }}
            type="button"
            onClick={handleToggleWishlist}
            className="w-9 h-9 rounded-full bg-[var(--ss-surface)]/90 backdrop-blur-md border border-[var(--ss-border)] flex items-center justify-center hover:border-[var(--ss-accent)] transition-colors shadow-sm"
            aria-label="Toggle wishlist"
          >
            <Heart
              size={16}
              className={
                isWishlisted
                  ? 'fill-rose-500 text-rose-500'
                  : 'text-[var(--ss-text)]'
              }
            />
          </motion.button>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              dispatch(setQuickViewProductId(product.id));
            }}
            className="w-9 h-9 rounded-full bg-[var(--ss-surface)]/90 backdrop-blur-md border border-[var(--ss-border)] flex items-center justify-center hover:border-[var(--ss-accent)] transition-all opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 shadow-sm"
            aria-label="Quick view"
          >
            <Eye size={16} className="text-[var(--ss-text)]" />
          </button>

          <button
            type="button"
            onClick={handleCompare}
            className={`w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition-all opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 shadow-sm ${
              isCompared
                ? 'bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)] border-[var(--ss-accent)] opacity-100 translate-x-0'
                : 'bg-[var(--ss-surface)]/90 border-[var(--ss-border)] text-[var(--ss-text)] hover:border-[var(--ss-accent)]'
            }`}
            aria-label="Compare"
          >
            <ArrowLeftRight size={15} />
          </button>
        </div>

        {/* Quick Add Bar on Hover */}
        <div className="absolute inset-x-3 bottom-3 z-10 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <button
            type="button"
            disabled={product.stock === 0}
            onClick={handleQuickAdd}
            className="w-full py-2.5 px-4 rounded-full bg-[var(--ss-surface)]/95 backdrop-blur-md text-[var(--ss-text)] hover:bg-[var(--ss-accent)] hover:text-[var(--ss-accent-contrast)] border border-[var(--ss-border)] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-lg disabled:opacity-50"
          >
            <ShoppingBag size={14} />
            {product.stock === 0 ? 'Sold Out' : 'Quick Add to Bag'}
          </button>
        </div>
      </Link>

      {/* Details */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--ss-text-muted)] font-semibold">
              {product.brand}
            </span>
            <RatingStars rating={product.rating} size={12} />
          </div>
          <Link
            to={`/product/${product.id}`}
            className="font-display text-base font-semibold text-[var(--ss-text)] hover:text-[var(--ss-accent)] transition-colors mt-1 line-clamp-1 block"
          >
            {product.name}
          </Link>
        </div>

        <div className="flex items-center justify-between pt-1">
          <PriceDisplay price={product.price} originalPrice={product.originalPrice} />
          <div className="flex items-center gap-1">
            {product.colors.slice(0, 3).map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="w-3 h-3 rounded-full border border-black/15"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
