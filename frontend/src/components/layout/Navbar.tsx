import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Heart,
  Menu,
  Palette,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store';
import { setCartDrawerOpen } from '@/store/cartSlice';
import { setSearchOverlayOpen } from '@/store/catalogSlice';
import { setCurrency, toggleThemeStudio } from '@/store/themeSlice';
import { CurrencyCode } from '@/types';
import { FEATURED_COLLECTIONS } from '@/data/collections';
import { SafeImage } from '@/components/ui/SafeImage';

const MEGA_MENU_DATA: Record<
  string,
  {
    title: string;
    subtitle: string;
    links: { label: string; to: string }[];
    featured: { title: string; image: string; to: string; tag: string };
  }
> = {
  men: {
    title: 'Menswear Atelier',
    subtitle: 'Architectural tailoring, merino knitwear & Goodyear footwear',
    links: [
      { label: 'Outerwear & Overcoats', to: '/shop/men?q=Coat' },
      { label: 'Merino Knitwear', to: '/shop/men?q=Merino' },
      { label: 'Tailored Blazers & Trousers', to: '/shop/men?q=Blazer' },
      { label: 'Calfskin Sneakers & Boots', to: '/shop/men?q=Boots' },
      { label: 'Selvedge Denim', to: '/shop/men?q=Denim' },
      { label: 'All Men’s Collection', to: '/shop/men' },
    ],
    featured: {
      title: 'Double-Breasted Cashmere Overcoat',
      image:
        'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=700&q=80',
      to: '/product/men-01',
      tag: 'Best Seller',
    },
  },
  women: {
    title: 'Womenswear Edit',
    subtitle: 'Grade 6A mulberry silk, double-faced cashmere & sculpted tailoring',
    links: [
      { label: 'Silk & Evening Dresses', to: '/shop/women?q=Dress' },
      { label: 'Cashmere Coats & Trenches', to: '/shop/women?q=Coat' },
      { label: 'Wide-Leg Tailoring', to: '/shop/women?q=Trousers' },
      { label: 'Knitwear & Blouses', to: '/shop/women?q=Cardigan' },
      { label: 'Architectural Footwear', to: '/shop/women?q=Boots' },
      { label: 'All Women’s Collection', to: '/shop/women' },
    ],
    featured: {
      title: 'Bias-Cut Mulberry Silk Slip Midi',
      image:
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=700&q=80',
      to: '/product/women-01',
      tag: 'Signature Piece',
    },
  },
  electronics: {
    title: 'Minimal Tech & Sound',
    subtitle: 'Beryllium acoustics, CNC keyboards & precision optics',
    links: [
      { label: 'ANC Reference Headphones', to: '/shop/electronics?q=Headphones' },
      { label: 'Mechanical Keyboards', to: '/shop/electronics?q=Keyboard' },
      { label: 'Hi-Fi Speakers & Vinyl', to: '/shop/electronics?q=Speaker' },
      { label: 'Titanium Smartwatches', to: '/shop/electronics?q=Smartwatch' },
      { label: 'Rangefinder Cameras', to: '/shop/electronics?q=Camera' },
      { label: 'All Electronics', to: '/shop/electronics' },
    ],
    featured: {
      title: 'Kuro Reference ANC Headphones',
      image:
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80',
      to: '/product/elec-01',
      tag: 'Audiophile Choice',
    },
  },
  accessories: {
    title: 'Fine Accessories',
    subtitle: 'Swiss horology, Florentine leather goods & Grasse extrait',
    links: [
      { label: 'Automatic Watches', to: '/shop/accessories?q=Watch' },
      { label: 'Leather Totes & Bags', to: '/shop/accessories?q=Tote' },
      { label: 'Japanese Acetate Eyewear', to: '/shop/accessories?q=Sunglasses' },
      { label: '18K Vermeil Jewelry', to: '/shop/accessories?q=Necklace' },
      { label: 'Cashmere Scarves & Scent', to: '/shop/accessories?q=Scarf' },
      { label: 'All Accessories', to: '/shop/accessories' },
    ],
    featured: {
      title: 'Atelier Automatic Chronograph',
      image:
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80',
      to: '/product/acc-01',
      tag: 'Swiss Movement',
    },
  },
};

