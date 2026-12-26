import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Globe, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/store';
import { toggleThemeStudio } from '@/store/themeSlice';
import { newsletterService } from '@/services/shopService';

export const Footer: React.FC = () => {
  const dispatch = useAppDispatch();
  const backendStatus = useAppSelector((s) => s.catalog.backendStatus);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }
    const result = await newsletterService.subscribe(email.trim(), 'footer');
    if (!result?.subscribed) {
      toast.error('Unable to save your email right now. Please try again.');
      return;
    }
    setSubscribed(true);
    setEmail('');
    toast.success('Welcome to the Arpitha update list');
  };

  return (
    <footer className="border-t border-[var(--ss-border)] bg-[var(--ss-surface)] mt-24">
      {/* Service Pillars */}
      <div className="border-b border-[var(--ss-border)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: <Truck size={20} />,
              title: 'Delivery Options',
              desc: 'Available choices are shown during checkout',
            },
            {
              icon: <ShieldCheck size={20} />,
              title: 'Product Details',
              desc: 'Review materials, sizing, and specifications',
            },
            {
              icon: <Sparkles size={20} />,
              title: 'Return Requests',
              desc: 'Submit a request from your order details',
            },
            {
              icon: <Globe size={20} />,
              title: 'Account Services',
              desc: 'Manage saved details and track your orders',
            },
          ].map((pillar) => (
            <div key={pillar.title} className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[var(--ss-accent-soft)] text-[var(--ss-accent)] flex items-center justify-center shrink-0">
                {pillar.icon}
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[var(--ss-text)]">{pillar.title}</h4>
                <p className="text-xs text-[var(--ss-text-muted)] mt-0.5">{pillar.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-4">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)] flex items-center justify-center font-display text-sm font-bold">
              A
            </div>
            <span className="font-display text-2xl font-semibold text-[var(--ss-text)]">
              Arpitha
            </span>
          </Link>
          <p className="text-sm text-[var(--ss-text-muted)] leading-relaxed max-w-sm">
            A considered collection of fashion, technology, and personal objects
            selected for quality, usefulness, and everyday distinction.
          </p>

          <form onSubmit={handleSubscribe} className="pt-2 max-w-sm">
            <label className="block text-xs font-semibold uppercase tracking-widest text-[var(--ss-text)] mb-2">
              Private Client Dispatch
            </label>
            <div className="flex items-center gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 px-4 py-2.5 text-sm rounded-full bg-[var(--ss-bg)] border border-[var(--ss-border)] focus:outline-none focus:border-[var(--ss-accent)]"
              />
              <button
                type="submit"
                className="ss-btn-primary px-4 py-2.5 text-sm font-medium inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity"
              >
                {subscribed ? <CheckCircle2 size={16} /> : <ArrowRight size={16} />}
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--ss-text)]">
            Collections
          </h4>
          <ul className="space-y-2 text-sm text-[var(--ss-text-muted)]">
            <li><Link to="/shop/men" className="hover:text-[var(--ss-accent)]">Men’s Atelier</Link></li>
            <li><Link to="/shop/women" className="hover:text-[var(--ss-accent)]">Women’s Edit</Link></li>
            <li><Link to="/shop/electronics" className="hover:text-[var(--ss-accent)]">Minimal Tech</Link></li>
            <li><Link to="/shop/accessories" className="hover:text-[var(--ss-accent)]">Fine Accessories</Link></li>
            <li><Link to="/shop?collection=autumn-atelier" className="hover:text-[var(--ss-accent)]">Autumn / Winter</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-3 space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--ss-text)]">
            Client Services
          </h4>
          <ul className="space-y-2 text-sm text-[var(--ss-text-muted)]">
            <li><Link to="/orders/track" className="hover:text-[var(--ss-accent)]">Track Your Order</Link></li>
            <li><Link to="/account" className="hover:text-[var(--ss-accent)]">My Account & Addresses</Link></li>
            <li><Link to="/wishlist" className="hover:text-[var(--ss-accent)]">Saved Wishlist</Link></li>
            <li><Link to="/cart" className="hover:text-[var(--ss-accent)]">Shopping Bag</Link></li>
            <li><Link to="/admin" className="hover:text-[var(--ss-accent)]">Admin Operations Hub</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-3 space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--ss-text)]">
            Experience Studio
          </h4>
          <p className="text-xs text-[var(--ss-text-muted)] leading-relaxed">
            Switch live between Editorial Luxury, Modern Minimal, and Dark Luxury aesthetics at any time.
          </p>
          <button
            type="button"
            onClick={() => dispatch(toggleThemeStudio())}
            className="ss-btn-outline px-4 py-2 text-xs font-semibold hover:border-[var(--ss-accent)] transition-colors"
          >
            Open Theme Studio
          </button>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-[var(--ss-border)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--ss-text-muted)]">
          <span>© 2026 Arpitha. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  backendStatus === 'mongodb' || backendStatus === 'in-memory-fallback'
                    ? 'bg-emerald-500'
                    : 'bg-amber-500'
                }`}
              />
              {backendStatus === 'mongodb'
                ? 'API: MongoDB Live'
                : backendStatus === 'in-memory-fallback'
                ? 'API: Express Live'
                : 'Mode: Offline Cache'}
            </span>
            <span>Razorpay & Encrypted Checkout</span>
            <span>Privacy Policy</span>
            <span>Terms of Atelier</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
