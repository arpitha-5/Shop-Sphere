import React from 'react';
import { Star } from 'lucide-react';
import { useAppSelector } from '@/store';
import { formatCurrency } from '@/utils/pricing';

export const RatingStars: React.FC<{
  rating: number;
  count?: number;
  size?: number;
}> = ({ rating, count, size = 14 }) => {
  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= Math.round(rating);
          return (
            <Star
              key={star}
              size={size}
              className={
                filled
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-[var(--ss-border)]'
              }
            />
          );
        })}
      </div>
      <span className="text-xs font-medium text-[var(--ss-text)]">{rating.toFixed(1)}</span>
      {typeof count === 'number' && (
        <span className="text-xs text-[var(--ss-text-muted)]">({count})</span>
      )}
    </div>
  );
};

export const PriceDisplay: React.FC<{
  price: number;
  originalPrice?: number;
  size?: 'sm' | 'md' | 'lg';
}> = ({ price, originalPrice, size = 'md' }) => {
  const currency = useAppSelector((s) => s.theme.currency);

  const sizeClass =
    size === 'lg'
      ? 'text-2xl font-semibold'
      : size === 'sm'
      ? 'text-sm font-semibold'
      : 'text-base font-semibold';

  return (
    <div className="inline-flex items-baseline gap-2">
      <span className={`${sizeClass} text-[var(--ss-text)]`}>
        {formatCurrency(price, currency)}
      </span>
      {originalPrice && originalPrice > price && (
        <span className="text-xs line-through text-[var(--ss-text-muted)]">
          {formatCurrency(originalPrice, currency)}
        </span>
      )}
    </div>
  );
};

export const SkeletonCard: React.FC = () => (
  <div className="ss-card overflow-hidden animate-pulse">
    <div className="aspect-[4/5] bg-[var(--ss-surface-elevated)]" />
    <div className="p-4 space-y-2.5">
      <div className="h-3 w-1/3 rounded bg-[var(--ss-surface-elevated)]" />
      <div className="h-4 w-4/5 rounded bg-[var(--ss-surface-elevated)]" />
      <div className="h-4 w-1/4 rounded bg-[var(--ss-surface-elevated)]" />
    </div>
  </div>
);

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="ss-card p-10 md:p-16 text-center flex flex-col items-center justify-center max-w-xl mx-auto">
    <div className="w-14 h-14 rounded-full bg-[var(--ss-accent-soft)] text-[var(--ss-accent)] flex items-center justify-center mb-5">
      {icon}
    </div>
    <h3 className="font-display text-2xl font-semibold mb-2 text-[var(--ss-text)]">
      {title}
    </h3>
    <p className="text-sm text-[var(--ss-text-muted)] mb-6 max-w-md leading-relaxed">
      {description}
    </p>
    {action}
  </div>
);
