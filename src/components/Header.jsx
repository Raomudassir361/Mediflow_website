import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  ClipboardList,
  FileUp,
  Menu,
  Search,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../controllers/StoreController';
import { ImageWithFallback } from './ImageWithFallback';
import { formatRupees } from '../utils/currency';
import { gsap, prefersReducedMotion } from '../utils/gsapMotion';

export const Header = () => {
  const {
    products,
    orders,
    cartCount,
    setIsCartOpen,
    user,
    unreadNotificationsCount,
    setIsPrescriptionModalOpen,
    deliveryOptions,
    categories,
  } = useStore();
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef(null);
  const navRowRef = useRef(null);
  const cartBadgeRef = useRef(null);
  const mobileDrawerRef = useRef(null);
  const prevCartCountRef = useRef(cartCount);
  const navigate = useNavigate();

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.genericName.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [products, searchQuery]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || !navRowRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(navRowRef.current, {
        y: -8,
        opacity: 0,
        duration: 0.4,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    });
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (prevCartCountRef.current !== cartCount && cartBadgeRef.current && !prefersReducedMotion()) {
      gsap.fromTo(
        cartBadgeRef.current,
        { scale: 1 },
        { scale: 1.28, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.out' }
      );
    }
    prevCartCountRef.current = cartCount;
  }, [cartCount]);

  useEffect(() => {
    if (!mobileMenuOpen || !mobileDrawerRef.current || prefersReducedMotion()) return;
    gsap.fromTo(
      mobileDrawerRef.current,
      { x: -36, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.24, ease: 'power3.out', clearProps: 'transform,opacity' }
    );
  }, [mobileMenuOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchFocused(false);
    setMobileMenuOpen(false);
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/shop');
    }
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/shop', label: 'Shop' },
    { to: '/categories', label: 'Categories' },
    { to: '/offers', label: 'Offers' },
    { to: '/about', label: 'About Us' },
    { to: '/contact', label: 'Contact Us' },
  ];

  const announcementMessages = [
    deliveryOptions.freeDeliveryThreshold > 0
      ? <>Free standard delivery on orders over {formatRupees(deliveryOptions.freeDeliveryThreshold)}</>
      : <>Delivery charges are calculated at checkout</>,
    <>Licensed pharmacist verification · Cash on Delivery available when enabled</>,
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-border">
      {/* Promotional announcement strip */}
      {showAnnouncement && (
        <div className="bg-navy text-white text-xs py-2 px-3 sm:px-4 overflow-hidden">
          <div className="max-w-7xl mx-auto flex items-center gap-3">
            <div className="announcement-marquee min-w-0 flex-1">
              <div className="announcement-track" aria-label="Offers and delivery announcements">
                {[false, true].map((duplicate) => (
                  <div
                    key={duplicate ? 'duplicate' : 'primary'}
                    className="announcement-group text-center font-medium leading-4"
                    aria-hidden={duplicate || undefined}
                  >
                    {announcementMessages.map((message, index) => (
                      <span key={index}>
                        {message}
                        {index < announcementMessages.length - 1 && (
                          <span className="ml-3 text-white/40" aria-hidden="true">•</span>
                        )}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowAnnouncement(false)}
              aria-label="Dismiss announcement"
              className="text-white/75 hover:text-white shrink-0 p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Navigation Row */}
      <div
        ref={navRowRef}
        className="relative max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-4 xl:gap-6"
      >
        {/* Mobile Menu Trigger + Brand Wordmark */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 -ml-1 sm:-ml-2 rounded-xl flex items-center justify-center text-navy hover:bg-tint cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link
            to="/"
            aria-label="MediFlow Online Pharmacy Home"
            className="flex items-center shrink-0"
          >
            <img
              src="/assets/aistudio/mediflow-logo_0b22c8be.svg"
              alt="MediFlow Online Pharmacy"
              className="h-7 min-[380px]:h-8 sm:h-9 xl:h-10 w-auto object-contain"
            />
          </Link>
        </div>

        {/* Desktop Primary Nav Links */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-[13px] xl:text-sm font-medium text-navy shrink-0"
        >
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 transition-colors hover:text-primary ${
                  isActive
                    ? 'text-primary font-semibold border-b-2 border-primary'
                    : 'text-navy'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Prominent Medicine Search Bar (Desktop & Tablet) */}
        <div ref={searchBoxRef} className="hidden md:block flex-1 min-w-42.5 max-w-sm xl:max-w-md relative">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search className="w-4 h-4 text-muted absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Search medicines or generics..."
              aria-label="Search medicines by brand or generic name"
              className="w-full h-10 pl-9 pr-18 rounded-xl bg-canvas border border-border text-xs lg:text-sm text-navy placeholder:text-muted focus:bg-white focus:border-primary focus:outline-none transition-colors"
            />
            <button
              type="submit"
              className="absolute right-1.5 h-7 px-2.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Search
            </button>
          </form>

          {/* Autocomplete Dropdown */}
          {searchFocused && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-12 bg-white rounded-2xl shadow-xl border border-border overflow-hidden z-50">
              <div className="px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted bg-canvas border-b border-border">
                Matching Medicines & Products
              </div>
              <ul>
                {suggestions.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`/product/${item.id}`}
                      onClick={() => setSearchFocused(false)}
                      className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-tint transition-colors"
                    >
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-canvas shrink-0">
                        <ImageWithFallback
                          src={item.image}
                          alt={item.name}
                          fallbackTitle={item.name}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-navy truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-muted truncate">
                          {item.genericName} · {item.brand}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-primary tabular-nums shrink-0">
                        {formatRupees(item.price)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={handleSearchSubmit}
                className="w-full px-3.5 py-2.5 text-xs font-semibold text-primary bg-canvas hover:bg-tint text-left flex items-center justify-between border-t border-border cursor-pointer"
              >
                <span>See all results for "{searchQuery}"</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Account & Cart Actions */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <Link
            to="/search"
            aria-label="Search medicines"
            className="md:hidden w-9 h-9 rounded-xl flex items-center justify-center text-navy hover:bg-tint"
          >
            <Search className="w-5 h-5" />
          </Link>

          <Link
            to={user ? '/account' : '/login'}
            aria-label={user ? 'My Account' : 'Sign In'}
            className="relative h-9 sm:h-10 px-2 sm:px-2.5 border border-border rounded-xl hover:bg-tint text-primary flex items-center gap-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <User className="w-5 h-5 text-navy" strokeWidth={1.9} />
            <span className="hidden xl:inline">
              {user ? user.name.split(' ')[0] : 'Sign In'}
            </span>
            {user && unreadNotificationsCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-warning text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {unreadNotificationsCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Open shopping cart (${cartCount} items)`}
            className="relative h-9 sm:h-10 px-2 sm:px-3 rounded-xl border border-border hover:bg-tint text-primary flex items-center gap-1.5 sm:gap-2 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 text-primary" strokeWidth={2} />
            <span className="hidden sm:inline">Cart</span>
            <span
              ref={cartBadgeRef}
              className="min-w-4.5 sm:min-w-5 h-4.5 sm:h-5 px-1 sm:px-1.5 rounded-full bg-primary text-white text-[11px] sm:text-xs font-bold flex items-center justify-center tabular-nums"
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Slide-Out Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-navy/50 backdrop-blur-xs flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            ref={mobileDrawerRef}
            className="w-80 max-w-[85vw] bg-white h-full flex flex-col shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <img
                src="/assets/aistudio/mediflow-logo_0b22c8be.svg"
                alt="MediFlow Online Pharmacy"
                className="h-8 w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="w-9 h-9 rounded-full hover:bg-canvas flex items-center justify-center text-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="p-4 border-b border-border">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-muted absolute left-3" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search brand or generic..."
                  className="w-full h-11 pl-9 pr-3 rounded-xl bg-canvas border border-border text-sm focus:border-primary focus:outline-none"
                />
              </div>
            </form>

            <div className="p-4 space-y-1 border-b border-border">
              {navLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-navy hover:bg-tint hover:text-primary"
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-muted" />
                </Link>
              ))}
            </div>

            <div className="p-4 space-y-2 border-b border-border">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsPrescriptionModalOpen(true);
                }}
                className="w-full h-11 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold flex items-center justify-center gap-2"
              >
                <FileUp className="w-4 h-4" />
                <span>Upload Prescription</span>
              </button>
              <Link
                to="/orders"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full h-11 px-4 rounded-xl border border-border text-navy text-sm font-semibold flex items-center justify-center gap-2"
              >
                <ClipboardList className="w-4 h-4 text-primary" />
                <span>View My Orders ({orders.length})</span>
              </Link>
            </div>

            <div className="p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted px-2 mb-2">
                Pharmacy Categories
              </p>
              <div className="space-y-0.5">
                {categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    to={`/shop?category=${cat.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-sm text-navy hover:bg-canvas"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
