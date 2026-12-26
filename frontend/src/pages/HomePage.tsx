import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Quote,
  ShoppingBag,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/store';
import { addToCart } from '@/store/cartSlice';
import { newsletterService } from '@/services/shopService';
import { formatCurrency } from '@/utils/pricing';
import {
  FEATURED_BRANDS,
  FEATURED_COLLECTIONS,
  HERO_CAMPAIGNS,
} from '@/data/collections';
import { ProductCard } from '@/components/shop/ProductCard';
import { SafeImage } from '@/components/ui/SafeImage';

const CATEGORY_CARDS = [
  {
    name: 'Men',
    subtitle: 'Tailoring & Outerwear',
    image:
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=85',
    to: '/shop/men',
  },
  {
    name: 'Women',
    subtitle: 'Silk, Cashmere & Drape',
    image:
      'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=800&q=85',
    to: '/shop/women',
  },
  {
    name: 'Electronics',
    subtitle: 'Acoustics & CNC Hardware',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=85',
    to: '/shop/electronics',
  },
  {
    name: 'Accessories',
    subtitle: 'Horology & Leather Goods',
    image:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85',
    to: '/shop/accessories',
  },
];

const LOOKBOOK_HOTSPOTS = [
  {
    id: 'spot-1',
    productId: 'men-01',
    label: 'Cashmere Overcoat',
    x: 44,
    y: 38,
  },
  {
    id: 'spot-2',
    productId: 'acc-01',
    label: 'Sapphire Chronograph',
    x: 56,
    y: 55,
  },
  {
    id: 'spot-3',
    productId: 'acc-02',
    label: 'Calfskin Tote',
    x: 34,
    y: 66,
  },
  {
    id: 'spot-4',
    productId: 'men-06',
    label: 'Suede Chelsea Boots',
    x: 49,
    y: 84,
  },
];

