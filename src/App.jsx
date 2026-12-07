import { lazy, Suspense, useLayoutEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider, useStore } from './controllers/StoreController';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { CartDrawer } from './components/CartDrawer';
import { QuickViewModal } from './components/QuickViewModal';
import { PrescriptionModal } from './components/PrescriptionModal';
import { ToastBanner } from './components/ToastBanner';

function ApiStatusBanner() {
  const { catalogError } = useStore();
  if (!catalogError) return null;

  return (
    <div role="alert" className="mx-auto my-4 w-[min(100%-2rem,80rem)] rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
      pharmacy catalog unavailable: {catalogError}
    </div>
  );
}
function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    const resetScroll = () => {
      window.history.scrollRestoration = 'manual';
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    };

    resetScroll();
    const frameId = window.requestAnimationFrame(resetScroll);

    return () => window.cancelAnimationFrame(frameId);
  }, [pathname]);

  return null;
}

const lazyPage = (load, name) =>
  lazy(() => load().then((module) => ({ default: module[name] })));

const HomePage = lazyPage(() => import('./pages/HomePage.jsx'), 'HomePage');
const ShopPage = lazyPage(() => import('./pages/ShopPage.jsx'), 'ShopPage');
const CategoriesPage = lazyPage(() => import('./pages/CategoriesPage.jsx'), 'CategoriesPage');
const SearchResultsPage = lazyPage(() => import('./pages/SearchResultsPage.jsx'), 'SearchResultsPage');
const ProductDetailsPage = lazyPage(() => import('./pages/ProductDetailsPage.jsx'), 'ProductDetailsPage');
const CartPage = lazyPage(() => import('./pages/CartPage.jsx'), 'CartPage');
const CheckoutPage = lazyPage(() => import('./pages/CheckoutPage.jsx'), 'CheckoutPage');
const LoginPage = lazyPage(() => import('./pages/LoginPage.jsx'), 'LoginPage');
const RegisterPage = lazyPage(() => import('./pages/RegisterPage.jsx'), 'RegisterPage');
const VerifyEmailPage = lazyPage(() => import('./pages/VerifyEmailPage.jsx'), 'VerifyEmailPage');
const AccountPage = lazyPage(() => import('./pages/AccountPage.jsx'), 'AccountPage');
const OrdersPage = lazyPage(() => import('./pages/OrdersPage.jsx'), 'OrdersPage');
const TrackOrderPage = lazyPage(() => import('./pages/TrackOrderPage.jsx'), 'TrackOrderPage');
const OffersPage = lazyPage(() => import('./pages/OffersPage.jsx'), 'OffersPage');
const AboutPage = lazyPage(() => import('./pages/AboutPage.jsx'), 'AboutPage');
const ContactPage = lazyPage(() => import('./pages/ContactPage.jsx'), 'ContactPage');
const FaqsPage = lazyPage(() => import('./pages/FaqsPage.jsx'), 'FaqsPage');
const HelpPage = lazyPage(() => import('./pages/HelpPage.jsx'), 'HelpPage');

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <StoreProvider>
        <div className="min-h-screen flex flex-col bg-canvas text-navy overflow-x-clip">
          <Header />
          <ApiStatusBanner />
          <main className="flex-1 w-full">
            <Suspense fallback={<div className="min-h-[50vh]" aria-busy="true" />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/shop" element={<ShopPage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/search" element={<SearchResultsPage />} />
                <Route path="/product/:id" element={<ProductDetailsPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/verify-email" element={<VerifyEmailPage />} />
                <Route path="/account" element={<AccountPage />} />
                <Route path="/orders" element={<OrdersPage />} />
                <Route path="/track-order" element={<TrackOrderPage />} />
                <Route path="/offers" element={<OffersPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/faqs" element={<FaqsPage />} />
                <Route path="/help" element={<HelpPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
          <MobileBottomNav />
          <CartDrawer />
          <QuickViewModal />
          <PrescriptionModal />
          <ToastBanner />
        </div>
      </StoreProvider>
    </BrowserRouter>
  );
}
