import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useAppSelector } from '@/store';
import { BRANDS } from '@/data/catalog';
import { CategorySlug, SortOption } from '@/types';
import { ProductCard } from '@/components/shop/ProductCard';
import { EmptyState } from '@/components/ui/Primitives';

const CATEGORIES: { slug: CategorySlug; label: string }[] = [
  { slug: 'all', label: 'All Pieces' },
  { slug: 'men', label: 'Men' },
  { slug: 'women', label: 'Women' },
  { slug: 'electronics', label: 'Electronics' },
  { slug: 'accessories', label: 'Accessories' },
];

const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', '30', '32', '34', '40', '41', '42', '43', 'One Size'];
const COLOR_OPTIONS = [
  { name: 'Black', hex: '#161618' },
  { name: 'Camel', hex: '#B78A5C' },
  { name: 'Ivory', hex: '#F3EFE9' },
  { name: 'Navy', hex: '#222F42' },
  { name: 'Silver', hex: '#C6C8CE' },
  { name: 'Walnut', hex: '#5D402D' },
];

export const ShopPage: React.FC = () => {
  const { category: routeCategory } = useParams<{ category?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const products = useAppSelector((s) => s.catalog.products);

  const initialCat = (routeCategory as CategorySlug) || 'all';
  const [category, setCategory] = useState<CategorySlug>(initialCat);
  const [search, setSearch] = useState(searchParams.get('q') ?? '');
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(1500);
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [collectionTag, setCollectionTag] = useState<string>(
    searchParams.get('collection') ?? ''
  );
  const [sortBy, setSortBy] = useState<SortOption>(
    (searchParams.get('sort') as SortOption) || 'featured'
  );
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);

  useEffect(() => {
    setCategory((routeCategory as CategorySlug) || 'all');
  }, [routeCategory]);

  useEffect(() => {
    setSearch(searchParams.get('q') ?? '');
    setCollectionTag(searchParams.get('collection') ?? '');
    const s = searchParams.get('sort') as SortOption | null;
    if (s) setSortBy(s);
  }, [searchParams]);

  const toggleItem = (list: string[], val: string, setter: (v: string[]) => void) => {
    setter(list.includes(val) ? list.filter((i) => i !== val) : [...list, val]);
  };

  const resetFilters = () => {
    setCategory('all');
    setSearch('');
    setSelectedBrands([]);
    setMaxPrice(1500);
    setMinRating(0);
    setSelectedColors([]);
    setSelectedSizes([]);
    setInStockOnly(false);
    setCollectionTag('');
    setSortBy('featured');
    setSearchParams({});
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'all' && category !== 'collections' && p.category !== category) {
        return false;
      }
      if (collectionTag && p.collectionTag !== collectionTag) return false;
      if (
        q &&
        !(
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) return false;
      if (p.price > maxPrice) return false;
      if (p.rating < minRating) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (
        selectedColors.length > 0 &&
        !p.colors.some((c) =>
          selectedColors.some((sc) =>
            c.name.toLowerCase().includes(sc.toLowerCase())
          )
        )
      ) {
        return false;
      }
      if (
        selectedSizes.length > 0 &&
        !p.sizes.some((sz) => selectedSizes.includes(sz))
      ) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'discount':
        sorted.sort((a, b) => b.discountPercent - a.discountPercent);
        break;
      case 'newest':
        sorted.sort((a, b) => Number(b.isNewArrival ?? false) - Number(a.isNewArrival ?? false));
        break;
      default:
        sorted.sort((a, b) => Number(b.isBestSeller ?? false) - Number(a.isBestSeller ?? false));
    }
    return sorted;
  }, [
    products,
    category,
    collectionTag,
    search,
    selectedBrands,
    maxPrice,
    minRating,
    inStockOnly,
    selectedColors,
    selectedSizes,
    sortBy,
  ]);

  const displayedProducts = filteredProducts.slice(0, visibleCount);

  const FilterPanel = (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--ss-text-muted)] mb-3">
          Category
        </h4>
        <div className="space-y-1">
          {CATEGORIES.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setCategory(c.slug)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-between ${
                category === c.slug
                  ? 'bg-[var(--ss-accent-soft)] text-[var(--ss-accent)] font-semibold'
                  : 'hover:bg-[var(--ss-surface-elevated)] text-[var(--ss-text)]'
              }`}
            >
              <span>{c.label}</span>
              <span className="text-xs opacity-70">
                {c.slug === 'all'
                  ? products.length
                  : products.filter((p) => p.category === c.slug).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--ss-text-muted)]">
            Max Price
          </h4>
          <span className="text-xs font-semibold text-[var(--ss-accent)]">
            Up to ${maxPrice}
          </span>
        </div>
        <input
          type="range"
          min={80}
          max={1500}
          step={10}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[var(--ss-accent)] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-[var(--ss-text-muted)] mt-1">
          <span>$80</span>
          <span>$1,500</span>
        </div>
      </div>

      {/* Brands */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--ss-text-muted)] mb-3">
          Brands
        </h4>
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {BRANDS.map((brand) => {
            const checked = selectedBrands.includes(brand);
            return (
              <label
                key={brand}
                className="flex items-center gap-2.5 text-sm cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleItem(selectedBrands, brand, setSelectedBrands)}
                  className="rounded accent-[var(--ss-accent)]"
                />
                <span className={checked ? 'font-semibold' : ''}>{brand}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Rating */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--ss-text-muted)] mb-3">
          Minimum Rating
        </h4>
        <div className="flex flex-wrap gap-2">
          {[
            { val: 0, label: 'All' },
            { val: 4.5, label: '4.5★ +' },
            { val: 4.8, label: '4.8★ +' },
          ].map((r) => (
            <button
              key={r.val}
              type="button"
              onClick={() => setMinRating(r.val)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                minRating === r.val
                  ? 'border-[var(--ss-accent)] bg-[var(--ss-accent-soft)] text-[var(--ss-accent)]'
                  : 'border-[var(--ss-border)]'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Color Swatches */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--ss-text-muted)] mb-3">
          Colors
        </h4>
        <div className="flex flex-wrap gap-2">
          {COLOR_OPTIONS.map((c) => {
            const active = selectedColors.includes(c.name);
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => toggleItem(selectedColors, c.name, setSelectedColors)}
                className={`px-2.5 py-1 rounded-full text-xs border inline-flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'border-[var(--ss-accent)] bg-[var(--ss-accent-soft)] font-semibold'
                    : 'border-[var(--ss-border)]'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-black/15"
                  style={{ backgroundColor: c.hex }}
                />
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sizes */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--ss-text-muted)] mb-3">
          Sizes
        </h4>
        <div className="flex flex-wrap gap-1.5">
          {SIZE_OPTIONS.map((sz) => {
            const active = selectedSizes.includes(sz);
            return (
              <button
                key={sz}
                type="button"
                onClick={() => toggleItem(selectedSizes, sz, setSelectedSizes)}
                className={`px-2.5 py-1 rounded-md text-xs border transition-colors ${
                  active
                    ? 'border-[var(--ss-accent)] bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)] font-semibold'
                    : 'border-[var(--ss-border)]'
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability */}
      <label className="flex items-center justify-between p-3 rounded-xl border border-[var(--ss-border)] cursor-pointer">
        <span className="text-xs font-semibold">In Stock Only</span>
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="accent-[var(--ss-accent)]"
        />
      </label>

      <button
        type="button"
        onClick={resetFilters}
        className="w-full ss-btn-outline py-2.5 text-xs font-semibold hover:border-[var(--ss-accent)]"
      >
        Reset All Filters
      </button>
    </div>
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
      {/* Header Banner */}
      <div className="pb-8 border-b border-[var(--ss-border)] mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--ss-accent)] font-semibold">
            Arpitha Collection
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold mt-1 capitalize">
            {collectionTag
              ? collectionTag.replace('-', ' ')
              : category === 'all'
              ? 'All Collections'
              : `${category}’s Edit`}
          </h1>
          <p className="text-sm text-[var(--ss-text-muted)] mt-2">
            Showing {filteredProducts.length} curated pieces
          </p>
        </div>

        {/* Search & Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ss-text-muted)]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by keyword..."
              className="w-full pl-9 pr-4 py-2.5 rounded-full bg-[var(--ss-surface)] border border-[var(--ss-border)] text-xs focus:outline-none focus:border-[var(--ss-accent)]"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-4 py-2.5 rounded-full bg-[var(--ss-surface)] border border-[var(--ss-border)] text-xs font-medium focus:outline-none focus:border-[var(--ss-accent)]"
            aria-label="Sort products"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: New Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="discount">Highest Discount</option>
          </select>

          <div className="hidden sm:inline-flex p-1 rounded-full border border-[var(--ss-border)] bg-[var(--ss-surface)]">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-full ${
                viewMode === 'grid'
                  ? 'bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)]'
                  : 'text-[var(--ss-text-muted)]'
              }`}
              aria-label="Grid view"
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-full ${
                viewMode === 'list'
                  ? 'bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)]'
                  : 'text-[var(--ss-text-muted)]'
              }`}
              aria-label="List view"
            >
              <List size={15} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden ss-btn-outline px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <SlidersHorizontal size={14} /> Filters
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 ss-card p-6 sticky top-28">
          {FilterPanel}
        </aside>

        {/* Product Grid / List */}
        <div className="lg:col-span-9 space-y-8">
          {filteredProducts.length === 0 ? (
            <EmptyState
              icon={<Search size={24} />}
              title="No matching pieces found"
              description="Try adjusting your price ceiling, clearing brand filters, or searching a broader term."
              action={
                <button
                  type="button"
                  onClick={resetFilters}
                  className="ss-btn-primary px-6 py-2.5 text-xs font-semibold"
                >
                  Clear All Filters
                </button>
              }
            />
          ) : (
            <>
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6'
                    : 'space-y-5'
                }
              >
                {displayedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} viewMode={viewMode} />
                ))}
              </div>

              {visibleCount < filteredProducts.length && (
                <div className="text-center pt-4">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 12)}
                    className="ss-btn-outline px-8 py-3 text-xs font-semibold hover:border-[var(--ss-accent)]"
                  >
                    Load More ({filteredProducts.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden bg-black/50 backdrop-blur-sm flex justify-end"
            onClick={() => setMobileFiltersOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              onClick={(e) => e.stopPropagation()}
              className="w-[86%] max-w-sm h-full bg-[var(--ss-surface)] p-6 overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[var(--ss-border)] mb-5">
                <h3 className="font-display text-xl font-semibold">Filters</h3>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="p-2 rounded-full hover:bg-[var(--ss-surface-elevated)]"
                >
                  <X size={18} />
                </button>
              </div>
              {FilterPanel}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
