import React, { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  MapPin,
  PackageCheck,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  formatRupees,
} from '../utils/currency';
import { useGsapPageAnimations } from '../utils/gsapMotion';

export const CheckoutPage = () => {
  const {
    products,
    cart,
    cartSubtotal,
    cartHasRx,
    addresses,
    addAddress,
    prescriptions,
    setIsPrescriptionModalOpen,
    calculateDiscount,
    placeOrder,
    user,
  } = useStore();
  const [searchParams] = useSearchParams();

  const [selectedAddressId, setSelectedAddressId] = useState(
    addresses.find((a) => a.isDefault)?.id || addresses[0]?.id || 'new'
  );
  const [showNewAddress, setShowNewAddress] = useState(addresses.length === 0);
  const [newLabel, setNewLabel] = useState('Home');
  const [newFullName, setNewFullName] = useState(user?.name || '');
  const [newPhone, setNewPhone] = useState(user?.phone || '');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newPostal, setNewPostal] = useState('');

  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  const pageRef = useRef(null);
  const [selectedRxId, setSelectedRxId] = useState(prescriptions[0]?.id || '');
  const [promoCode, setPromoCode] = useState(searchParams.get('promo') || '');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [formError, setFormError] = useState('');

  useGsapPageAnimations(pageRef, [Boolean(confirmedOrder)]);

  const discountResult = calculateDiscount(cartSubtotal, promoCode);
  const afterDiscount = Math.max(0, cartSubtotal - discountResult.amount);
  const shippingFee = afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const total = afterDiscount + shippingFee;

  if (confirmedOrder) {
    return (
      <div ref={pageRef} className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div
          data-gsap="reveal"
          className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-10 space-y-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center shrink-0">
              <PackageCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#16A34A]">
                Order #{confirmedOrder.id} Confirmed
              </p>
              <h1 className="text-2xl font-bold text-[#0F172A]">
                {confirmedOrder.status === 'Order Placed'
                  ? 'Order Received — Pending Pharmacist Review'
                  : 'Order Verified — Preparing Shipment'}
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm">
            <div>
              <p className="text-xs text-[#64748B]">Tracking Number</p>
              <p className="font-mono font-semibold text-[#0F172A] mt-0.5">
                {confirmedOrder.trackingNumber}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Payment Terms</p>
              <p className="font-semibold text-[#0F172A] mt-0.5">
                {confirmedOrder.paymentMethod}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Total Amount</p>
              <p className="font-bold text-[#2563EB] tabular-nums mt-0.5">
                {formatRupees(confirmedOrder.total)}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-bold text-[#0F172A]">Delivering To</h2>
            <p className="text-sm text-[#64748B]">
              {confirmedOrder.shippingAddress.fullName} · {confirmedOrder.shippingAddress.phone}
              <br />
              {confirmedOrder.shippingAddress.street}, {confirmedOrder.shippingAddress.city}{' '}
              {confirmedOrder.shippingAddress.postalCode}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to={`/track-order?id=${confirmedOrder.id}`}
              className="h-11 px-6 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center transition-colors"
            >
              Track Live Order Status
            </Link>
            <Link
              to="/orders"
              className="h-11 px-5 rounded-xl border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F8FAFC] text-sm font-semibold inline-flex items-center"
            >
              View My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#0F172A]">Your Cart Is Empty</h1>
        <p className="text-sm text-[#64748B]">
          Add items from the pharmacy catalog before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="inline-flex h-11 px-6 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold items-center transition-colors"
        >
          Shop Medicines & Healthcare
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    setFormError('');

    let chosenAddress = addresses.find((a) => a.id === selectedAddressId);

    if (showNewAddress || !chosenAddress) {
      if (!newFullName.trim() || !newPhone.trim() || !newStreet.trim() || !newCity.trim() || !newPostal.trim()) {
        setFormError('Please complete all required shipping address fields.');
        return;
      }
      const created = {
        label: newLabel || 'Home',
        fullName: newFullName.trim(),
        phone: newPhone.trim(),
        street: newStreet.trim(),
        city: newCity.trim(),
        postalCode: newPostal.trim(),
        isDefault: addresses.length === 0,
      };
      addAddress(created);
      chosenAddress = { ...created, id: `addr-temp-${Date.now()}` };
    }

    if (cartHasRx && !selectedRxId && prescriptions.length === 0) {
      setFormError('Please upload a valid doctor prescription for the Rx medicine in your cart.');
      return;
    }

    if (paymentMethod === 'Online Card / Bank Payment') {
      if (cardNumber.replace(/\s+/g, '').length < 12 || !cardExpiry.trim() || !cardCvc.trim()) {
        setFormError('Please enter valid card details or select Cash on Delivery.');
        return;
      }
    }

    const order = placeOrder({
      shippingAddress: chosenAddress,
      paymentMethod,
      promoCode,
      prescriptionId: cartHasRx ? selectedRxId || prescriptions[0]?.id : undefined,
    });
    setConfirmedOrder(order);
  };

  return (
    <div ref={pageRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 data-gsap="reveal" className="text-2xl sm:text-3xl font-bold text-[#0F172A] mb-6">
        Pharmacy Checkout
      </h1>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Delivery Address */}
          <section data-gsap="reveal" className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#2563EB]" />
                <span>1. Delivery Address</span>
              </h2>
              {addresses.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowNewAddress((s) => !s)}
                  className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{showNewAddress ? 'Use Saved Address' : 'Add New Address'}</span>
                </button>
              )}
            </div>

            {!showNewAddress && addresses.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`p-4 rounded-xl border cursor-pointer transition-colors ${
                      selectedAddressId === addr.id
                        ? 'border-[#2563EB] bg-[#EFF6FF]/60'
                        : 'border-[#E2E8F0] hover:border-[#2563EB]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-bold text-[#0F172A]">{addr.label}</span>
                      <input
                        type="radio"
                        name="address"
                        checked={selectedAddressId === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="accent-[#2563EB]"
                      />
                    </div>
                    <p className="text-xs font-medium text-[#0F172A]">{addr.fullName}</p>
                    <p className="text-xs text-[#64748B] mt-0.5">{addr.street}</p>
                    <p className="text-xs text-[#64748B]">
                      {addr.city} {addr.postalCode} · {addr.phone}
                    </p>
                  </label>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newFullName}
                    onChange={(e) => setNewFullName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Phone Number (For Delivery Verification) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+92 300 0000000"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Street Address & Apartment *
                  </label>
                  <input
                    type="text"
                    required
                    value={newStreet}
                    onChange={(e) => setNewStreet(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    City / State *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Postal Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={newPostal}
                    onChange={(e) => setNewPostal(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Address Label
                  </label>
                  <input
                    type="text"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder="Home / Office"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>
            )}
          </section>

          {/* 2. Prescription Verification */}
          {cartHasRx && (
            <section className="bg-white rounded-2xl border border-[#2563EB]/30 p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
                  <FileCheck2 className="w-5 h-5 text-[#2563EB]" />
                  <span>2. Prescription Verification (Required)</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setIsPrescriptionModalOpen(true)}
                  className="h-9 px-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  Upload New Rx
                </button>
              </div>

              {prescriptions.length > 0 ? (
                <div className="space-y-2">
                  {prescriptions.map((rx) => (
                    <label
                      key={rx.id}
                      className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer ${
                        (selectedRxId || prescriptions[0].id) === rx.id
                          ? 'border-[#2563EB] bg-[#EFF6FF]/60'
                          : 'border-[#E2E8F0]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="radio"
                          name="prescription"
                          checked={(selectedRxId || prescriptions[0].id) === rx.id}
                          onChange={() => setSelectedRxId(rx.id)}
                          className="accent-[#2563EB]"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0F172A] truncate">
                            {rx.fileName}
                          </p>
                          <p className="text-xs text-[#64748B]">
                            {rx.doctorName} · {rx.status}
                          </p>
                        </div>
                      </div>
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#92400E] bg-[#FFFBEB] border border-[#F59E0B]/30 p-3.5 rounded-xl">
                  No prescription uploaded yet. Click “Upload New Rx” above to attach your physician prescription before placing this order.
                </p>
              )}
            </section>
          )}

          {/* 3. Payment Method */}
          <section className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#2563EB]" />
              <span>{cartHasRx ? '3.' : '2.'} Payment Method</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`p-4 rounded-xl border cursor-pointer flex items-start gap-3 ${
                  paymentMethod === 'Cash on Delivery'
                    ? 'border-[#2563EB] bg-[#EFF6FF]/60'
                    : 'border-[#E2E8F0]'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'Cash on Delivery'}
                  onChange={() => setPaymentMethod('Cash on Delivery')}
                  className="mt-1 accent-[#2563EB]"
                />
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-sm text-[#0F172A]">
                    <Banknote className="w-4 h-4 text-[#2563EB]" />
                    <span>Cash on Delivery (COD)</span>
                  </div>
                  <p className="text-xs text-[#64748B] mt-1">
                    Pay total amount ({formatRupees(total)}) in cash upon parcel arrival. Free shipping over {formatRupees(FREE_SHIPPING_THRESHOLD)}.
                  </p>
                </div>
              </label>

              <label
                className={`p-4 rounded-xl border cursor-pointer flex items-start gap-3 ${
                  paymentMethod === 'Online Card / Bank Payment'
                    ? 'border-[#2563EB] bg-[#EFF6FF]/60'
                    : 'border-[#E2E8F0]'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'Online Card / Bank Payment'}
                  onChange={() => setPaymentMethod('Online Card / Bank Payment')}
                  className="mt-1 accent-[#2563EB]"
                />
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-sm text-[#0F172A]">
                    <CreditCard className="w-4 h-4 text-[#2563EB]" />
                    <span>Online Card Payment</span>
                  </div>
                  <p className="text-xs text-[#64748B] mt-1">
                    Instant encrypted settlement via debit or credit card.
                  </p>
                </div>
              </label>
            </div>

            {paymentMethod === 'Online Card / Bank Payment' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Card Number
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4242 4242 4242 4242"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm font-mono text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Expiry (MM/YY)
                  </label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    placeholder="09/29"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm font-mono text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    CVC
                  </label>
                  <input
                    type="text"
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    placeholder="123"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm font-mono text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Order Summary Sidebar */}
        <aside
          data-gsap="reveal"
          className="lg:col-span-4 bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 space-y-5 lg:sticky lg:top-24"
        >
          <h2 className="text-lg font-bold text-[#0F172A]">Order Review</h2>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {cart.map((item) => {
              const p = products.find((prod) => prod.id === item.productId);
              if (!p) return null;
              return (
                <div key={item.productId} className="flex justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0F172A] truncate">{p.name}</p>
                    <p className="text-xs text-[#64748B]">
                      Qty {item.quantity} · {p.packSize}
                    </p>
                  </div>
                  <span className="font-semibold text-[#0F172A] tabular-nums shrink-0">
                    {formatRupees(p.price * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1">
              Promo Code
            </label>
            <input
              type="text"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              placeholder="HEALTH10"
              className="w-full h-10 px-3 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] uppercase focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="space-y-2 text-sm border-t border-[#E2E8F0] pt-4 tabular-nums">
            <div className="flex justify-between text-[#64748B]">
              <span>Subtotal</span>
              <span className="text-[#0F172A]">{formatRupees(cartSubtotal)}</span>
            </div>
            {discountResult.valid && (
              <div className="flex justify-between text-[#16A34A] font-medium">
                <span>Promo Savings</span>
                <span>-{formatRupees(discountResult.amount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#64748B]">
              <span>Delivery Fee</span>
              <span className="text-[#0F172A]">
                {shippingFee === 0 ? 'Free' : formatRupees(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between text-lg font-bold text-[#0F172A] border-t border-[#E2E8F0] pt-3">
              <span>Total Payable</span>
              <span>{formatRupees(total)}</span>
            </div>
          </div>

          {formError && (
            <p className="text-xs font-medium text-[#DC2626] bg-[#FEF2F2] border border-[#DC2626]/20 p-3 rounded-xl">
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Place Pharmacy Order
          </button>

          <div className="flex items-center gap-2 text-xs text-[#64748B]">
            <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" />
            <span>Dispatched directly from MediFlow Licensed Dispensary.</span>
          </div>
        </aside>
      </form>
    </div>
  );
};
