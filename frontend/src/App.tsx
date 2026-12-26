import React, { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/store';
import { syncCatalogFromBackend } from '@/store/catalogSlice';
import { syncOrdersFromBackend } from '@/store/ordersSlice';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ThemeStudioDrawer } from '@/components/layout/ThemeStudioDrawer';
import { CartDrawer } from '@/components/shop/CartDrawer';
import { SearchOverlay } from '@/components/shop/SearchOverlay';
import { QuickViewModal } from '@/components/shop/QuickViewModal';
import { ComparisonBarAndModal } from '@/components/shop/ComparisonModal';
import { ConciergeWidget } from '@/components/shop/ConciergeWidget';
import { HomePage } from '@/pages/HomePage';
import { ShopPage } from '@/pages/ShopPage';
import { ProductDetailPage } from '@/pages/ProductDetailPage';
import { CartPage } from '@/pages/CartPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { WishlistPage } from '@/pages/WishlistPage';
import { AuthPage } from '@/pages/AuthPage';
import { AccountPage } from '@/pages/AccountPage';
import { OrderTrackingPage } from '@/pages/OrderTrackingPage';
import { AdminDashboardPage } from '@/pages/AdminDashboardPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
};

const ThemeAndBackendSync: React.FC = () => {
  const dispatch = useAppDispatch();
  const { style, accent, radius } = useAppSelector((s) => s.theme);
  const authUser = useAppSelector((s) => s.auth.user);
  const authToken = useAppSelector((s) => s.auth.token);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', style);
    root.setAttribute('data-accent', accent);
    root.setAttribute('data-radius', radius);
  }, [style, accent, radius]);

  useEffect(() => {
    if (authToken && authUser) {
      dispatch(syncCatalogFromBackend());
      dispatch(syncOrdersFromBackend(authUser.id));
    }
  }, [authToken, authUser?.id, dispatch]);

  return null;
};

const AppContent: React.FC = () => {
  const authToken = useAppSelector((s) => s.auth.token);
  const authUser = useAppSelector((s) => s.auth.user);
  const location = useLocation();
  const isAuthenticated = Boolean(authToken);

  if (!isAuthenticated && location.pathname !== '/auth') {
    return <Navigate to="/auth" replace />;
  }
  if (isAuthenticated && location.pathname === '/auth') {
    return (
      <Navigate
        to={authUser?.role === 'admin' ? '/admin' : '/account'}
        replace
      />
    );
  }

  return (
    <>
      {isAuthenticated ? (
        <div className="min-h-screen flex flex-col bg-[var(--ss-bg)] text-[var(--ss-text)]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/shop/:category" element={<ShopPage />} />
              <Route path="/product/:id" element={<ProductDetailPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/orders/track" element={<OrderTrackingPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
          <CartDrawer />
          <SearchOverlay />
          <QuickViewModal />
          <ThemeStudioDrawer />
          <ComparisonBarAndModal />
          <ConciergeWidget />
        </div>
      ) : (
        <main className="min-h-screen bg-[var(--ss-bg)] text-[var(--ss-text)]">
          <AuthPage />
        </main>
      )}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--ss-surface)',
            color: 'var(--ss-text)',
            border: '1px solid var(--ss-border)',
            borderRadius: '14px',
            fontSize: '13px',
          },
        }}
      />
    </>
  );
};

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ThemeAndBackendSync />
        <ScrollToTop />
        <AppContent />
      </BrowserRouter>
    </MotionConfig>
  );
};

export default App;
