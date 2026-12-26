import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Plus, Share2, ShoppingBag, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  addWishlistCollection,
  assignWishlistCollection,
  toggleWishlist,
} from '@/store/wishlistSlice';
import { addToCart } from '@/store/cartSlice';
import { SafeImage } from '@/components/ui/SafeImage';
import { EmptyState, PriceDisplay } from '@/components/ui/Primitives';

export const WishlistPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { entries, collections } = useAppSelector((s) => s.wishlist);
  const products = useAppSelector((s) => s.catalog.products);

  const [selectedCollection, setSelectedCollection] = useState<string>('All');
  const [newCollectionName, setNewCollectionName] = useState('');

  const filteredEntries = entries.filter((e) =>
    selectedCollection === 'All' ? true : e.collection === selectedCollection
  );

  const handleShareWishlist = async () => {
    const shareUrl = `${window.location.origin}/wishlist`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Wishlist link copied to clipboard!');
    } catch {
      toast.success('Wishlist ready to share');
    }
  };

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCollectionName.trim()) return;
    dispatch(addWishlistCollection(newCollectionName.trim()));
    setSelectedCollection(newCollectionName.trim());
    setNewCollectionName('');
    toast.success('Created wishlist collection');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[var(--ss-border)]">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--ss-accent)] font-semibold">
            Personal Curation
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold mt-1">
            Saved Wishlist ({entries.length})
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={handleCreateCollection} className="flex gap-2">
            <input
              type="text"
              value={newCollectionName}
              onChange={(e) => setNewCollectionName(e.target.value)}
              placeholder="New list name..."
              className="px-3.5 py-2 rounded-full bg-[var(--ss-surface)] border border-[var(--ss-border)] text-xs focus:outline-none focus:border-[var(--ss-accent)]"
            />
            <button
              type="submit"
              className="ss-btn-outline px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1"
            >
              <Plus size={14} /> Add List
            </button>
          </form>

          <button
            type="button"
            onClick={handleShareWishlist}
            className="ss-btn-primary px-5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Share2 size={14} /> Share Wishlist
          </button>
        </div>
      </div>

      {/* Collection Pills */}
      <div className="flex flex-wrap gap-2">
        {['All', ...collections].map((col) => (
          <button
            key={col}
            type="button"
            onClick={() => setSelectedCollection(col)}
            className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
              selectedCollection === col
                ? 'border-[var(--ss-accent)] bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)]'
                : 'border-[var(--ss-border)] hover:border-[var(--ss-accent)]'
            }`}
          >
            {col}
          </button>
        ))}
      </div>

      {filteredEntries.length === 0 ? (
        <EmptyState
          icon={<Heart size={26} />}
          title="No Saved Pieces Yet"
          description="Tap the heart icon on any item while browsing to organize your wardrobe and gift boards."
          action={
            <Link to="/shop" className="ss-btn-primary px-7 py-3 text-xs font-semibold">
              Discover Products
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredEntries.map((entry) => {
            const product = products.find((p) => p.id === entry.productId);
            if (!product) return null;

            return (
              <div key={entry.productId} className="ss-card overflow-hidden flex flex-col">
                <Link
                  to={`/product/${product.id}`}
                  className="aspect-[4/5] bg-[var(--ss-surface-elevated)] overflow-hidden relative"
                >
                  <SafeImage
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </Link>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-[var(--ss-accent)] font-semibold">
                      {product.brand}
                    </span>
                    <Link
                      to={`/product/${product.id}`}
                      className="font-display text-base font-semibold block hover:text-[var(--ss-accent)] line-clamp-1 mt-0.5"
                    >
                      {product.name}
                    </Link>
                    <div className="mt-1.5">
                      <PriceDisplay
                        price={product.price}
                        originalPrice={product.originalPrice}
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-2 border-t border-[var(--ss-border)]">
                    <select
                      value={entry.collection}
                      onChange={(e) =>
                        dispatch(
                          assignWishlistCollection({
                            productId: product.id,
                            collection: e.target.value,
                          })
                        )
                      }
                      className="w-full px-3 py-1.5 rounded-lg bg-[var(--ss-bg)] border border-[var(--ss-border)] text-xs"
                    >
                      {collections.map((c) => (
                        <option key={c} value={c}>
                          List: {c}
                        </option>
                      ))}
                    </select>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          dispatch(addToCart({ product }));
                          dispatch(toggleWishlist({ productId: product.id }));
                          toast.success(`Moved ${product.name} to bag`);
                        }}
                        className="flex-1 ss-btn-primary py-2 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                      >
                        <ShoppingBag size={13} /> Move to Bag
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(toggleWishlist({ productId: product.id }))
                        }
                        className="p-2 rounded-full border border-[var(--ss-border)] hover:text-rose-500"
                        aria-label="Remove from wishlist"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
