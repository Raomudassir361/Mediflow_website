import { useRef } from 'react';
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
import { useStore } from '../controllers/StoreController';
import { ImageWithFallback } from './ImageWithFallback';
import { formatRupees } from '../utils/currency';
import { gsap, prefersReducedMotion } from '../utils/gsapMotion';

export const ProductCard = ({ product }) => {
  const { addToCart, wishlist, toggleWishlist, setQuickViewProduct } = useStore();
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
    // setIsCartOpen(true);
  };

  return (
    <article
      data-gsap="card"
      className="group bg-white rounded-2xl border border-border shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden h-full"
    >
      {/* Inset Studio Product Image Frame */}
      <div className="p-2.5 pb-0">
        <div className="relative aspect-4/3 rounded-xl bg-canvas overflow-hidden">
          <Link to={`/product/${product.id}`} className="block w-full h-full">
            <ImageWithFallback
              src={product.image}
              alt={product.name}
              fallbackTitle={product.name}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
          </Link>

          {/* Top-left indicator for discounts, offers, and prescription-only items */}
          {(hasDiscount || product.tags.includes('offer') || product.requiresPrescription) && (
            <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 bg-white/95 backdrop-blur-xs text-navy text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md shadow-xs border border-border/70">
              {product.requiresPrescription ? (
                <span className="text-danger">Rx Required</span>
              ) : hasDiscount ? (
                <span className="text-success">Save {discountPercent}%</span>
              ) : (
                <span className="text-success">Offer</span>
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
                  ? 'bg-primary text-white'
                  : 'bg-white/95 text-navy hover:text-primary'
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
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/95 text-navy hover:text-primary flex items-center justify-center shadow-xs transition-colors cursor-pointer"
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
          <div className="text-[11px] sm:text-xs font-medium text-muted truncate mb-1">
            <span className="uppercase tracking-wide text-navy/80">{product.brand}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span className="truncate">{product.packSize}</span>
          </div>

          <Link
            to={`/product/${product.id}`}
            className="block font-semibold text-sm sm:text-base text-navy hover:text-primary transition-colors leading-snug line-clamp-2 min-h-10"
          >
            {product.name}
          </Link>

          <p className="text-xs text-muted truncate mt-0.5">
            {product.genericName}
          </p>
        </div>

        <div className="space-y-2 sm:space-y-2.5 pt-1">
          {/* Rating + Stock row */}
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] sm:text-xs">
            {product.reviewCount > 0 ? (
              <div className="flex items-center gap-1 text-navy font-medium tabular-nums">
                <Star className="w-3.5 h-3.5 text-warning shrink-0" fill="#F59E0B" />
                <span>{product.rating.toFixed(1)}</span>
                <span className="text-muted font-normal">({product.reviewCount})</span>
              </div>
            ) : (
              <span className="text-muted">New in Dispensary</span>
            )}

            <div className="flex items-center gap-1 shrink-0">
              {product.inStock ? (
                product.stockLabel === 'low' ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-warning shrink-0" />
                    <span className="text-warning font-medium">Low Stock</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" />
                    <span className="text-success font-medium">In Stock</span>
                  </>
                )
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5 text-danger shrink-0" />
                  <span className="text-danger font-medium">Out of Stock</span>
                </>
              )}
            </div>
          </div>

          {/* Price */}
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums">
            <span className="text-base sm:text-lg font-bold text-navy">
              {formatRupees(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-xs sm:text-sm text-muted line-through">
                {formatRupees(product.originalPrice)}
              </span>
            )}
          </div>

          {/* Primary Action */}
          <button
            ref={addBtnRef}
            type="button"
            disabled={!product.inStock}
            onClick={handleAdd}
            className="w-full min-h-10 sm:min-h-10.5 px-2.5 sm:px-3 py-2 rounded-xl bg-primary hover:bg-ink disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
          >
            {product.requiresPrescription ? (
              <FileCheck2 className="w-4 h-4 shrink-0" />
            ) : (
              <ShoppingCart className="w-4 h-4 shrink-0" />
            )}
            <span className="truncate">
              {!product.inStock ? (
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