export const Navbar: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const cartItems = useAppSelector((s) => s.cart.items);
  const wishlistEntries = useAppSelector((s) => s.wishlist.entries);
  const user = useAppSelector((s) => s.auth.user);
  const themeStyle = useAppSelector((s) => s.theme.style);
  const currency = useAppSelector((s) => s.theme.currency);

  const [activeMega, setActiveMega] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlistEntries.length;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setActiveMega(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        dispatch(setSearchOverlayOpen(true));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dispatch]);

  const navItems = [
    { label: 'Home', to: '/', megaKey: null },
    { label: 'Shop', to: '/shop', megaKey: null },
    { label: 'Men', to: '/shop/men', megaKey: 'men' },
    { label: 'Women', to: '/shop/women', megaKey: 'women' },
    { label: 'Electronics', to: '/shop/electronics', megaKey: 'electronics' },
    { label: 'Accessories', to: '/shop/accessories', megaKey: 'accessories' },
    { label: 'Collections', to: '/shop?collection=autumn-atelier', megaKey: 'collections' },
  ];

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'backdrop-blur-xl bg-[var(--ss-bg)]/90 border-b border-[var(--ss-border)] shadow-sm'
          : 'bg-[var(--ss-bg)]/80 backdrop-blur-md border-b border-[var(--ss-border)]/60'
      }`}
      onMouseLeave={() => setActiveMega(null)}
    >
      {/* Top Announcement Ribbon */}
      <div className="bg-[var(--ss-text)] text-[var(--ss-bg)] text-[11px] tracking-[0.16em] uppercase py-1.5 px-4 text-center flex items-center justify-center gap-3">
        <Sparkles size={12} className="opacity-80 shrink-0" />
        <span>
          A considered collection of fashion, technology, and everyday objects
        </span>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 md:h-[72px] flex items-center justify-between gap-4">
        {/* Left: Mobile Menu Button + Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 -ml-2 rounded-full hover:bg-[var(--ss-surface-elevated)] text-[var(--ss-text)]"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>

          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-full bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)] flex items-center justify-center font-display text-sm font-bold tracking-tight transition-transform group-hover:scale-105">
              A
            </div>
            <div className="leading-none">
              <span className="font-display text-xl md:text-2xl font-semibold tracking-tight text-[var(--ss-text)]">
                Arpitha
              </span>
              <span className="hidden sm:block text-[9px] tracking-[0.26em] uppercase text-[var(--ss-text-muted)] mt-0.5">
                Curated · Considered · Personal
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
          {navItems.map((item) => (
            <div
              key={item.label}
              onMouseEnter={() => setActiveMega(item.megaKey)}
              className="relative"
            >
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 text-[13px] font-medium tracking-wide inline-flex items-center gap-1 rounded-full transition-colors ${
                    isActive
                      ? 'text-[var(--ss-accent)] bg-[var(--ss-accent-soft)]'
                      : 'text-[var(--ss-text)] hover:text-[var(--ss-accent)]'
                  }`
                }
              >
                {item.label}
                {item.megaKey && (
                  <ChevronDown
                    size={13}
                    className={`transition-transform duration-200 ${
                      activeMega === item.megaKey ? 'rotate-180' : ''
                    }`}
                  />
                )}
              </NavLink>
            </div>
          ))}
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => dispatch(setSearchOverlayOpen(true))}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-full hover:bg-[var(--ss-surface-elevated)] text-[var(--ss-text)] transition-colors"
            aria-label="Search products"
            title="Search (Ctrl+K)"
          >
            <Search size={18} />
            <span className="hidden xl:inline text-xs text-[var(--ss-text-muted)] border border-[var(--ss-border)] px-1.5 py-0.5 rounded">
              Ctrl K
            </span>
          </button>

          <select
            value={currency}
            onChange={(e) => dispatch(setCurrency(e.target.value as CurrencyCode))}
            aria-label="Currency selector"
            className="hidden md:block px-2.5 py-1.5 rounded-full bg-[var(--ss-surface)] border border-[var(--ss-border)] text-[11px] font-semibold focus:outline-none focus:border-[var(--ss-accent)] cursor-pointer"
          >
            <option value="USD">USD $</option>
            <option value="EUR">EUR €</option>
            <option value="GBP">GBP £</option>
            <option value="INR">INR ₹</option>
          </select>

          <button
            type="button"
            onClick={() => dispatch(toggleThemeStudio())}
            className="p-2 rounded-full hover:bg-[var(--ss-surface-elevated)] text-[var(--ss-text)] transition-colors relative"
            aria-label="Customize theme"
            title={`Theme Studio (${themeStyle})`}
          >
            <Palette size={18} />
          </button>

          <Link
            to="/wishlist"
            className="relative p-2 rounded-full hover:bg-[var(--ss-surface-elevated)] text-[var(--ss-text)] transition-colors"
            aria-label="Wishlist"
          >
            <Heart size={18} />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)] text-[10px] font-bold flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => dispatch(setCartDrawerOpen(true))}
            className="relative p-2 rounded-full hover:bg-[var(--ss-surface-elevated)] text-[var(--ss-text)] transition-colors"
            aria-label="Shopping cart"
          >
            <ShoppingBag size={18} />
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--ss-accent)] text-[var(--ss-accent-contrast)] text-[10px] font-bold flex items-center justify-center"
              >
                {cartCount}
              </motion.span>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate(user ? '/account' : '/auth')}
            className="hidden sm:inline-flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-[var(--ss-border)] hover:border-[var(--ss-accent)] text-[var(--ss-text)] transition-colors"
          >
            <UserIcon size={15} />
            <span className="text-xs font-medium max-w-[90px] truncate">
              {user ? user.name.split(' ')[0] : 'Sign In'}
            </span>
          </button>

          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--ss-accent-soft)] text-[var(--ss-accent)] text-xs font-semibold"
              title="Admin Dashboard"
            >
              <ShieldCheck size={14} />
              Admin
            </Link>
          )}
        </div>
      </div>

      {/* Animated Mega Menu */}
      <AnimatePresence>
        {activeMega && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="hidden lg:block absolute left-0 right-0 top-full bg-[var(--ss-surface)] border-b border-[var(--ss-border)] shadow-2xl"
          >
            <div className="max-w-[1440px] mx-auto px-10 py-8">
              {activeMega === 'collections' ? (
                <div className="grid grid-cols-4 gap-6">
                  {FEATURED_COLLECTIONS.map((col) => (
                    <Link
                      key={col.id}
                      to={col.categoryLink}
                      className="group block"
                    >
                      <div className="aspect-[16/10] overflow-hidden rounded-lg mb-3 bg-[var(--ss-surface-elevated)]">
                        <SafeImage
                          src={col.image}
                          alt={col.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <p className="text-[11px] uppercase tracking-widest text-[var(--ss-accent)] font-semibold">
                        {col.subtitle}
                      </p>
                      <h4 className="font-display text-lg font-semibold text-[var(--ss-text)] group-hover:text-[var(--ss-accent)] transition-colors">
                        {col.title}
                      </h4>
                      <p className="text-xs text-[var(--ss-text-muted)] line-clamp-1 mt-0.5">
                        {col.description}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : (
                MEGA_MENU_DATA[activeMega] && (
                  <div className="grid grid-cols-12 gap-8 items-center">
                    <div className="col-span-4 space-y-2">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--ss-accent)] font-semibold">
                        Curated Category
                      </p>
                      <h3 className="font-display text-3xl font-semibold text-[var(--ss-text)]">
                        {MEGA_MENU_DATA[activeMega].title}
                      </h3>
                      <p className="text-sm text-[var(--ss-text-muted)] leading-relaxed">
                        {MEGA_MENU_DATA[activeMega].subtitle}
                      </p>
                    </div>
                    <div className="col-span-4 grid grid-cols-1 gap-2 border-l border-[var(--ss-border)] pl-8">
                      {MEGA_MENU_DATA[activeMega].links.map((l) => (
                        <Link
                          key={l.label}
                          to={l.to}
                          className="text-sm text-[var(--ss-text)] hover:text-[var(--ss-accent)] hover:translate-x-1 transition-all py-1 font-medium"
                        >
                          {l.label}
                        </Link>
                      ))}
                    </div>
                    <div className="col-span-4">
                      <Link
                        to={MEGA_MENU_DATA[activeMega].featured.to}
                        className="group flex items-center gap-4 p-3 rounded-xl bg-[var(--ss-surface-elevated)] border border-[var(--ss-border)] hover:border-[var(--ss-accent)] transition-colors"
                      >
                        <div className="w-24 h-28 rounded-lg overflow-hidden shrink-0">
                          <SafeImage
                            src={MEGA_MENU_DATA[activeMega].featured.image}
                            alt={MEGA_MENU_DATA[activeMega].featured.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <div>
                          <span className="inline-block text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full bg-[var(--ss-accent-soft)] text-[var(--ss-accent)] font-semibold mb-1.5">
                            {MEGA_MENU_DATA[activeMega].featured.tag}
                          </span>
                          <h4 className="font-display text-base font-semibold text-[var(--ss-text)] leading-snug">
                            {MEGA_MENU_DATA[activeMega].featured.title}
                          </h4>
                          <span className="text-xs text-[var(--ss-accent)] font-medium mt-2 inline-block">
                            Explore Piece →
                          </span>
                        </div>
                      </Link>
                    </div>
                  </div>
                )
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              onClick={(e) => e.stopPropagation()}
              className="w-[84%] max-w-sm h-full bg-[var(--ss-surface)] border-r border-[var(--ss-border)] p-6 flex flex-col justify-between overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-[var(--ss-border)]">
                  <span className="font-display text-xl font-semibold">Arpitha</span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="p-2 rounded-full hover:bg-[var(--ss-surface-elevated)]"
                    aria-label="Close mobile menu"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="py-5 space-y-1">
                  {navItems.map((item) => (
                    <Link
                      key={item.label}
                      to={item.to}
                      className="flex items-center justify-between px-3 py-3 rounded-lg text-base font-medium hover:bg-[var(--ss-surface-elevated)] transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>

                <div className="pt-4 border-t border-[var(--ss-border)] space-y-2">
                  <Link
                    to="/orders/track"
                    className="block px-3 py-2.5 text-sm text-[var(--ss-text-muted)] hover:text-[var(--ss-text)]"
                  >
                    Track Orders
                  </Link>
                  <Link
                    to="/account"
                    className="block px-3 py-2.5 text-sm text-[var(--ss-text-muted)] hover:text-[var(--ss-text)]"
                  >
                    My Account
                  </Link>
                  <Link
                    to="/admin"
                    className="block px-3 py-2.5 text-sm text-[var(--ss-accent)] font-medium"
                  >
                    Admin Studio
                  </Link>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--ss-border)] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    dispatch(toggleThemeStudio());
                  }}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ss-accent)]"
                >
                  <Palette size={16} />
                  Theme Studio
                </button>
                <Link
                  to={user ? '/account' : '/auth'}
                  className="ss-btn-primary px-4 py-2 text-xs font-semibold"
                >
                  {user ? user.name.split(' ')[0] : 'Sign In'}
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
