import { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FileCheck2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useStore } from '../controllers/StoreController';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { formatRupees } from '../utils/currency';
import { useGsapPageAnimations } from '../utils/gsapMotion';

export const CartPage = () => {
  const {
    products,
    cart,
    cartSubtotal,
    cartHasRx,
    updateCartQuantity,
    removeFromCart,
    setIsPrescriptionModalOpen,
    prescriptions,
    deliveryOptions,
  } = useStore();
  const pageRef = useRef(null);

  useGsapPageAnimations(pageRef, [cart.length === 0]);

  const shippingFee =
    cartSubtotal === 0
      ? 0
      : cartSubtotal >= deliveryOptions.freeDeliveryThreshold
      ? 0
      : deliveryOptions.deliveryCharge;
  const total = cartSubtotal + shippingFee;

  return (
    <div ref={pageRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 data-gsap="reveal" className="text-2xl sm:text-3xl font-bold text-navy mb-6">
        Shopping Cart
      </h1>

      {cart.length === 0 ? (
        <div className="bg-white rounded-2xl border border-border p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-tint text-primary flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-navy">Your pharmacy cart is empty</h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            Add medicines, daily vitamins, or healthcare devices from our catalog to begin checkout.
          </p>
          <Link
            to="/shop"
            className="inline-flex h-11 px-6 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold items-center transition-colors"
          >
            Browse Pharmacy Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items Column */}
          <div data-gsap="reveal" className="lg:col-span-8 space-y-4">
            {cartHasRx && (
              <div className="bg-tint border border-primary/25 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <FileCheck2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-bold text-navy">
                      Prescription Verification Included
                    </p>
                    <p className="text-xs text-muted mt-0.5">
                      {prescriptions.length > 0
                        ? `You have ${prescriptions.length} prescription(s) ready to attach at checkout.`
                        : 'Upload a clear photo or PDF of your doctor prescription before completing checkout.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPrescriptionModalOpen(true)}
                  className="h-9 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold shrink-0 cursor-pointer transition-colors"
                >
                  Upload Rx
                </button>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-border divide-y divide-border">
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
                      className="w-20 h-20 sm:w-24 sm:h-20 rounded-xl overflow-hidden bg-canvas border border-border shrink-0"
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
                        className="text-base font-bold text-navy hover:text-primary"
                      >
                        {product.name}
                      </Link>
                      <p className="text-xs text-muted mt-0.5">
                        {product.brand} · {product.genericName} · {product.packSize}
                      </p>
                      {product.requiresPrescription && (
                        <p className="text-xs font-semibold text-primary mt-1">
                          Rx Required — Pharmacist verification applies
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 sm:gap-5">
                      <div className="flex items-center border border-border rounded-xl h-10">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-9 h-full flex items-center justify-center text-navy hover:bg-canvas cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold text-navy tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-9 h-full flex items-center justify-center text-navy hover:bg-canvas cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right min-w-21 tabular-nums">
                        <p className="text-base font-bold text-navy">
                          {formatRupees(product.price * item.quantity)}
                        </p>
                        <p className="text-xs text-muted">
                          {formatRupees(product.price)} each
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="p-2 text-muted hover:text-danger cursor-pointer"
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
            className="lg:col-span-4 bg-white rounded-2xl border border-border p-5 sm:p-6 space-y-5 lg:sticky lg:top-24"
          >
            <h2 className="text-lg font-bold text-navy">Order Summary</h2>

            <div className="space-y-2.5 text-sm border-t border-border pt-4 tabular-nums">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="text-navy font-medium">{formatRupees(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Standard Delivery</span>
                <span className="text-navy font-medium">
                  {shippingFee === 0 ? 'Free' : formatRupees(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-navy border-t border-border pt-3">
                <span>Estimated Total</span>
                <span>{formatRupees(total)}</span>
              </div>
            </div>

            <Link
              to="/checkout"
              className="w-full h-12 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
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