export const HomePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { products, recentlyViewedIds, reviews } = useAppSelector((s) => s.catalog);
  const currency = useAppSelector((s) => s.theme.currency);
  const [heroIdx, setHeroIdx] = useState(0);
  const [activeSpotId, setActiveSpotId] = useState('spot-1');
  const [activeTab, setActiveTab] = useState<'trending' | 'new' | 'bestsellers'>(
    'trending'
  );
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const hero = HERO_CAMPAIGNS[heroIdx];

  useEffect(() => {
    const id = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_CAMPAIGNS.length);
    }, 8000);
    return () => clearInterval(id);
  }, []);

  const trendingProducts = products.filter((p) => p.isTrending).slice(0, 4);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);

  const recommendedProducts = products
    .filter((p) => !recentlyViewedIds.slice(0, 2).includes(p.id))
    .slice(0, 4);

  const activeShowcaseProducts =
    activeTab === 'trending'
      ? trendingProducts
      : activeTab === 'new'
      ? newArrivals
      : bestSellers;

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }
    const result = await newsletterService.subscribe(newsletterEmail.trim(), 'homepage');
    if (!result?.subscribed) {
      toast.error('Unable to save your email right now. Please try again.');
      return;
    }
    setSubscribed(true);
    setNewsletterEmail('');
    toast.success('Your email has been added to the store updates list.');
  };

  const activeSpot =
    LOOKBOOK_HOTSPOTS.find((s) => s.id === activeSpotId) ?? LOOKBOOK_HOTSPOTS[0];
  const activeLookProduct =
    products.find((p) => p.id === activeSpot.productId) ?? products[0];
  const lookProducts = LOOKBOOK_HOTSPOTS.map((s) =>
    products.find((p) => p.id === s.productId)
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="space-y-20 md:space-y-28 pb-10">
      {/* 1. EDITORIAL HERO SECTION */}
      <section className="relative min-h-[78vh] md:min-h-[84vh] flex items-end overflow-hidden bg-neutral-950 text-white">
        <AnimatePresence mode="wait">
          <motion.div
            key={hero.id}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <SafeImage
              src={hero.image}
              alt={hero.headline}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/25 to-transparent" />
          </motion.div>
        </AnimatePresence>

        <div className="relative z-10 max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-10 py-14 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <motion.div
            key={`${hero.id}-text`}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-8 space-y-5"
          >
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] font-semibold tracking-[0.22em] uppercase">
              <Sparkles size={12} className="text-amber-300" />
              {hero.eyebrow}
            </span>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-semibold leading-[1.04] tracking-tight max-w-3xl">
              {hero.headline}
            </h1>

            <p className="text-sm sm:text-base text-white/80 max-w-xl leading-relaxed">
              {hero.subheadline}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to={hero.linkPrimary}
                className="px-7 py-3.5 rounded-full bg-white text-neutral-950 font-semibold text-sm inline-flex items-center gap-2 hover:bg-amber-100 transition-colors shadow-xl"
              >
                {hero.ctaPrimary} <ArrowRight size={16} />
              </Link>
              <Link
                to={hero.linkSecondary}
                className="px-7 py-3.5 rounded-full bg-white/10 backdrop-blur-md border border-white/30 text-white font-semibold text-sm inline-flex items-center gap-2 hover:bg-white/20 transition-colors"
              >
                <TrendingUp size={15} />
                {hero.ctaSecondary}
              </Link>
            </div>
          </motion.div>

          {/* Campaign Switcher Pills */}
          <div className="lg:col-span-4 flex lg:flex-col items-end justify-start lg:justify-end gap-3">
            <div className="flex lg:flex-col gap-2.5 w-full max-w-xs">
              {HERO_CAMPAIGNS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setHeroIdx(idx)}
                  className={`text-left px-4 py-2.5 rounded-xl backdrop-blur-md border transition-all flex items-center justify-between gap-3 ${
                    heroIdx === idx
                      ? 'bg-white/20 border-white text-white'
                      : 'bg-black/30 border-white/15 text-white/65 hover:text-white'
                  }`}
                >
                  <div className="truncate">
                    <span className="text-[10px] uppercase tracking-widest block opacity-75">
                      0{idx + 1}
                    </span>
                    <span className="text-xs font-semibold truncate block">
                      {item.eyebrow}
                    </span>
                  </div>
                  <ArrowRight size={13} className="shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. POPULAR CATEGORIES */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--ss-accent)] font-semibold">
              Curated Departments
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold mt-1">
              Explore by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-sm font-semibold text-[var(--ss-accent)] inline-flex items-center gap-1.5 hover:underline"
          >
            View Complete Catalog <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {CATEGORY_CARDS.map((cat, idx) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.06 }}
            >
              <Link
                to={cat.to}
                className="group relative block aspect-[3/4] rounded-[var(--ss-radius-card)] overflow-hidden bg-[var(--ss-surface-elevated)]"
              >
                <SafeImage
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-white/75">
                    {cat.subtitle}
                  </p>
                  <div className="flex items-center justify-between mt-1">
                    <h3 className="font-display text-2xl font-semibold">{cat.name}</h3>
                    <span className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center group-hover:bg-white group-hover:text-black transition-colors">
                      <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. TRENDING / NEW ARRIVALS / BEST SELLERS SHOWCASE */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--ss-accent)] font-semibold">
              Atelier Edit
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold mt-1">
              Season Highlights
            </h2>
          </div>

          <div className="inline-flex p-1 rounded-full bg-[var(--ss-surface-elevated)] border border-[var(--ss-border)] w-fit">
            {(
              [
                { id: 'trending', label: 'Trending Now' },
                { id: 'new', label: 'New Arrivals' },
                { id: 'bestsellers', label: 'Best Sellers' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                  activeTab === tab.id
                    ? 'bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)] shadow-sm'
                    : 'text-[var(--ss-text-muted)] hover:text-[var(--ss-text)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {activeShowcaseProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. COLLECTION FEATURE */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="ss-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-center space-y-6">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--ss-accent)]">
              <Sparkles size={14} /> The Arpitha Edit
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold leading-tight">
              Objects chosen with care
            </h2>
            <p className="text-sm text-[var(--ss-text-muted)] leading-relaxed max-w-md">
              Explore considered clothing, technology, and accessories, selected for quality,
              thoughtful design, and everyday use.
            </p>

            <div>
              <Link
                to="/shop"
                className="ss-btn-primary px-7 py-3.5 text-sm font-semibold inline-flex items-center gap-2 hover:opacity-90"
              >
                Explore the Collection <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[320px] lg:min-h-[460px] relative">
            <SafeImage
              src="https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1200&q=85"
              alt="The Arpitha collection"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 5. FEATURED COLLECTIONS */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--ss-accent)] font-semibold">
              Editorial Capsules
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold mt-1">
              Featured Collections
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURED_COLLECTIONS.map((col) => (
            <Link
              key={col.id}
              to={col.categoryLink}
              className="ss-card overflow-hidden group block"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[var(--ss-surface-elevated)]">
                <SafeImage
                  src={col.image}
                  alt={col.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--ss-accent)] font-semibold">
                  {col.subtitle} · {col.itemCount} Pieces
                </span>
                <h3 className="font-display text-xl font-semibold mt-1 group-hover:text-[var(--ss-accent)] transition-colors">
                  {col.title}
                </h3>
                <p className="text-xs text-[var(--ss-text-muted)] mt-1.5 leading-relaxed">
                  {col.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5.5 INTERACTIVE SHOP-THE-LOOK EDITORIAL */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="ss-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 relative min-h-[420px] sm:min-h-[540px] bg-neutral-900">
            <SafeImage
              src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1400&q=85"
              alt="Shop The Look Editorial"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

            {LOOKBOOK_HOTSPOTS.map((spot) => {
              const selected = spot.id === activeSpot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setActiveSpotId(spot.id)}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                    selected
                      ? 'bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)] scale-115 ring-4 ring-white/50'
                      : 'bg-white/90 text-neutral-900 hover:scale-110'
                  }`}
                  aria-label={`Inspect ${spot.label}`}
                  title={spot.label}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-current" />
                </button>
              );
            })}

            <span className="absolute bottom-4 left-4 px-3.5 py-1.5 rounded-full text-[11px] font-semibold bg-black/60 text-white backdrop-blur-md">
              Tap hotspots to shop individual pieces
            </span>
          </div>

          <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="text-xs uppercase tracking-[0.2em] text-[var(--ss-accent)] font-semibold">
                Shop The Look · 01
              </span>
              <h2 className="font-display text-3xl font-semibold">
                The Milanese Transit Ensemble
              </h2>

              {activeLookProduct && (
                <div className="p-4 rounded-xl bg-[var(--ss-surface-elevated)] border border-[var(--ss-border)] flex items-center gap-4">
                  <Link
                    to={`/product/${activeLookProduct.id}`}
                    className="w-20 h-24 rounded-lg overflow-hidden shrink-0"
                  >
                    <SafeImage
                      src={activeLookProduct.images[0]}
                      alt={activeLookProduct.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] uppercase tracking-widest text-[var(--ss-accent)] font-semibold">
                      {activeLookProduct.brand}
                    </span>
                    <Link
                      to={`/product/${activeLookProduct.id}`}
                      className="font-display text-base font-semibold block truncate hover:text-[var(--ss-accent)]"
                    >
                      {activeLookProduct.name}
                    </Link>
                    <p className="text-sm font-bold mt-1">
                      {formatCurrency(activeLookProduct.price, currency)}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        dispatch(addToCart({ product: activeLookProduct }));
                        toast.success(`Added ${activeLookProduct.name} to bag`);
                      }}
                      className="mt-2 text-xs font-semibold text-[var(--ss-accent)] inline-flex items-center gap-1 hover:underline"
                    >
                      <ShoppingBag size={12} /> Add Selected Piece
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {LOOKBOOK_HOTSPOTS.map((spot) => (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setActiveSpotId(spot.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      spot.id === activeSpot.id
                        ? 'border-[var(--ss-accent)] bg-[var(--ss-accent-soft)] text-[var(--ss-accent)]'
                        : 'border-[var(--ss-border)]'
                    }`}
                  >
                    {spot.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                lookProducts.forEach((lp) =>
                  dispatch(addToCart({ product: lp, openDrawer: false }))
                );
                toast.success(`Added all ${lookProducts.length} ensemble pieces to bag`);
              }}
              className="w-full ss-btn-primary py-3.5 text-xs font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90"
            >
              <ShoppingBag size={15} /> Add Complete Look (
              {formatCurrency(
                lookProducts.reduce((sum, p) => sum + p.price, 0),
                currency
              )}
              )
            </button>
          </div>
        </div>
      </section>

      {/* 6. BRAND SHOWCASE */}
      <section className="border-y border-[var(--ss-border)] bg-[var(--ss-surface)] py-14">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <p className="text-center text-xs uppercase tracking-[0.24em] text-[var(--ss-text-muted)] font-semibold mb-8">
            Partner Houses & Design Studios
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
            {FEATURED_BRANDS.map((brand) => (
              <Link
                key={brand.name}
                to={`/shop?q=${encodeURIComponent(brand.name.split(' ')[0])}`}
                className="p-4 rounded-xl border border-[var(--ss-border)] hover:border-[var(--ss-accent)] text-center transition-colors group"
              >
                <span className="font-display text-sm font-bold tracking-wider block group-hover:text-[var(--ss-accent)]">
                  {brand.name}
                </span>
                <span className="text-[10px] uppercase tracking-widest text-[var(--ss-text-muted)] block mt-1">
                  {brand.origin}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. PERSONALIZED RECOMMENDATIONS */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--ss-accent)] font-semibold">
              Recommended For You
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold mt-1">
              Selected to Complement Your Taste
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-sm font-semibold text-[var(--ss-accent)] inline-flex items-center gap-1 hover:underline"
          >
            Shop All <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recommendedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 8. CUSTOMER REVIEWS */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--ss-accent)] font-semibold">
            Client Impressions
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-semibold mt-1">
            Verified Reflections
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.length > 0 ? reviews.slice(0, 3).map((rev) => (
            <div key={rev.id} className="ss-card p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        size={14}
                        className="fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <Quote size={18} className="text-[var(--ss-accent)] opacity-60" />
                </div>
                <h4 className="font-display text-lg font-semibold mb-2">
                  “{rev.title}”
                </h4>
                <p className="text-sm text-[var(--ss-text-muted)] leading-relaxed">
                  {rev.comment}
                </p>
              </div>
              <div className="pt-5 mt-5 border-t border-[var(--ss-border)] flex items-center justify-between text-xs">
                <span className="font-semibold">{rev.userName}</span>
                <span className="text-emerald-600 font-medium">Verified Client</span>
              </div>
            </div>
          )) : (
            <p className="text-sm text-[var(--ss-text-muted)]">
              Customer reviews will appear here after verified purchases.
            </p>
          )}
        </div>
      </section>

      {/* 9. NEWSLETTER SUBSCRIPTION */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="ss-elevated p-8 sm:p-14 text-center max-w-4xl mx-auto">
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--ss-accent)] font-semibold">
            Private Dispatch
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-2">
            Receive Early Access & $25 Welcome Credit
          </h2>
          <p className="text-sm text-[var(--ss-text-muted)] mt-3 max-w-lg mx-auto">
            Join collectors and tastemakers for private capsule drops, acoustic studio releases, and seasonal lookbooks.
          </p>
          <form
            onSubmit={handleNewsletter}
            className="mt-7 flex flex-col sm:flex-row items-center gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="name@domain.com"
              className="w-full flex-1 px-5 py-3.5 rounded-full bg-[var(--ss-surface)] border border-[var(--ss-border)] text-sm focus:outline-none focus:border-[var(--ss-accent)]"
            />
            <button
              type="submit"
              className="w-full sm:w-auto ss-btn-primary px-7 py-3.5 text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              {subscribed ? (
                <>
                  <CheckCircle2 size={16} /> Joined
                </>
              ) : (
                <>
                  Subscribe <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
