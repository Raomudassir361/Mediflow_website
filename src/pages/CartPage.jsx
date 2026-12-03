import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FileCheck2,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ImageWithFallback } from '../components/ImageWithFallback';
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  formatRupees,
} from '../utils/currency';
import { useGsapPageAnimations } from '../utils/gsapMotion';

export const CartPage = () => {
  const {
    products,
    cart,
    cartSubtotal,
    cartHasRx,
    updateCartQuantity,
    removeFromCart,
    calculateDiscount,
    setIsPrescriptionModalOpen,
    prescriptions,
  } = useStore();
  const pageRef = useRef(null);
  const [promoInput, setPromoInput] = useState('');
  const [appliedCode, setAppliedCode] = useState('');
  const [promoMessage, setPromoMessage] = useState('');

  useGsapPageAnimations(pageRef, [cart.length === 0]);

  const discountResult = calculateDiscount(cartSubtotal, appliedCode);
  const afterDiscount = Math.max(0, cartSubtotal - discountResult.amount);
  const shippingFee =
    cartSubtotal === 0
      ? 0
      : afterDiscount >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const total = afterDiscount + shippingFee;

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const res = calculateDiscount(cartSubtotal, promoInput);
    if (res.valid) {
      setAppliedCode(promoInput.trim().toUpperCase());
      setPromoMessage(`Applied: ${res.label}`);
    } else {
      setAppliedCode('');
      setPromoMessage(res.label || 'Invalid promo code. Try HEALTH10 or FIRSTORDER.');
    }
  };

  return (
    <div ref={pageRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 data-gsap="reveal" className="text-2xl sm:text-3xl font-bold text-[#0F172A] mb-6">
        Shopping Cart
      </h1>

      {cart.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-[#0F172A]">Your pharmacy cart is empty</h2>
          <p className="text-sm text-[#64748B] max-w-md mx-auto">
            Add medicines, daily vitamins, or healthcare devices from our catalog to begin checkout.
          </p>
          <Link
            to="/shop"
            className="inline-flex h-11 px-6 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold items-center transition-colors"
          >
            Browse Pharmacy Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items Column */}
          <div data-gsap="reveal" className="lg:col-span-8 space-y-4">
            {cartHasRx && (
              <div className="bg-[#EFF6FF] border border-[#2563EB]/25 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <FileCheck2 className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-bold text-[#0F172A]">
                      Prescription Verification Included
                    </p>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      {prescriptions.length > 0
                        ? `You have ${prescriptions.length} prescription(s) ready to attach at checkout.`
                        : 'Upload a clear photo or PDF of your doctor prescription before completing checkout.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPrescriptionModalOpen(true)}
                  className="h-9 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold shrink-0 cursor-pointer transition-colors"
                >
                  Upload Rx
                </button>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-[#E2E8F0] divide-y divide-[#E2E8F0]">
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                return (
                  <div
                    key={item.productId}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4"
                  >
                    <Link
                      to={`/product/${product.id}`}
                      className="w-20 h-20 sm:w-24 sm:h-20 rounded-xl overflow-hidden bg-[#F8FAFC] border border-[#E2E8F0] shrink-0"
                    >
                      <ImageWithFallback
                        src={product.image}
                        alt={product.name}
                        fallbackTitle={product.name}
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/product/${product.id}`}
                        className="text-base font-bold text-[#0F172A] hover:text-[#2563EB]"
                      >
                        {product.name}
                      </Link>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {product.brand} · {product.genericName} · {product.packSize}
                      </p>
                      {product.requiresPrescription && (
                        <p className="text-xs font-semibold text-[#2563EB] mt-1">
                          Rx Required — Pharmacist verification applies
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 sm:gap-5">
                      <div className="flex items-center border border-[#E2E8F0] rounded-xl h-10">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-9 h-full flex items-center justify-center text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold text-[#0F172A] tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-9 h-full flex items-center justify-center text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right min-w-[84px] tabular-nums">
                        <p className="text-base font-bold text-[#0F172A]">
                          {formatRupees(product.price * item.quantity)}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {formatRupees(product.price)} each
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="p-2 text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Summary Column */}
          <div
            data-gsap="reveal"
            className="lg:col-span-4 bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 space-y-5 lg:sticky lg:top-24"
          >
            <h2 className="text-lg font-bold text-[#0F172A]">Order Summary</h2>

            <form onSubmit={handleApplyPromo} className="space-y-2">
              <label htmlFor="cart-promo" className="text-xs font-semibold text-[#64748B] flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Promo Code (Try HEALTH10)</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="cart-promo"
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Enter code"
                  className="flex-1 min-w-0 h-10 px-3 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] uppercase focus:border-[#2563EB] focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-10 px-4 rounded-xl bg-[#0F172A] text-white text-xs font-semibold hover:bg-[#1E293B] shrink-0 cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {promoMessage && (
                <p className={`text-xs font-medium ${discountResult.valid ? 'text-[#16A34A]' : 'text-[#F59E0B]'}`}>
                  {promoMessage}
                </p>
              )}
            </form>

            <div className="space-y-2.5 text-sm border-t border-[#E2E8F0] pt-4 tabular-nums">
              <div className="flex justify-between text-[#64748B]">
                <span>Subtotal</span>
                <span className="text-[#0F172A] font-medium">{formatRupees(cartSubtotal)}</span>
              </div>
              {discountResult.valid && (
                <div className="flex justify-between text-[#16A34A] font-medium">
                  <span>Discount ({appliedCode})</span>
                  <span>-{formatRupees(discountResult.amount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#64748B]">
                <span>Standard Delivery</span>
                <span className="text-[#0F172A] font-medium">
                  {shippingFee === 0 ? 'Free' : formatRupees(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#0F172A] border-t border-[#E2E8F0] pt-3">
                <span>Estimated Total</span>
                <span>{formatRupees(total)}</span>
              </div>
            </div>

            <Link
              to={appliedCode ? `/checkout?promo=${encodeURIComponent(appliedCode)}` : '/checkout'}
              className="w-full h-12 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
