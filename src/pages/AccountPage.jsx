import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bell,
  FileCheck2,
  FileUp,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  Trash2,
  Truck,
  User,
} from 'lucide-react';
import { useStore } from '../controllers/StoreController';
import { ProductCard } from '../components/ProductCard';
import { gsap, prefersReducedMotion, useGsapPageAnimations } from '../utils/gsapMotion';

export const AccountPage = () => {
  const {
    user,
    authLoading,
    logout,
    updateProfile,
    addresses,
    addAddress,
    deleteAddress,
    setDefaultAddress,
    wishlist,
    products,
    prescriptions,
    setIsPrescriptionModalOpen,
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useStore();

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(
    initialTab === 'reminders' ? 'profile' : initialTab || 'profile'
  );

  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');

  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrName, setAddrName] = useState(user?.name || '');
  const [addrPhone, setAddrPhone] = useState(user?.phone || '');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrArea, setAddrArea] = useState('');

  const pageRef = useRef(null);
  const panelRef = useRef(null);

  useGsapPageAnimations(pageRef, [Boolean(user)]);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t) setActiveTab(t === 'reminders' ? 'profile' : t);
  }, [searchParams]);

  useEffect(() => {
    setProfileName(user?.name || '');
    setProfilePhone(user?.phone || '');
    setAddrName(user?.name || '');
    setAddrPhone(user?.phone || '');
  }, [user?.name, user?.phone]);

  useEffect(() => {
    if (!panelRef.current || prefersReducedMotion()) return;
    gsap.fromTo(
      panelRef.current,
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.28, ease: 'power2.out', clearProps: 'transform,opacity' }
    );
  }, [activeTab]);

  if (authLoading) {
    return <div className="min-h-[40vh] grid place-items-center text-sm text-muted" role="status">Loading your account…</div>;
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-navy">Sign In Required</h1>
        <p className="text-sm text-muted">
          Please sign in to view your saved addresses, prescriptions, and notifications.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            to="/login"
            className="h-11 px-6 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold inline-flex items-center transition-colors"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="h-11 px-6 rounded-xl border border-border bg-white text-navy hover:bg-canvas text-sm font-semibold inline-flex items-center"
          >
            Register
          </Link>
        </div>
      </div>
    );
  }

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    if (!addrName.trim() || !addrStreet.trim() || !addrCity.trim() || !addrArea.trim() || !addrPhone.trim()) return;
    addAddress({
      label: addrLabel || 'Address',
      fullName: addrName || user.name,
      phone: addrPhone,
      street: addrStreet.trim(),
      city: addrCity.trim(),
      area: addrArea.trim(),
      isDefault: addresses.length === 0,
    });
    setAddrStreet('');
    setAddrCity('');
    setAddrArea('');
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
    { id: 'addresses', label: 'Addresses', icon: <MapPin className="w-4 h-4" />, count: addresses.length },
    { id: 'wishlist', label: 'Wishlist', icon: <Heart className="w-4 h-4" />, count: wishlistProducts.length },
    { id: 'prescriptions', label: 'Prescriptions', icon: <FileCheck2 className="w-4 h-4" />, count: prescriptions.length },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" />, count: unreadNotificationsCount },
  ];

  return (
    <div ref={pageRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div
        data-gsap="reveal"
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border mb-8"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-navy">
            My MediFlow Account
          </h1>
          <p className="text-sm text-muted mt-1">
            {user.name} · {user.email} · Member since {user.memberSince}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/track-order"
            className="h-10 px-4 rounded-xl bg-white hover:bg-tint text-primary border border-border text-sm font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <Truck className="w-4 h-4" />
            <span>Track Order</span>
          </Link>
          <Link
            to="/orders"
            className="h-10 px-4 rounded-xl bg-white hover:bg-tint text-primary border border-border text-sm font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <Package className="w-4 h-4" />
            <span>My Orders</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="h-10 px-4 rounded-xl border border-border bg-white text-primary hover:bg-tint text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Tabs */}
        <aside className="lg:col-span-3 bg-white rounded-2xl border border-border p-2 flex lg:flex-col overflow-x-auto gap-1.5 lg:gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTab(tab.id)}
              className={`shrink-0 lg:w-full whitespace-nowrap flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-primary text-white font-semibold'
                  : 'text-navy hover:bg-canvas'
              }`}
            >
              <span className="flex items-center gap-2">
                {tab.icon}
                <span>{tab.label}</span>
              </span>
              {typeof tab.count === 'number' && tab.count > 0 && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full tabular-nums ${
                    activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-tint text-primary'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </aside>

        {/* Active Panel */}
        <div ref={panelRef} className="lg:col-span-9">
          {activeTab === 'profile' && (
            <div className="bg-white rounded-2xl border border-border p-5 sm:p-8 space-y-6">
              <h2 className="text-xl font-bold text-navy">Account Profile</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateProfile({ name: profileName, phone: profilePhone });
                }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl"
              >
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-border text-sm text-navy focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-border text-sm text-navy focus:border-primary focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-navy mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user.email}
                    className="w-full h-11 px-3.5 rounded-xl border border-border bg-canvas text-sm text-muted"
                  />
                </div>
                <div className="sm:col-span-2 pt-2">
                  <button
                    type="submit"
                    className="h-11 px-6 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold cursor-pointer transition-colors"
                  >
                    Save Profile Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-border p-4 sm:p-6">
                <h2 className="text-xl font-bold text-navy mb-4">Saved Delivery Addresses</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={`p-4 rounded-xl border space-y-2 ${
                        addr.isDefault ? 'border-primary bg-tint/40' : 'border-border'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-navy">
                          {addr.label}
                          {addr.isDefault && (
                            <span className="ml-2 text-xs font-semibold text-primary">
                              (Default)
                            </span>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteAddress(addr.id)}
                          aria-label="Delete address"
                          className="text-muted hover:text-danger cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-sm text-navy">{addr.fullName}</p>
                      <p className="text-xs text-muted">
                        {addr.street}, {addr.area}, {addr.city}
                      </p>
                      <p className="text-xs text-muted">{addr.phone}</p>
                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() => setDefaultAddress(addr.id)}
                          className="text-xs font-semibold text-primary hover:underline pt-1 cursor-pointer"
                        >
                          Set as Default
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-border p-4 sm:p-6">
                <h3 className="text-base font-bold text-navy mb-4 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-primary" />
                  <span>Add New Delivery Address</span>
                </h3>
                <form onSubmit={handleAddAddress} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={addrLabel}
                    onChange={(e) => setAddrLabel(e.target.value)}
                    placeholder="Label (e.g., Home, Parents)"
                    className="h-11 px-3.5 rounded-xl border border-border text-sm text-navy focus:border-primary focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={addrName}
                    onChange={(e) => setAddrName(e.target.value)}
                    placeholder="Recipient Full Name"
                    className="h-11 px-3.5 rounded-xl border border-border text-sm text-navy focus:border-primary focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={addrStreet}
                    onChange={(e) => setAddrStreet(e.target.value)}
                    placeholder="Street Address & Apartment *"
                    className="sm:col-span-2 h-11 px-3.5 rounded-xl border border-border text-sm text-navy focus:border-primary focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    placeholder="City *"
                    className="h-11 px-3.5 rounded-xl border border-border text-sm text-navy focus:border-primary focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={addrArea}
                    onChange={(e) => setAddrArea(e.target.value)}
                    placeholder="Area / Neighborhood *"
                    className="h-11 px-3.5 rounded-xl border border-border text-sm text-navy focus:border-primary focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    value={addrPhone}
                    onChange={(e) => setAddrPhone(e.target.value)}
                    placeholder="Phone Number *"
                    className="h-11 px-3.5 rounded-xl border border-border text-sm text-navy focus:border-primary focus:outline-none"
                  />
                  <div className="flex items-center">
                    <button
                      type="submit"
                      className="h-11 px-5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold cursor-pointer transition-colors"
                    >
                      Save Address
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-navy">Saved Wishlist</h2>
              {wishlistProducts.length === 0 ? (
                <div className="bg-white rounded-2xl border border-border p-10 text-center space-y-3">
                  <p className="text-sm text-muted">Your wishlist is empty.</p>
                  <Link
                    to="/shop"
                    className="inline-flex h-10 px-5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold items-center transition-colors"
                  >
                    Browse Products
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                  {wishlistProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'prescriptions' && (
            <div className="bg-white rounded-2xl border border-border p-4 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-navy">My Prescriptions</h2>
                  <p className="text-xs text-muted mt-0.5">
                    Uploaded files in this session can be attached to a prescription order.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPrescriptionModalOpen(true)}
                  className="h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <FileUp className="w-4 h-4" />
                  <span>Upload Prescription</span>
                </button>
              </div>

              <div className="space-y-3">
                {prescriptions.map((rx) => (
                  <div
                    key={rx.id}
                    className="p-4 rounded-xl bg-canvas border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-navy">{rx.fileName}</p>
                      <p className="text-xs text-muted mt-0.5">
                        {rx.doctorName} · Uploaded {rx.uploadedAt} · {rx.fileSize}
                      </p>
                      <p className="text-xs text-muted mt-1">{rx.notes}</p>
                    </div>
                    <span
                      className={`text-xs font-semibold px-3 py-1.5 rounded-lg shrink-0 ${
                        rx.status === 'Verified by Pharmacist'
                          ? 'bg-green-100 text-success'
                          : 'bg-amber-50 text-amber-700 border border-warning/30'
                      }`}
                    >
                      {rx.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="bg-white rounded-2xl border border-border p-4 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-navy">Customer Notifications</h2>
                {unreadNotificationsCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                  >
                    Mark all as read
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      n.read ? 'border-border bg-white' : 'border-primary/30 bg-tint/60'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-navy">{n.title}</p>
                      <p className="text-xs text-muted mt-0.5">{n.message}</p>
                      <p className="text-[11px] text-muted mt-1">{n.createdAt}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {!n.read && (
                        <button
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                        >
                          Mark Read
                        </button>
                      )}
                      {n.link && (
                        <Link
                          to={n.link}
                          className="text-xs font-semibold text-navy hover:text-primary underline"
                        >
                          View
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
