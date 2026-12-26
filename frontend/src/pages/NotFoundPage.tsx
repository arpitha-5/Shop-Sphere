import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export const NotFoundPage: React.FC = () => (
  <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-6">
    <div className="w-16 h-16 rounded-full bg-[var(--ss-accent-soft)] text-[var(--ss-accent)] flex items-center justify-center mx-auto">
      <Compass size={30} />
    </div>
    <p className="text-xs uppercase tracking-[0.26em] text-[var(--ss-accent)] font-semibold">
      Error 404
    </p>
    <h1 className="font-display text-4xl sm:text-6xl font-semibold">
      This Page Could Not Be Located
    </h1>
    <p className="text-sm text-[var(--ss-text-muted)] max-w-md mx-auto">
      The capsule or lookbook you requested may have moved. Return to our storefront to continue exploring.
    </p>
    <div className="flex justify-center gap-3">
      <Link
        to="/"
        className="ss-btn-primary px-7 py-3 text-xs font-semibold inline-flex items-center gap-2"
      >
        <ArrowLeft size={14} /> Return Home
      </Link>
      <Link to="/shop" className="ss-btn-outline px-7 py-3 text-xs font-semibold">
        Browse Shop
      </Link>
    </div>
  </div>
);
