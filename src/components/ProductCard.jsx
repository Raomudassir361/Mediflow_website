import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  FileCheck2,
  Heart,
  ShoppingCart,
  Star,
  AlertCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ImageWithFallback } from './ImageWithFallback';
import { formatRupees } from '../utils/currency';
import { gsap, prefersReducedMotion } from '../utils/gsapMotion';

export const ProductCard = ({ product }) => {
  const { addToCart, wishlist, toggleWishlist, setQuickViewProduct, setIsCartOpen } =
    useStore();
  const addBtnRef = useRef(null);
  const isWishlisted = wishlist.includes(product.id);
  const hasDiscount =
    typeof product.originalPrice === 'number' && product.originalPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (addBtnRef.current && !prefersReducedMotion()) {
      gsap.fromTo(
        addBtnRef.current,
        { scale: 0.95 },
        { scale: 1, duration: 0.22, ease: 'back.out(2)' }
      );
    }
    addToCart(product.id, 1);
    setIsCartOpen(true);
  };

  return (
    <article
      data-gsap="card"
      className="group bg-white rounded-2xl border border-[#E2E8F0] shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden h-full"
    >
      {/* Inset Studio Product Image Frame */}
      <div className="p-2.5 pb-0">
        <div className="relative aspect-[4/3] rounded-xl bg-[#F8FAFC] overflow-hidden">
          <Link to={`/product/${product.id}`} className="block w-full h-full">
            <ImageWithFallback
              src={product.image}
              alt={product.name}
              fallbackTitle={product.name}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
          </Link>

          {/* Top-left subtle indicator only if discounted or Rx */}
          {(hasDiscount || product.requiresPrescription) && (
            <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 bg-white/95 backdrop-blur-xs text-[#0F172A] text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md shadow-xs border border-[#E2E8F0]/70">
              {product.requiresPrescription ? (
                <span className="text-[#2563EB]">Rx Required</span>
              ) : (
                <span className="text-[#16A34A]">Save {discountPercent}%</span>
              )}
            </div>
          )}

          {/* Wishlist & Quick View Actions */}
          <div className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleWishlist(product.id);
              }}
              aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shadow-xs transition-colors cursor-pointer ${
                isWishlisted
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-white/95 text-[#0F172A] hover:text-[#2563EB]'
              }`}
            >
              <Heart
                className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                fill={isWishlisted ? 'currentColor' : 'none'}
                strokeWidth={1.9}
              />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickViewProduct(product);
              }}
              aria-label={`Quick view ${product.name}`}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/95 text-[#0F172A] hover:text-[#2563EB] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1.9} />
            </button>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-2.5 sm:gap-3">
        <div>
          {/* Clean Unboxed Metadata */}
          <div className="text-[11px] sm:text-xs font-medium text-[#64748B] truncate mb-1">
            <span className="uppercase tracking-wide text-[#0F172A]/80">{product.brand}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span className="truncate">{product.packSize}</span>
          </div>

          <Link
            to={`/product/${product.id}`}
            className="block font-semibold text-sm sm:text-base text-[#0F172A] hover:text-[#2563EB] transition-colors leading-snug line-clamp-2 min-h-[2.5rem]"
          >
            {product.name}
          </Link>

          <p className="text-xs text-[#64748B] truncate mt-0.5">
            {product.genericName}
          </p>
        </div>

        <div className="space-y-2 sm:space-y-2.5 pt-1">
          {/* Rating + Stock row */}
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] sm:text-xs">
            {product.reviewCount > 0 ? (
              <div className="flex items-center gap-1 text-[#0F172A] font-medium tabular-nums">
                <Star className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" fill="#F59E0B" />
                <span>{product.rating.toFixed(1)}</span>
                <span className="text-[#64748B] font-normal">({product.reviewCount})</span>
              </div>
            ) : (
              <span className="text-[#64748B]">New in Dispensary</span>
            )}

            <div className="flex items-center gap-1 shrink-0">
              {product.inStock && product.stockCount > 0 ? (
                product.stockCount <= 10 ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
                    <span className="text-[#F59E0B] font-medium">
                      Low ({product.stockCount})
                    </span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                    <span className="text-[#16A34A] font-medium">In Stock</span>
                  </>
                )
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
                  <span className="text-[#DC2626] font-medium">Out of Stock</span>
                </>
              )}
            </div>
          </div>

          {/* Price */}
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums">
            <span className="text-base sm:text-lg font-bold text-[#0F172A]">
              {formatRupees(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-xs sm:text-sm text-[#64748B] line-through">
                {formatRupees(product.originalPrice)}
              </span>
            )}
          </div>

          {/* Primary Action */}
          <button
            ref={addBtnRef}
            type="button"
            disabled={!product.inStock || product.stockCount <= 0}
            onClick={handleAdd}
            className="w-full min-h-[40px] sm:min-h-[42px] px-2.5 sm:px-3 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
          >
            {product.requiresPrescription ? (
              <FileCheck2 className="w-4 h-4 shrink-0" />
            ) : (
              <ShoppingCart className="w-4 h-4 shrink-0" />
            )}
            <span className="truncate">
              {!product.inStock || product.stockCount <= 0 ? (
                'Out of Stock'
              ) : product.requiresPrescription ? (
                <>
                  <span className="sm:hidden">Add (Rx)</span>
                  <span className="hidden sm:inline">Add (Rx Verification)</span>
                </>
              ) : (
                'Add to Cart'
              )}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
};
