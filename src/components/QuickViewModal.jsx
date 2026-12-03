import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  FileCheck2,
  Heart,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ImageWithFallback } from './ImageWithFallback';
import { formatRupees } from '../utils/currency';
import { gsap, prefersReducedMotion } from '../utils/gsapMotion';

export const QuickViewModal = () => {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    setIsCartOpen,
    wishlist,
    toggleWishlist,
    setIsPrescriptionModalOpen,
  } = useStore();
  const [quantity, setQuantity] = useState(1);
  const backdropRef = useRef(null);
  const cardRef = useRef(null);

  useEffect(() => {
    if (!quickViewProduct || prefersReducedMotion()) return;
    if (backdropRef.current) {
      gsap.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power1.out' });
    }
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { y: 18, scale: 0.96, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.25, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const isWishlisted = wishlist.includes(quickViewProduct.id);
  const inStock = quickViewProduct.inStock && quickViewProduct.stockCount > 0;

  const handleClose = () => {
    setQuantity(1);
    setQuickViewProduct(null);
  };

  const handleAdd = () => {
    addToCart(quickViewProduct.id, quantity);
    handleClose();
    setIsCartOpen(true);
  };

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-xs"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view ${quickViewProduct.name}`}
    >
      <div
        ref={cardRef}
        className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-[#F8FAFC] aspect-[4/3] md:aspect-auto md:h-full">
          <ImageWithFallback
            src={quickViewProduct.image}
            alt={quickViewProduct.name}
            fallbackTitle={quickViewProduct.name}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close quick view"
            className="md:hidden absolute top-3 right-3 w-10 h-10 rounded-full bg-white text-[#0F172A] flex items-center justify-center shadow-sm"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div className="text-xs font-medium text-[#64748B]">
                <span className="uppercase tracking-wide text-[#2563EB] font-semibold">
                  {quickViewProduct.brand}
                </span>
                <span className="mx-1.5">·</span>
                <span>{quickViewProduct.category}</span>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close quick view"
                className="hidden md:flex w-8 h-8 rounded-full hover:bg-[#F8FAFC] text-[#64748B] items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h2 className="text-xl font-bold text-[#0F172A] mt-2">
              {quickViewProduct.name}
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Generic: <span className="text-[#0F172A] font-medium">{quickViewProduct.genericName}</span>
            </p>

            <div className="flex items-center gap-4 mt-3 text-xs">
              {quickViewProduct.reviewCount > 0 && (
                <div className="flex items-center gap-1 font-medium text-[#0F172A] tabular-nums">
                  <Star className="w-4 h-4 text-[#F59E0B]" fill="#F59E0B" />
                  <span>{quickViewProduct.rating.toFixed(1)}</span>
                  <span className="text-[#64748B]">({quickViewProduct.reviewCount} reviews)</span>
                </div>
              )}
              <div className={`flex items-center gap-1 font-medium ${inStock ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
                <CheckCircle2 className="w-4 h-4" />
                <span>{inStock ? `${quickViewProduct.packSize} · In Stock` : 'Out of Stock'}</span>
              </div>
            </div>

            <div className="flex items-baseline gap-2.5 mt-4 tabular-nums">
              <span className="text-2xl font-bold text-[#0F172A]">
                {formatRupees(quickViewProduct.price)}
              </span>
              {quickViewProduct.originalPrice && (
                <span className="text-sm text-[#64748B] line-through">
                  {formatRupees(quickViewProduct.originalPrice)}
                </span>
              )}
            </div>

            <p className="text-sm text-[#64748B] leading-relaxed mt-3">
              {quickViewProduct.shortDescription}
            </p>

            {quickViewProduct.requiresPrescription && (
              <div className="mt-4 p-3 rounded-xl bg-[#EFF6FF] text-[#0F172A] text-xs leading-relaxed flex items-start gap-2.5">
                <FileCheck2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Prescription Required (Rx):</span> Dispensed only after
                  licensed MediFlow pharmacist verification.{' '}
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      setIsPrescriptionModalOpen(true);
                    }}
                    className="text-[#2563EB] font-semibold underline cursor-pointer"
                  >
                    Upload prescription now
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-2 border-t border-[#E2E8F0]">
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-[#E2E8F0] rounded-xl h-11">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-full flex items-center justify-center text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-9 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(quickViewProduct.stockCount || 10, q + 1))
                  }
                  aria-label="Increase quantity"
                  className="w-10 h-full flex items-center justify-center text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!inStock}
                onClick={handleAdd}
                className="flex-1 h-11 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{inStock ? 'Add to Cart' : 'Out of Stock'}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(quickViewProduct.id)}
                aria-label="Toggle wishlist"
                className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                  isWishlisted
                    ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                    : 'border-[#E2E8F0] text-[#0F172A] hover:border-[#2563EB]'
                }`}
              >
                <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            <Link
              to={`/product/${quickViewProduct.id}`}
              onClick={handleClose}
              className="block text-center text-sm font-semibold text-[#2563EB] hover:underline py-1"
            >
              View Full Product & Safety Information →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
