import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bell,
  Clock,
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
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { gsap, prefersReducedMotion, useGsapPageAnimations } from '../utils/gsapMotion';

export const AccountPage = () => {
  const {
    user,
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
    reminders,
    addReminder,
    toggleReminder,
    deleteReminder,
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useStore();

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialTab = searchParams.get('tab') || 'profile';
  const [activeTab, setActiveTab] = useState(initialTab);

  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');

  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrName, setAddrName] = useState(user?.name || '');
  const [addrPhone, setAddrPhone] = useState(user?.phone || '');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrPostal, setAddrPostal] = useState('');

  const [remMed, setRemMed] = useState('');
  const [remDose, setRemDose] = useState('');
  const [remTime, setRemTime] = useState('09:00');
  const [remFreq, setRemFreq] = useState('Daily');

  const pageRef = useRef(null);
  const panelRef = useRef(null);

  useGsapPageAnimations(pageRef, [Boolean(user)]);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t) setActiveTab(t);
  }, [searchParams]);

  useEffect(() => {
    if (!panelRef.current || prefersReducedMotion()) return;
    gsap.fromTo(
      panelRef.current,
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.28, ease: 'power2.out', clearProps: 'transform,opacity' }
    );
  }, [activeTab]);

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#0F172A]">Sign In Required</h1>
        <p className="text-sm text-[#64748B]">
          Please sign in to view your saved addresses, prescriptions, medicine reminders, and notifications.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            to="/login"
            className="h-11 px-6 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center transition-colors"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="h-11 px-6 rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC] text-sm font-semibold inline-flex items-center"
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
    if (!addrStreet.trim() || !addrCity.trim()) return;
    addAddress({
      label: addrLabel || 'Address',
      fullName: addrName || user.name,
      phone: addrPhone || user.phone,
      street: addrStreet.trim(),
      city: addrCity.trim(),
      postalCode: addrPostal.trim() || '98101',
      isDefault: addresses.length === 0,
    });
    setAddrStreet('');
    setAddrCity('');
    setAddrPostal('');
  };

  const handleAddReminder = (e) => {
    e.preventDefault();
    if (!remMed.trim() || !remDose.trim()) return;
    addReminder({
      medicineName: remMed.trim(),
      dosage: remDose.trim(),
      time: remTime,
      frequency: remFreq,
    });
    setRemMed('');
    setRemDose('');
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
    { id: 'addresses', label: 'Addresses', icon: <MapPin className="w-4 h-4" />, count: addresses.length },
    { id: 'wishlist', label: 'Wishlist', icon: <Heart className="w-4 h-4" />, count: wishlistProducts.length },
    { id: 'prescriptions', label: 'Prescriptions', icon: <FileCheck2 className="w-4 h-4" />, count: prescriptions.length },
    { id: 'reminders', label: 'Medicine Reminders', icon: <Clock className="w-4 h-4" />, count: reminders.length },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" />, count: unreadNotificationsCount },
  ];

  return (
    <div ref={pageRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div
        data-gsap="reveal"
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0] mb-8"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            My MediFlow Account
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            {user.name} · {user.email} · Member since {user.memberSince}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/track-order"
            className="h-10 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <Truck className="w-4 h-4" />
            <span>Track Order</span>
          </Link>
          <Link
            to="/orders"
            className="h-10 px-4 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#2563EB] text-sm font-semibold inline-flex items-center gap-2 transition-colors"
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
            className="h-10 px-4 rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Tabs */}
        <aside className="lg:col-span-3 bg-white rounded-2xl border border-[#E2E8F0] p-2 flex lg:flex-col overflow-x-auto gap-1.5 lg:gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTab(tab.id)}
              className={`shrink-0 lg:w-full whitespace-nowrap flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#2563EB] text-white font-semibold'
                  : 'text-[#0F172A] hover:bg-[#F8FAFC]'
              }`}
            >
              <span className="flex items-center gap-2">
                {tab.icon}
                <span>{tab.label}</span>
              </span>
              {typeof tab.count === 'number' && tab.count > 0 && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full tabular-nums ${
                    activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-[#EFF6FF] text-[#2563EB]'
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
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-8 space-y-6">
              <h2 className="text-xl font-bold text-[#0F172A]">Account Profile</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateProfile({ name: profileName, phone: profilePhone });
                }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl"
              >
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user.email}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#64748B]"
                  />
                </div>
                <div className="sm:col-span-2 pt-2">
                  <button
                    type="submit"
                    className="h-11 px-6 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer transition-colors"
                  >
                    Save Profile Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-6">
                <h2 className="text-xl font-bold text-[#0F172A] mb-4">Saved Delivery Addresses</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={`p-4 rounded-xl border space-y-2 ${
                        addr.isDefault ? 'border-[#2563EB] bg-[#EFF6FF]/40' : 'border-[#E2E8F0]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-[#0F172A]">
                          {addr.label}
                          {addr.isDefault && (
                            <span className="ml-2 text-xs font-semibold text-[#2563EB]">
                              (Default)
                            </span>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteAddress(addr.id)}
                          aria-label="Delete address"
                          className="text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-sm text-[#0F172A]">{addr.fullName}</p>
                      <p className="text-xs text-[#64748B]">
                        {addr.street}, {addr.city} {addr.postalCode}
                      </p>
                      <p className="text-xs text-[#64748B]">{addr.phone}</p>
                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() => setDefaultAddress(addr.id)}
                          className="text-xs font-semibold text-[#2563EB] hover:underline pt-1 cursor-pointer"
                        >
                          Set as Default
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-6">
                <h3 className="text-base font-bold text-[#0F172A] mb-4 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#2563EB]" />
                  <span>Add New Delivery Address</span>
                </h3>
                <form onSubmit={handleAddAddress} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={addrLabel}
                    onChange={(e) => setAddrLabel(e.target.value)}
                    placeholder="Label (e.g., Home, Parents)"
                    className="h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={addrName}
                    onChange={(e) => setAddrName(e.target.value)}
                    placeholder="Recipient Full Name"
                    className="h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={addrStreet}
                    onChange={(e) => setAddrStreet(e.target.value)}
                    placeholder="Street Address & Apartment *"
                    className="sm:col-span-2 h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    placeholder="City, State *"
                    className="h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={addrPostal}
                    onChange={(e) => setAddrPostal(e.target.value)}
                    placeholder="Postal Code"
                    className="h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                  <input
                    type="tel"
                    value={addrPhone}
                    onChange={(e) => setAddrPhone(e.target.value)}
                    placeholder="Phone Number"
                    className="h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                  <div className="flex items-center">
                    <button
                      type="submit"
                      className="h-11 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer transition-colors"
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
              <h2 className="text-xl font-bold text-[#0F172A]">Saved Wishlist</h2>
              {wishlistProducts.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center space-y-3">
                  <p className="text-sm text-[#64748B]">Your wishlist is empty.</p>
                  <Link
                    to="/shop"
                    className="inline-flex h-10 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold items-center transition-colors"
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
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-[#0F172A]">My Prescriptions</h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Securely stored for faster pharmacist review on future Rx refills.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPrescriptionModalOpen(true)}
                  className="h-10 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <FileUp className="w-4 h-4" />
                  <span>Upload Prescription</span>
                </button>
              </div>

              <div className="space-y-3">
                {prescriptions.map((rx) => (
                  <div
                    key={rx.id}
                    className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#0F172A]">{rx.fileName}</p>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {rx.doctorName} · Uploaded {rx.uploadedAt} · {rx.fileSize}
                      </p>
                      <p className="text-xs text-[#64748B] mt-1">{rx.notes}</p>
                    </div>
                    <span
                      className={`text-xs font-semibold px-3 py-1.5 rounded-lg shrink-0 ${
                        rx.status === 'Verified by Pharmacist'
                          ? 'bg-[#DCFCE7] text-[#16A34A]'
                          : 'bg-[#FFFBEB] text-[#B45309] border border-[#F59E0B]/30'
                      }`}
                    >
                      {rx.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'reminders' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-6 space-y-4">
                <h2 className="text-xl font-bold text-[#0F172A]">Medicine Reminders</h2>
                <p className="text-sm text-[#64748B]">
                  Track your daily medication schedule and dosage timings.
                </p>

                <div className="space-y-3">
                  {reminders.map((rem) => (
                    <div
                      key={rem.id}
                      className="p-4 rounded-xl border border-[#E2E8F0] flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 sm:gap-4"
                    >
                      <div>
                        <p className={`font-bold text-sm ${rem.active ? 'text-[#0F172A]' : 'text-[#64748B] line-through'}`}>
                          {rem.medicineName}
                        </p>
                        <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
                          {rem.dosage} · {rem.frequency} at {rem.time}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleReminder(rem.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            rem.active
                              ? 'bg-[#DCFCE7] text-[#16A34A]'
                              : 'bg-[#F8FAFC] border border-[#E2E8F0] text-[#64748B]'
                          }`}
                        >
                          {rem.active ? 'Active' : 'Paused'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteReminder(rem.id)}
                          aria-label="Delete reminder"
                          className="p-1.5 text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-6">
                <h3 className="text-base font-bold text-[#0F172A] mb-4">Add New Medicine Reminder</h3>
                <form onSubmit={handleAddReminder} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={remMed}
                    onChange={(e) => setRemMed(e.target.value)}
                    placeholder="Medicine or Supplement Name *"
                    className="h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={remDose}
                    onChange={(e) => setRemDose(e.target.value)}
                    placeholder="Dosage (e.g., 1 tablet after lunch) *"
                    className="h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                  <input
                    type="time"
                    value={remTime}
                    onChange={(e) => setRemTime(e.target.value)}
                    className="h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                  <select
                    value={remFreq}
                    onChange={(e) => setRemFreq(e.target.value)}
                    className="h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="Daily">Daily</option>
                    <option value="Twice Daily">Twice Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="As Directed">As Directed</option>
                  </select>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="h-11 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer transition-colors"
                    >
                      Save Reminder
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#0F172A]">Customer Notifications</h2>
                {unreadNotificationsCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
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
                      n.read ? 'border-[#E2E8F0] bg-white' : 'border-[#2563EB]/30 bg-[#EFF6FF]/60'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-[#0F172A]">{n.title}</p>
                      <p className="text-xs text-[#64748B] mt-0.5">{n.message}</p>
                      <p className="text-[11px] text-[#64748B] mt-1">{n.createdAt}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {!n.read && (
                        <button
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                        >
                          Mark Read
                        </button>
                      )}
                      {n.link && (
                        <Link
                          to={n.link}
                          className="text-xs font-semibold text-[#0F172A] hover:text-[#2563EB] underline"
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
