import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Check,
  Heart,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  addReview,
  recordRecentlyViewed,
  toggleComparison,
} from '@/store/catalogSlice';
import { addToCart } from '@/store/cartSlice';
import { toggleWishlist } from '@/store/wishlistSlice';
import { productService } from '@/services/shopService';
import { SafeImage } from '@/components/ui/SafeImage';
import { EmptyState, PriceDisplay, RatingStars } from '@/components/ui/Primitives';
import { ProductCard } from '@/components/shop/ProductCard';
import { SizeGuideModal } from '@/components/shop/SizeGuideModal';
import { formatCurrency } from '@/utils/pricing';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { products, reviews, recentlyViewedIds, comparisonIds } = useAppSelector(
    (s) => s.catalog
  );
  const currency = useAppSelector((s) => s.theme.currency);
  const wishlistEntries = useAppSelector((s) => s.wishlist.entries);
  const user = useAppSelector((s) => s.auth.user);

  const product = products.find((p) => p.id === id || p.slug === id);

  const [activeImg, setActiveImg] = useState(0);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [postalCode, setPostalCode] = useState('10065');
  const [deliveryResult, setDeliveryResult] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'description' | 'specs' | 'reviews'>(
    'description'
  );

  // Review form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors[0]?.name ?? 'Default');
      setSelectedSize(product.sizes[0] ?? 'One Size');
      setActiveImg(0);
      setQuantity(1);
      setDeliveryResult(null);
      dispatch(recordRecentlyViewed(product.id));
    }
  }, [product?.id, dispatch]);

  const productReviews = useMemo(
    () => (product ? reviews.filter((r) => r.productId === product.id) : []),
    [reviews, product]
  );

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.category === product.category)
      .slice(0, 4);
  }, [products, product]);

  const recentlyViewed = useMemo(() => {
    return recentlyViewedIds
      .filter((vid) => vid !== product?.id)
      .map((vid) => products.find((p) => p.id === vid))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .slice(0, 4);
  }, [recentlyViewedIds, products, product]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20">
        <EmptyState
          icon={<ShoppingBag size={26} />}
          title="Product Not Found"
          description="This piece may have moved to another capsule or sold out."
          action={
            <Link to="/shop" className="ss-btn-primary px-6 py-3 text-xs font-semibold">
              Return to Shop
            </Link>
          }
        />
      </div>
    );
  }

  const isWishlisted = wishlistEntries.some((e) => e.productId === product.id);
  const isCompared = comparisonIds.includes(product.id);
  const savings = product.originalPrice - product.price;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  const handleAddToCart = (buyNow = false) => {
    dispatch(
      addToCart({
        product,
        quantity,
        selectedColor,
        selectedSize,
        openDrawer: !buyNow,
      })
    );
    if (buyNow) {
      navigate('/checkout');
    } else {
      toast.success(`Added ${quantity} × ${product.name} to bag`);
    }
  };

  const handleCheckDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    if (postalCode.trim().length < 4) {
      toast.error('Enter a valid postal / ZIP code');
      return;
    }
    setDeliveryResult(
      `Express insured courier available to ${postalCode.trim()} — Arrives in ${product.deliveryDays}.`
    );
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewComment.trim()) {
      toast.error('Please enter a review headline and comment');
      return;
    }
    const reviewPayload = {
      userName: user?.name ?? 'Verified Client',
      rating: reviewRating,
      title: reviewTitle.trim(),
      comment: reviewComment.trim(),
    };
    await productService.addReview(product.id, reviewPayload);
    dispatch(
      addReview({
        productId: product.id,
        ...reviewPayload,
        verifiedPurchase: true,
      })
    );
    setReviewTitle('');
    setReviewComment('');
    toast.success('Thank you! Your review has been published.');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-20">
      {/* Breadcrumb */}
      <nav className="text-xs text-[var(--ss-text-muted)] flex items-center gap-2">
        <Link to="/" className="hover:text-[var(--ss-text)]">Home</Link>
        <span>/</span>
        <Link to={`/shop/${product.category}`} className="capitalize hover:text-[var(--ss-text)]">
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-[var(--ss-text)] font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Interactive Gallery with Zoom */}
        <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-4">
          {product.images.length > 1 && (
            <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-visible">
              {product.images.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImg(i)}
                  className={`w-20 h-24 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    activeImg === i
                      ? 'border-[var(--ss-accent)] shadow-md'
                      : 'border-[var(--ss-border)] opacity-70 hover:opacity-100'
                  }`}
                >
                  <SafeImage src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div
            onMouseEnter={() => setZoomed(true)}
            onMouseLeave={() => setZoomed(false)}
            onMouseMove={handleMouseMove}
            className="flex-1 relative aspect-[4/5] rounded-[var(--ss-radius-card)] overflow-hidden bg-[var(--ss-surface-elevated)] border border-[var(--ss-border)] cursor-zoom-in"
          >
            <SafeImage
              src={product.images[activeImg] ?? product.images[0]}
              alt={product.name}
              style={{
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                transform: zoomed ? 'scale(1.8)' : 'scale(1)',
              }}
              className="w-full h-full object-cover transition-transform duration-200 ease-out"
            />
            {product.badge && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-widest bg-[var(--ss-surface)]/90 backdrop-blur-md border border-[var(--ss-border)]">
                {product.badge}
              </span>
            )}
            <span className="hidden md:block absolute bottom-4 right-4 px-3 py-1 rounded-full text-[11px] bg-black/55 text-white backdrop-blur-md">
              Hover to inspect weave & finish
            </span>
          </div>
        </div>

        {/* Right: Configuration & Purchase */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.22em] text-[var(--ss-accent)] font-semibold">
                {product.brand}
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                  product.stock > 5
                    ? 'bg-emerald-500/10 text-emerald-600'
                    : product.stock > 0
                    ? 'bg-amber-500/10 text-amber-600'
                    : 'bg-rose-500/10 text-rose-500'
                }`}
              >
                {product.stock > 5
                  ? `In Stock (${product.stock})`
                  : product.stock > 0
                  ? `Low Stock — Only ${product.stock} left`
                  : 'Sold Out'}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-2 leading-tight">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-4">
              <RatingStars rating={product.rating} count={product.reviewCount} />
              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                className="text-xs text-[var(--ss-accent)] hover:underline"
              >
                Read reviews
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[var(--ss-surface-elevated)] border border-[var(--ss-border)] flex items-center justify-between">
            <PriceDisplay
              price={product.price}
              originalPrice={product.originalPrice}
              size="lg"
            />
            {savings > 0 && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)]">
                Save {formatCurrency(savings, currency)} ({product.discountPercent}%)
              </span>
            )}
          </div>

          <p className="text-sm text-[var(--ss-text-muted)] leading-relaxed">
            {product.shortDescription}
          </p>

          {/* Color Selector */}
          <div>
            <div className="flex justify-between text-xs mb-2">
              <span className="font-semibold uppercase tracking-wider text-[var(--ss-text-muted)]">
                Finish / Color
              </span>
              <span className="font-semibold">{selectedColor}</span>
            </div>
            <div className="flex items-center gap-3">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColor(c.name)}
                  className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-all ${
                    selectedColor === c.name
                      ? 'border-[var(--ss-accent)] scale-110 shadow-md'
                      : 'border-black/15'
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                >
                  {selectedColor === c.name && (
                    <Check size={14} className="text-white drop-shadow" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector */}
          <div>
            <div className="flex justify-between items-center text-xs mb-2">
              <span className="font-semibold uppercase tracking-wider text-[var(--ss-text-muted)]">
                Size / Edition
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1 text-[var(--ss-accent)] font-semibold hover:underline"
              >
                <Ruler size={13} /> Size & Fit Guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSelectedSize(s)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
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

          {/* Quantity + Action Buttons */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[var(--ss-border)] rounded-full px-2 py-1.5 bg-[var(--ss-surface)]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 hover:text-[var(--ss-accent)]"
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="px-4 text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock || 10, q + 1))
                  }
                  className="p-2 hover:text-[var(--ss-accent)]"
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                type="button"
                disabled={product.stock === 0}
                onClick={() => handleAddToCart(false)}
                className="flex-1 ss-btn-primary py-3.5 px-6 text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50"
              >
                <ShoppingBag size={17} />
                Add to Bag
              </motion.button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={product.stock === 0}
                onClick={() => handleAddToCart(true)}
                className="flex-1 py-3 px-6 rounded-full border border-[var(--ss-text)] text-[var(--ss-text)] hover:bg-[var(--ss-text)] hover:text-[var(--ss-bg)] text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <Zap size={15} /> Buy Now
              </button>

              <button
                type="button"
                onClick={() => {
                  dispatch(toggleWishlist({ productId: product.id }));
                  toast.success(
                    isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist'
                  );
                }}
                className="p-3 rounded-full border border-[var(--ss-border)] hover:border-[var(--ss-accent)]"
                aria-label="Toggle wishlist"
              >
                <Heart
                  size={18}
                  className={isWishlisted ? 'fill-rose-500 text-rose-500' : ''}
                />
              </button>

              <button
                type="button"
                onClick={() => {
                  dispatch(toggleComparison(product.id));
                  toast.success(
                    isCompared ? 'Removed from comparison' : 'Added to comparison'
                  );
                }}
                className={`p-3 rounded-full border transition-colors ${
                  isCompared
                    ? 'border-[var(--ss-accent)] bg-[var(--ss-accent-soft)] text-[var(--ss-accent)]'
                    : 'border-[var(--ss-border)] hover:border-[var(--ss-accent)]'
                }`}
                aria-label="Compare product"
              >
                <ArrowLeftRight size={18} />
              </button>
            </div>
          </div>

          {/* Delivery Estimator */}
          <div className="ss-card p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Truck size={15} className="text-[var(--ss-accent)]" />
              <span>Delivery & Dispatch Estimator</span>
            </div>
            <form onSubmit={handleCheckDelivery} className="flex gap-2">
              <input
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="Enter ZIP / Postal code"
                className="flex-1 px-3.5 py-2 rounded-full bg-[var(--ss-bg)] border border-[var(--ss-border)] text-xs focus:outline-none focus:border-[var(--ss-accent)]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-full text-xs font-semibold bg-[var(--ss-surface-elevated)] hover:bg-[var(--ss-accent-soft)] hover:text-[var(--ss-accent)] transition-colors"
              >
                Check
              </button>
            </form>
            <p className="text-xs text-[var(--ss-text-muted)]">
              {deliveryResult ??
                `Complimentary insured express shipping over $200 · Standard dispatch in ${product.deliveryDays}.`}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--ss-text-muted)]">
            <ShieldCheck size={16} className="text-emerald-600" />
            <span>Certified authentic · 30-day complimentary returns</span>
          </div>
        </div>
      </div>

      {/* Tabs: Description / Specifications / Reviews */}
      <section className="ss-card p-6 sm:p-10">
        <div className="flex flex-wrap gap-3 border-b border-[var(--ss-border)] pb-4 mb-6">
          {(
            [
              { id: 'description', label: 'Editorial Story' },
              { id: 'specs', label: 'Specifications' },
              { id: 'reviews', label: `Client Reviews (${productReviews.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2 rounded-full text-xs font-semibold transition-all ${
                activeTab === tab.id
                  ? 'bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)]'
                  : 'text-[var(--ss-text-muted)] hover:text-[var(--ss-text)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'description' && (
          <div className="max-w-3xl space-y-4">
            <h3 className="font-display text-2xl font-semibold">Craft & Design Philosophy</h3>
            <p className="text-sm sm:text-base text-[var(--ss-text-muted)] leading-relaxed">
              {product.description}
            </p>
            <p className="text-sm text-[var(--ss-text-muted)] leading-relaxed">
              Every {product.brand} piece undergoes multi-point atelier quality inspection prior
              to archival packaging and insured courier dispatch.
            </p>
          </div>
        )}

        {activeTab === 'specs' && (
          <div className="max-w-2xl divide-y divide-[var(--ss-border)]">
            {product.specifications.map((spec) => (
              <div key={spec.label} className="py-3.5 flex justify-between gap-4 text-sm">
                <span className="font-medium text-[var(--ss-text-muted)]">{spec.label}</span>
                <span className="font-semibold text-right">{spec.value}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              {productReviews.length === 0 ? (
                <p className="text-sm text-[var(--ss-text-muted)]">
                  Be the first client to share your impression of this piece.
                </p>
              ) : (
                productReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-5 rounded-xl bg-[var(--ss-surface-elevated)] border border-[var(--ss-border)] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            size={13}
                            className={
                              s <= rev.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-[var(--ss-border)]'
                            }
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-[var(--ss-text-muted)]">
                        {rev.createdAt}
                      </span>
                    </div>
                    <h4 className="font-semibold text-sm">{rev.title}</h4>
                    <p className="text-xs text-[var(--ss-text-muted)] leading-relaxed">
                      {rev.comment}
                    </p>
                    <p className="text-[11px] font-medium text-emerald-600">
                      {rev.userName} · Verified Purchase
                    </p>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleReviewSubmit}
              className="lg:col-span-5 p-6 rounded-xl bg-[var(--ss-surface-elevated)] border border-[var(--ss-border)] space-y-4 h-fit"
            >
              <h4 className="font-display text-lg font-semibold">Write a Review</h4>
              <div>
                <label className="text-xs font-semibold block mb-1.5">Rating</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setReviewRating(r)}
                      className="p-1"
                    >
                      <Star
                        size={18}
                        className={
                          r <= reviewRating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-[var(--ss-border)]'
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="text"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Headline (e.g. Immaculate drape)"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--ss-surface)] border border-[var(--ss-border)] text-xs focus:outline-none focus:border-[var(--ss-accent)]"
              />
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share fit, material, or sound impressions..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--ss-surface)] border border-[var(--ss-border)] text-xs focus:outline-none focus:border-[var(--ss-accent)]"
              />
              <button
                type="submit"
                className="w-full ss-btn-primary py-2.5 text-xs font-semibold"
              >
                Publish Review
              </button>
            </form>
          </div>
        )}
      </section>

      {/* Related Products */}
      <section className="space-y-6">
        <h2 className="font-display text-3xl font-semibold">Related Pieces</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {relatedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="space-y-6">
          <h2 className="font-display text-3xl font-semibold">Recently Viewed</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentlyViewed.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        category={product.category}
        onSelectRecommendedSize={(sz) => {
          if (product.sizes.includes(sz)) {
            setSelectedSize(sz);
          }
          toast.success(`Fit finder suggests size ${sz}`);
        }}
      />
    </div>
  );
};
