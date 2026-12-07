import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Banknote,
  CheckCircle2,
  FileCheck2,
  MapPin,
  PackageCheck,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../controllers/StoreController';
import {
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
    placeOrder,
    user,
    authLoading,
    deliveryOptions,
    paymentOptions,
  } = useStore();
  const navigate = useNavigate();

  const [selectedAddressId, setSelectedAddressId] = useState(
    addresses.find((a) => a.isDefault)?.id || addresses[0]?.id || 'new'
  );
  const [showNewAddress, setShowNewAddress] = useState(addresses.length === 0);
  const [newLabel, setNewLabel] = useState('Home');
  const [newFullName, setNewFullName] = useState(user?.name || '');
  const [newPhone, setNewPhone] = useState(user?.phone || '');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newArea, setNewArea] = useState('');

  const [paymentMethod, setPaymentMethod] = useState('cod');

  const pageRef = useRef(null);
  const [selectedRxId, setSelectedRxId] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useGsapPageAnimations(pageRef, [Boolean(confirmedOrder)]);

  useEffect(() => {
    if (addresses.length) {
      const defaultAddress = addresses.find((address) => address.isDefault) || addresses[0];
      setSelectedAddressId(defaultAddress.id);
      setShowNewAddress(false);
    }
  }, [addresses]);

  useEffect(() => {
    setNewFullName(user?.name || '');
    setNewPhone(user?.phone || '');
  }, [user?.name, user?.phone]);

  useEffect(() => {
    if (paymentOptions.cod) setPaymentMethod('cod');
    else if (!paymentOptions.cod && !paymentOptions.online) setPaymentMethod('');
  }, [paymentOptions]);

  const shippingFee =
    cartSubtotal >= deliveryOptions.freeDeliveryThreshold
      ? 0
      : deliveryOptions.deliveryCharge;
  const total = cartSubtotal + shippingFee;

  if (confirmedOrder) {
    return (
      <div ref={pageRef} className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div
          data-gsap="reveal"
          className="bg-white rounded-3xl border border-border p-5 sm:p-10 space-y-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-green-100 text-success flex items-center justify-center shrink-0">
              <PackageCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-success">
                Order #{confirmedOrder.id} Confirmed
              </p>
              <h1 className="text-2xl font-bold text-navy">
                {confirmedOrder.status === 'Under Review'
                  ? 'Order Received — Pending Pharmacist Review'
                  : confirmedOrder.status === 'New'
                    ? 'Order Received — Awaiting Confirmation'
                    : `Order Received — ${confirmedOrder.status}`}
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-canvas border border-border text-sm">
            <div>
              <p className="text-xs text-muted">Order Number</p>
              <p className="font-mono font-semibold text-navy mt-0.5">
                {confirmedOrder.id}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Payment Terms</p>
              <p className="font-semibold text-navy mt-0.5">
                {confirmedOrder.paymentMethod}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Total Amount</p>
              <p className="font-bold text-primary tabular-nums mt-0.5">
                {formatRupees(confirmedOrder.total)}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-bold text-navy">Delivering To</h2>
            <p className="text-sm text-muted">
              {confirmedOrder.shippingAddress.fullName} · {confirmedOrder.shippingAddress.phone}
              <br />
              {[
                confirmedOrder.shippingAddress.street,
                confirmedOrder.shippingAddress.city,
                confirmedOrder.shippingAddress.postalCode,
              ].filter(Boolean).join(', ')}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to={`/track-order?id=${confirmedOrder.id}`}
              className="h-11 px-6 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold inline-flex items-center transition-colors"
            >
              Track Live Order Status
            </Link>
            <Link
              to="/orders"
              className="h-11 px-5 rounded-xl border border-border text-navy hover:bg-canvas text-sm font-semibold inline-flex items-center"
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
        <h1 className="text-2xl font-bold text-navy">Your Cart Is Empty</h1>
        <p className="text-sm text-muted">
          Add items from the pharmacy catalog before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="inline-flex h-11 px-6 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold items-center transition-colors"
        >
          Shop Medicines & Healthcare
        </Link>
      </div>
    );
  }

  if (authLoading) {
    return <div className="min-h-[40vh] grid place-items-center text-sm text-muted" role="status">Checking your customer session…</div>;
  }

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-navy">Sign In to Continue</h1>
        <p className="text-sm text-muted">Checkout requires your verified MediFlow customer account.</p>
        <Link
          to="/login"
          state={{ from: '/checkout' }}
          className="inline-flex h-11 px-6 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold items-center"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!user) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }

    let chosenAddress = addresses.find((a) => a.id === selectedAddressId);

    if (showNewAddress || !chosenAddress) {
      if (!newFullName.trim() || !newPhone.trim() || !newStreet.trim() || !newCity.trim() || !newArea.trim()) {
        setFormError('Please complete all required shipping address fields.');
        return;
      }
      const created = {
        label: newLabel || 'Home',
        fullName: newFullName.trim(),
        phone: newPhone.trim(),
        street: newStreet.trim(),
        city: newCity.trim(),
        area: newArea.trim(),
        isDefault: addresses.length === 0,
      };
      chosenAddress = await addAddress(created);
      if (!chosenAddress) {
        setFormError('The address could not be saved. Check the address fields and try again.');
        return;
      }
    }

    if (cartHasRx && !selectedRxId && prescriptions.length === 0) {
      setFormError('Please upload a valid doctor prescription for the Rx medicine in your cart.');
      return;
    }

    if (!paymentMethod) {
      setFormError('No payment method is currently available. Please contact the pharmacy.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeOrder({
        addressId: chosenAddress.id,
        paymentMethod,
        prescriptionId: cartHasRx ? selectedRxId || prescriptions[0]?.id : undefined,
      });
      setConfirmedOrder(order);
    } catch (requestError) {
      setFormError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div ref={pageRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 data-gsap="reveal" className="text-2xl sm:text-3xl font-bold text-navy mb-6">
        Pharmacy Checkout
      </h1>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Delivery Address */}
          <section data-gsap="reveal" className="bg-white rounded-2xl border border-border p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-navy flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                <span>1. Delivery Address</span>
              </h2>
              {addresses.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowNewAddress((s) => !s)}
                  className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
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
                        ? 'border-primary bg-tint/60'
                        : 'border-border hover:border-primary/40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-bold text-navy">{addr.label}</span>
                      <input
                        type="radio"
                        name="address"
                        checked={selectedAddressId === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="accent-primary"
                      />
                    </div>
                    <p className="text-xs font-medium text-navy">{addr.fullName}</p>
                    <p className="text-xs text-muted mt-0.5">{addr.street}</p>
                    <p className="text-xs text-muted">
                        {addr.area}, {addr.city} · {addr.phone}
                    </p>
                  </label>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newFullName}
                    onChange={(e) => setNewFullName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-border text-sm text-navy focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    Phone Number (For Delivery Verification) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+92 300 0000000"
                    className="w-full h-11 px-3.5 rounded-xl border border-border text-sm text-navy focus:border-primary focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-navy mb-1">
                    Street Address & Apartment *
                  </label>
                  <input
                    type="text"
                    required
                    value={newStreet}
                    onChange={(e) => setNewStreet(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-border text-sm text-navy focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    City / State *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-border text-sm text-navy focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    Area / Neighborhood *
                  </label>
                  <input
                    type="text"
                    required
                    value={newArea}
                    onChange={(e) => setNewArea(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-border text-sm text-navy focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">
                    Address Label
                  </label>
                  <input
                    type="text"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder="Home / Office"
                    className="w-full h-11 px-3.5 rounded-xl border border-border text-sm text-navy focus:border-primary focus:outline-none"
                  />
                </div>
              </div>
            )}
          </section>

          {/* 2. Prescription Verification */}
          {cartHasRx && (
            <section className="bg-white rounded-2xl border border-primary/30 p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-navy flex items-center gap-2">
                  <FileCheck2 className="w-5 h-5 text-primary" />
                  <span>2. Prescription Verification (Required)</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setIsPrescriptionModalOpen(true)}
                  className="h-9 px-3.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold cursor-pointer transition-colors"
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
                          ? 'border-primary bg-tint/60'
                          : 'border-border'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="radio"
                          name="prescription"
                          checked={(selectedRxId || prescriptions[0].id) === rx.id}
                          onChange={() => setSelectedRxId(rx.id)}
                          className="accent-primary"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-navy truncate">
                            {rx.fileName}
                          </p>
                          <p className="text-xs text-muted">
                            {rx.doctorName} · {rx.status}
                          </p>
                        </div>
                      </div>
                      <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-amber-800 bg-amber-50 border border-warning/30 p-3.5 rounded-xl">
                  No prescription uploaded yet. Click “Upload New Rx” above to attach your physician prescription before placing this order.
                </p>
              )}
            </section>
          )}

          {/* 3. Payment Method */}
          <section className="bg-white rounded-2xl border border-border p-4 sm:p-6 space-y-4">
            <h2 className="text-lg font-bold text-navy flex items-center gap-2">
              <Banknote className="w-5 h-5 text-primary" />
              <span>{cartHasRx ? '3.' : '2.'} Payment Method</span>
            </h2>
            {paymentOptions.cod ? (
              <label
                className={`p-4 rounded-xl border cursor-pointer flex items-start gap-3 ${
                  paymentMethod === 'cod'
                    ? 'border-primary bg-tint/60'
                    : 'border-border'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="mt-1 accent-primary"
                />
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-sm text-navy">
                    <span>Cash on Delivery (COD)</span>
                  </div>
                  <p className="text-xs text-muted mt-1">
                    Pay {formatRupees(total)} in cash when your order arrives.
                  </p>
                </div>
              </label>
            ) : (
              <p className="rounded-xl bg-amber-50 p-3.5 text-sm text-amber-800">
                Cash on delivery is currently unavailable. Online checkout is not active on this website yet.
              </p>
            )}
          </section>
        </div>

        {/* Order Summary Sidebar */}
        <aside
          data-gsap="reveal"
          className="lg:col-span-4 bg-white rounded-2xl border border-border p-5 sm:p-6 space-y-5 lg:sticky lg:top-24"
        >
          <h2 className="text-lg font-bold text-navy">Order Review</h2>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {cart.map((item) => {
              const p = products.find((prod) => prod.id === item.productId);
              if (!p) return null;
              return (
                <div key={item.productId} className="flex justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-navy truncate">{p.name}</p>
                    <p className="text-xs text-muted">
                      Qty {item.quantity} · {p.packSize}
                    </p>
                  </div>
                  <span className="font-semibold text-navy tabular-nums shrink-0">
                    {formatRupees(p.price * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="space-y-2 text-sm border-t border-border pt-4 tabular-nums">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span className="text-navy">{formatRupees(cartSubtotal)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Delivery Fee</span>
              <span className="text-navy">
                {shippingFee === 0 ? 'Free' : formatRupees(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between text-lg font-bold text-navy border-t border-border pt-3">
              <span>Total Payable</span>
              <span>{formatRupees(total)}</span>
            </div>
          </div>

          {formError && (
            <p className="text-xs font-medium text-danger bg-red-50 border border-danger/20 p-3 rounded-xl">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !paymentMethod}
            className="w-full h-12 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-wait"
          >
            {submitting ? 'Placing Order…' : 'Place Pharmacy Order'}
          </button>

          <div className="flex items-center gap-2 text-xs text-muted">
            <ShieldCheck className="w-4 h-4 text-success shrink-0" />
            <span>Dispatched directly from MediFlow Licensed Dispensary.</span>
          </div>
        </aside>
      </form>
    </div>
  );
};
