import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Clock, Search, TrendingUp, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store';
import { addRecentSearch, setSearchOverlayOpen } from '@/store/catalogSlice';
import { POPULAR_SEARCHES } from '@/data/catalog';
import { SafeImage } from '@/components/ui/SafeImage';
import { formatCurrency } from '@/utils/pricing';

export const SearchOverlay: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { searchOverlayOpen, products, recentSearches } = useAppSelector(
    (s) => s.catalog
  );
  const currency = useAppSelector((s) => s.theme.currency);
  const [query, setQuery] = useState('');

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 4);
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [query, products]);

  const executeSearch = (term: string) => {
    const cleaned = term.trim();
    if (!cleaned) return;
    dispatch(addRecentSearch(cleaned));
    dispatch(setSearchOverlayOpen(false));
    navigate(`/shop?q=${encodeURIComponent(cleaned)}`);
    setQuery('');
  };

  return (
    <AnimatePresence>
      {searchOverlayOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-start justify-center pt-12 md:pt-20 px-4"
          onClick={() => dispatch(setSearchOverlayOpen(false))}
        >
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl ss-card overflow-hidden"
          >
            {/* Search Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                executeSearch(query);
              }}
              className="flex items-center gap-3 px-5 py-4 border-b border-[var(--ss-border)]"
            >
              <Search size={20} className="text-[var(--ss-accent)] shrink-0" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search coats, silk dresses, headphones, watches, brands..."
                className="flex-1 bg-transparent text-base text-[var(--ss-text)] placeholder:text-[var(--ss-text-muted)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-xs text-[var(--ss-text-muted)] hover:text-[var(--ss-text)]"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => dispatch(setSearchOverlayOpen(false))}
                className="p-1.5 rounded-full hover:bg-[var(--ss-surface-elevated)]"
                aria-label="Close search"
              >
                <X size={18} />
              </button>
            </form>

            <div className="p-6 max-h-[70vh] overflow-y-auto space-y-6">
              {/* Recent & Popular Searches */}
              {!query.trim() && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--ss-text-muted)] mb-3 flex items-center gap-1.5">
                      <Clock size={13} /> Recent Searches
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {recentSearches.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => executeSearch(term)}
                          className="px-3 py-1.5 rounded-full text-xs border border-[var(--ss-border)] hover:border-[var(--ss-accent)] transition-colors"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--ss-text-muted)] mb-3 flex items-center gap-1.5">
                      <TrendingUp size={13} /> Popular Searches
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {POPULAR_SEARCHES.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => executeSearch(term)}
                          className="px-3 py-1.5 rounded-full text-xs bg-[var(--ss-surface-elevated)] hover:bg-[var(--ss-accent-soft)] hover:text-[var(--ss-accent)] transition-colors"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Suggestions */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--ss-text-muted)]">
                    {query.trim() ? 'Matching Products' : 'Recommended Highlights'}
                  </h4>
                  {query.trim() && (
                    <button
                      type="button"
                      onClick={() => executeSearch(query)}
                      className="text-xs font-semibold text-[var(--ss-accent)] inline-flex items-center gap-1"
                    >
                      See all results <ArrowRight size={13} />
                    </button>
                  )}
                </div>

                {suggestions.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="font-display text-lg">No matching items found</p>
                    <p className="text-xs text-[var(--ss-text-muted)] mt-1">
                      Try searching for “Cashmere”, “Kuro”, “Silk”, or “Watch”.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {suggestions.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => {
                          dispatch(setSearchOverlayOpen(false));
                          navigate(`/product/${product.id}`);
                        }}
                        className="flex items-center gap-3.5 p-2.5 rounded-xl border border-[var(--ss-border)] hover:border-[var(--ss-accent)] text-left transition-colors group"
                      >
                        <div className="w-14 h-16 rounded-lg overflow-hidden shrink-0 bg-[var(--ss-surface-elevated)]">
                          <SafeImage
                            src={product.images[0]}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] uppercase tracking-widest text-[var(--ss-text-muted)]">
                            {product.brand}
                          </p>
                          <p className="text-sm font-semibold text-[var(--ss-text)] truncate">
                            {product.name}
                          </p>
                          <p className="text-xs font-semibold text-[var(--ss-accent)] mt-0.5">
                            {formatCurrency(product.price, currency)}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
