import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  ClipboardList,
  FileUp,
  Menu,
  PackageSearch,
  Search,
  ShoppingCart,
  Truck,
  User,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/pharmacyData';
import { useStore } from '../context/StoreContext';
import { ImageWithFallback } from './ImageWithFallback';
import { FREE_SHIPPING_THRESHOLD, formatRupees } from '../utils/currency';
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
  } = useStore();
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [trackDropdownOpen, setTrackDropdownOpen] = useState(false);
  const [quickTrackId, setQuickTrackId] = useState('');
  const searchBoxRef = useRef(null);
  const trackBoxRef = useRef(null);
  const navRowRef = useRef(null);
  const cartBadgeRef = useRef(null);
  const trackMenuRef = useRef(null);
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
      if (trackBoxRef.current && !trackBoxRef.current.contains(e.target)) {
        setTrackDropdownOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSearchFocused(false);
        setTrackDropdownOpen(false);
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
    if (!trackDropdownOpen || !trackMenuRef.current || prefersReducedMotion()) return;
    gsap.fromTo(
      trackMenuRef.current,
      { y: -8, opacity: 0, scale: 0.97 },
      { y: 0, opacity: 1, scale: 1, duration: 0.18, ease: 'power2.out', clearProps: 'transform,opacity' }
    );
  }, [trackDropdownOpen]);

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

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#E2E8F0]">
      {/* Slim Announcement Bar (<= 36px) */}
      {showAnnouncement && (
        <div className="bg-[#0F172A] text-white text-xs py-1.5 px-3 sm:px-4">
          <div className="max-w-7xl mx-auto flex items-center gap-3">
            <div className="flex-1 overflow-hidden">
              <div className="animate-mediflow-marquee whitespace-nowrap font-medium">
                {[0, 1].map((dup) => (
                  <div key={dup} className="flex items-center gap-8 pr-8" aria-hidden={dup === 1}>
                    <span>
                      Free standard pharmacy delivery over {formatRupees(FREE_SHIPPING_THRESHOLD)} · Use code{' '}
                      <strong className="text-[#F59E0B] font-semibold">HEALTH10</strong> for 10% off Wellness
                    </span>
                    <span className="text-white/40">•</span>
                    <span>
                      Save Rs. 500 on orders over Rs. 3,500 with code{' '}
                      <strong className="text-[#F59E0B] font-semibold">FIRSTORDER</strong>
                    </span>
                    <span className="text-white/40">•</span>
                    <span>
                      Licensed pharmacist verification & Cash on Delivery available
                    </span>
                    <span className="text-white/40">•</span>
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
            className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 -ml-1 sm:-ml-2 rounded-xl flex items-center justify-center text-[#0F172A] hover:bg-[#EFF6FF] cursor-pointer"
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
          className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-[13px] xl:text-sm font-medium text-[#0F172A] shrink-0"
        >
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#2563EB] ${
                  isActive
                    ? 'text-[#2563EB] font-semibold border-b-2 border-[#2563EB]'
                    : 'text-[#0F172A]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Prominent Medicine Search Bar (Desktop & Tablet) */}
        <div ref={searchBoxRef} className="hidden md:block flex-1 min-w-[170px] max-w-sm xl:max-w-md relative">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 pointer-events-none" />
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
              className="w-full h-10 pl-9 pr-18 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs lg:text-sm text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus:border-[#2563EB] focus:outline-none transition-colors"
            />
            <button
              type="submit"
              className="absolute right-1.5 h-7 px-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Search
            </button>
          </form>

          {/* Autocomplete Dropdown */}
          {searchFocused && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-12 bg-white rounded-2xl shadow-xl border border-[#E2E8F0] overflow-hidden z-50">
              <div className="px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B] bg-[#F8FAFC] border-b border-[#E2E8F0]">
                Matching Medicines & Products
              </div>
              <ul>
                {suggestions.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`/product/${item.id}`}
                      onClick={() => setSearchFocused(false)}
                      className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-[#EFF6FF] transition-colors"
                    >
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#F8FAFC] shrink-0">
                        <ImageWithFallback
                          src={item.image}
                          alt={item.name}
                          fallbackTitle={item.name}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#0F172A] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#64748B] truncate">
                          {item.genericName} · {item.brand}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-[#2563EB] tabular-nums shrink-0">
                        {formatRupees(item.price)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={handleSearchSubmit}
                className="w-full px-3.5 py-2.5 text-xs font-semibold text-[#2563EB] bg-[#F8FAFC] hover:bg-[#EFF6FF] text-left flex items-center justify-between border-t border-[#E2E8F0] cursor-pointer"
              >
                <span>See all results for "{searchQuery}"</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Track Order, Account & Cart Actions */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <Link
            to="/search"
            aria-label="Search medicines"
            className="md:hidden w-9 h-9 rounded-xl flex items-center justify-center text-[#0F172A] hover:bg-[#EFF6FF]"
          >
            <Search className="w-5 h-5" />
          </Link>

          {/* Track Order Dropdown */}
          <div ref={trackBoxRef} className="sm:relative">
            <button
              type="button"
              onClick={() => setTrackDropdownOpen((open) => !open)}
              aria-expanded={trackDropdownOpen}
              aria-haspopup="menu"
              aria-label="Track Order options"
              className={`h-9 sm:h-10 px-2 sm:px-3 rounded-xl border text-[#0F172A] flex items-center gap-1 sm:gap-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                trackDropdownOpen
                  ? 'border-[#2563EB] bg-[#EFF6FF]'
                  : 'border-[#E2E8F0] hover:border-[#2563EB] hover:bg-[#EFF6FF]/60'
              }`}
            >
              <PackageSearch className="w-4 h-4 text-[#2563EB] shrink-0" strokeWidth={2} />
              <span className="hidden sm:inline">Track Order</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#64748B] transition-transform duration-150 ${
                  trackDropdownOpen ? 'rotate-180 text-[#2563EB]' : ''
                }`}
              />
            </button>

            {trackDropdownOpen && (
              <div
                ref={trackMenuRef}
                role="menu"
                className="absolute left-3 right-3 sm:left-auto sm:right-0 top-14 sm:top-12 sm:w-80 bg-white rounded-2xl shadow-xl border border-[#E2E8F0] overflow-hidden z-50"
              >
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const id = quickTrackId.trim();
                    setTrackDropdownOpen(false);
                    navigate(id ? `/track-order?id=${encodeURIComponent(id)}` : '/track-order');
                  }}
                  className="p-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] space-y-2"
                >
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    Quick Track by Order ID
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={quickTrackId}
                      onChange={(e) => setQuickTrackId(e.target.value)}
                      placeholder="e.g. MF-2026-1042"
                      className="flex-1 min-w-0 h-9 px-2.5 rounded-lg bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-9 px-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer shrink-0"
                    >
                      Track
                    </button>
                  </div>
                </form>

                <div className="p-1.5 space-y-0.5">
                  <Link
                    to="/track-order"
                    onClick={() => setTrackDropdownOpen(false)}
                    role="menuitem"
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#EFF6FF] transition-colors"
                  >
                    <Truck className="w-4 h-4 text-[#2563EB] shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">Track Order Status</p>
                      <p className="text-xs text-[#64748B]">Live dispensary & courier timeline</p>
                    </div>
                  </Link>

                  <Link
                    to="/orders"
                    onClick={() => setTrackDropdownOpen(false)}
                    role="menuitem"
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#EFF6FF] transition-colors"
                  >
                    <ClipboardList className="w-4 h-4 text-[#2563EB] shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#0F172A]">View My Orders</p>
                      <p className="text-xs text-[#64748B]">Receipts, details & quick reorder</p>
                    </div>
                  </Link>
                </div>

                {orders.length > 0 && (
                  <div className="border-t border-[#E2E8F0] p-2 bg-[#F8FAFC]">
                    <p className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                      Recent Orders
                    </p>
                    {orders.slice(0, 2).map((order) => (
                      <Link
                        key={order.id}
                        to={`/track-order?id=${order.id}`}
                        onClick={() => setTrackDropdownOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-white text-xs transition-colors"
                      >
                        <span className="font-mono font-semibold text-[#0F172A]">{order.id}</span>
                        <span className="text-[#16A34A] font-medium truncate ml-2">
                          {order.status}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <Link
            to={user ? '/account' : '/login'}
            aria-label={user ? 'My Account' : 'Sign In'}
            className="relative h-9 sm:h-10 px-2 sm:px-2.5 rounded-xl hover:bg-[#EFF6FF] text-[#0F172A] flex items-center gap-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <User className="w-5 h-5 text-[#0F172A]" strokeWidth={1.9} />
            <span className="hidden xl:inline">
              {user ? user.name.split(' ')[0] : 'Sign In'}
            </span>
            {user && unreadNotificationsCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#F59E0B] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {unreadNotificationsCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Open shopping cart (${cartCount} items)`}
            className="relative h-9 sm:h-10 px-2 sm:px-3 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#0F172A] flex items-center gap-1.5 sm:gap-2 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 text-[#2563EB]" strokeWidth={2} />
            <span className="hidden sm:inline">Cart</span>
            <span
              ref={cartBadgeRef}
              className="min-w-[18px] sm:min-w-[20px] h-4.5 sm:h-5 px-1 sm:px-1.5 rounded-full bg-[#2563EB] text-white text-[11px] sm:text-xs font-bold flex items-center justify-center tabular-nums"
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Slide-Out Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#0F172A]/50 backdrop-blur-xs flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            ref={mobileDrawerRef}
            className="w-80 max-w-[85vw] bg-white h-full flex flex-col shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <img
                src="/assets/aistudio/mediflow-logo_0b22c8be.svg"
                alt="MediFlow Online Pharmacy"
                className="h-8 w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="w-9 h-9 rounded-full hover:bg-[#F8FAFC] flex items-center justify-center text-[#64748B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="p-4 border-b border-[#E2E8F0]">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search brand or generic..."
                  className="w-full h-11 pl-9 pr-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </form>

            <div className="p-4 space-y-1 border-b border-[#E2E8F0]">
              {navLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-[#64748B]" />
                </Link>
              ))}
            </div>

            <div className="p-4 space-y-2 border-b border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsPrescriptionModalOpen(true);
                }}
                className="w-full h-11 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold flex items-center justify-center gap-2"
              >
                <FileUp className="w-4 h-4" />
                <span>Upload Prescription</span>
              </button>
              <Link
                to="/orders"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full h-11 px-4 rounded-xl border border-[#E2E8F0] text-[#0F172A] text-sm font-semibold flex items-center justify-center gap-2"
              >
                <ClipboardList className="w-4 h-4 text-[#2563EB]" />
                <span>View My Orders ({orders.length})</span>
              </Link>
            </div>

            <div className="p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] px-2 mb-2">
                Pharmacy Categories
              </p>
              <div className="space-y-0.5">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.slug}
                    to={`/shop?category=${cat.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-sm text-[#0F172A] hover:bg-[#F8FAFC]"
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
