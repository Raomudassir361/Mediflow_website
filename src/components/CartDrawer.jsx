import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FileCheck2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../controllers/StoreController';
import { ImageWithFallback } from './ImageWithFallback';
import { formatRupees } from '../utils/currency';
import { gsap, prefersReducedMotion } from '../utils/gsapMotion';

export const CartDrawer = () => {
  const {
    products,
    cart,
    cartSubtotal,
    cartHasRx,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    prescriptions,
    setIsPrescriptionModalOpen,
    deliveryOptions,
  } = useStore();

  const backdropRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!isCartOpen || prefersReducedMotion()) return;
    if (backdropRef.current) {
      gsap.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power1.out' });
    }
    if (panelRef.current) {
      gsap.fromTo(
        panelRef.current,
        { x: 56, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.28, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    }
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  const freeShippingThreshold = deliveryOptions.freeDeliveryThreshold;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - cartSubtotal);
  const progressPercent = freeShippingThreshold > 0
    ? Math.min(100, (cartSubtotal / freeShippingThreshold) * 100)
    : 0;

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex justify-end bg-navy/45 backdrop-blur-xs"
      onClick={() => setIsCartOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      <aside
        ref={panelRef}
        className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold text-navy">Your Pharmacy Cart</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart drawer"
            className="w-9 h-9 rounded-full hover:bg-canvas flex items-center justify-center text-muted cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {freeShippingThreshold > 0 && <div className="px-5 py-3 bg-tint border-b border-border">
          <div className="flex items-center gap-2 text-xs font-medium text-navy mb-1.5">
            <Truck className="w-4 h-4 text-primary shrink-0" />
            {remainingForFreeShipping > 0 ? (
              <span>
                Add <strong className="tabular-nums">{formatRupees(remainingForFreeShipping)}</strong> more for free standard pharmacy delivery
              </span>
            ) : (
              <span className="text-success font-semibold">
                You have unlocked free standard pharmacy delivery
              </span>
            )}
          </div>
          <div className="h-1.5 w-full bg-white rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                remainingForFreeShipping > 0 ? 'bg-primary' : 'bg-success'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-tint text-primary flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-navy">Your cart is empty</h3>
              <p className="text-sm text-muted mt-1 max-w-xs">
                Browse genuine medicines, daily vitamins, and healthcare essentials from our licensed dispensary.
              </p>
              <Link
                to="/shop"
                onClick={() => setIsCartOpen(false)}
                className="mt-5 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors"
              >
                Explore Pharmacy Catalog
              </Link>
            </div>
          ) : (
            <>
              {cartHasRx && (
                <div className="p-3.5 rounded-xl bg-tint border border-primary/20 text-xs text-navy space-y-2">
                  <div className="flex items-start gap-2">
                    <FileCheck2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Prescription Verification Required</p>
                      <p className="text-muted mt-0.5">
                        One or more items require a valid doctor prescription before dispatch.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-primary font-medium">
                      {prescriptions.length > 0
                        ? `${prescriptions.length} prescription(s) on file`
                        : 'No prescription uploaded yet'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsPrescriptionModalOpen(true)}
                      className="font-semibold text-navy underline hover:text-primary cursor-pointer"
                    >
                      Upload Rx
                    </button>
                  </div>
                </div>
              )}

              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                return (
                  <div
                    key={item.productId}
                    className="flex gap-3.5 pb-4 border-b border-border last:border-b-0"
                  >
                    <Link
                      to={`/product/${product.id}`}
                      onClick={() => setIsCartOpen(false)}
                      className="w-20 h-20 rounded-xl overflow-hidden bg-canvas shrink-0"
                    >
                      <ImageWithFallback
                        src={product.image}
                        alt={product.name}
                        fallbackTitle={product.name}
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${product.id}`}
                          onClick={() => setIsCartOpen(false)}
                          className="text-sm font-semibold text-navy hover:text-primary line-clamp-2"
                        >
                          {product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label={`Remove ${product.name}`}
                          className="text-muted hover:text-danger p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-xs text-muted mt-0.5">
                        {product.brand} · {product.packSize}
                        {product.requiresPrescription && ' · Rx'}
                      </p>

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center border border-border rounded-lg h-8">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, item.quantity - 1)}
                            aria-label="Decrease item quantity"
                            className="w-7 h-full flex items-center justify-center text-navy hover:bg-canvas cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, item.quantity + 1)}
                            aria-label="Increase item quantity"
                            className="w-7 h-full flex items-center justify-center text-navy hover:bg-canvas cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-bold text-navy tabular-nums">
                          {formatRupees(product.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Footer Actions */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-border bg-canvas space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">Subtotal</span>
              <span className="text-lg font-bold text-navy tabular-nums">
                {formatRupees(cartSubtotal)}
              </span>
            </div>
            <p className="text-xs text-muted">
              Delivery charges and available payment methods are confirmed at checkout.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                to="/cart"
                onClick={() => setIsCartOpen(false)}
                className="h-11 rounded-xl border border-border bg-white text-navy hover:bg-canvas text-sm font-semibold flex items-center justify-center transition-colors"
              >
                View Cart
              </Link>
              <Link
                to="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="h-11 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
