import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronRight,
  FileCheck2,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  AlertTriangle,
} from 'lucide-react';
import { useStore } from '../controllers/StoreController';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { ProductCard } from '../components/ProductCard';
import { formatRupees } from '../utils/currency';
import { gsap, prefersReducedMotion, useGsapPageAnimations } from '../utils/gsapMotion';

export const ProductDetailsPage = () => {
  const { id } = useParams();
  const {
    products,
    addToCart,
    setIsCartOpen,
    wishlist,
    toggleWishlist,
    recentlyViewed,
    markProductViewed,
    setIsPrescriptionModalOpen,
    deliveryOptions,
    paymentOptions,
  } = useStore();

  const product = useMemo(() => products.find((p) => p.id === id), [products, id]);
  const pageRef = useRef(null);
  const tabContentRef = useRef(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('overview');

  useGsapPageAnimations(pageRef, [product?.id]);

  useEffect(() => {
    if (product) {
      markProductViewed(product.id);
      setQuantity(1);
    }
    window.scrollTo(0, 0);
  }, [product, markProductViewed]);

  useEffect(() => {
    if (!tabContentRef.current || prefersReducedMotion()) return;
    gsap.fromTo(
      tabContentRef.current,
      { y: 10, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.25, ease: 'power2.out', clearProps: 'transform,opacity' }
    );
  }, [activeTab]);

  const recentProducts = useMemo(() => {
    return recentlyViewed
      .filter((vid) => vid !== product?.id)
      .map((vid) => products.find((p) => p.id === vid))
      .filter(Boolean)
      .slice(0, 4);
  }, [recentlyViewed, products, product?.id]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-navy">Product Not Found</h1>
        <p className="text-sm text-muted">
          The requested pharmacy item could not be found in our dispensary catalog.
        </p>
        <Link
          to="/shop"
          className="inline-flex h-11 px-6 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold items-center"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const isWishlisted = wishlist.includes(product.id);
  const inStock = product.inStock;
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;

  return (
    <div ref={pageRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted mb-6 overflow-x-auto whitespace-nowrap">
        <Link to="/" className="hover:text-primary">Home</Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <Link to={`/shop?category=${product.categorySlug}`} className="hover:text-primary">
          {product.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <span className="text-navy font-medium truncate">{product.name}</span>
      </nav>

      {/* Contiguous PDP Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Sticky Gallery Left */}
        <div data-gsap="reveal" className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="bg-white rounded-2xl border border-border overflow-hidden aspect-4/3">
            <ImageWithFallback
              src={product.image}
              alt={product.name}
              fallbackTitle={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Contiguous Purchase Module Right */}
        <div
          data-gsap="reveal"
          className="lg:col-span-6 bg-white rounded-2xl border border-border p-5 sm:p-6 lg:p-8 space-y-5"
        >
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-muted">
              <span className="uppercase tracking-wider text-primary font-semibold">
                {product.brand}
              </span>
              <span>·</span>
              <span>{product.dosageForm}</span>
              <span>·</span>
              <span>{product.packSize}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-navy mt-2 leading-tight">
              {product.name}
            </h1>
            <p className="text-sm text-muted mt-1">
              Active / Generic: <strong className="text-navy font-medium">{product.genericName}</strong>
            </p>
          </div>

          {/* Rating & Availability */}
          <div className="flex flex-wrap items-center gap-4 text-sm pb-4 border-b border-border">
            {product.reviewCount > 0 && (
              <div className="flex items-center gap-1.5 font-semibold text-navy tabular-nums">
                <Star className="w-4 h-4 text-warning" fill="#F59E0B" />
                <span>{product.rating.toFixed(1)}</span>
                <span className="text-muted font-normal">({product.reviewCount} verified reviews)</span>
              </div>
            )}

            <div className="flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className={`w-4 h-4 ${inStock ? 'text-success' : 'text-danger'}`} />
              <span className={inStock ? 'text-success' : 'text-danger'}>
                {inStock ? (product.stockLabel === 'low' ? 'Limited Stock' : 'In Stock') : 'Currently Out of Stock'}
              </span>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 tabular-nums">
            <span className="text-3xl font-extrabold text-navy">
              {formatRupees(product.price)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-lg text-muted line-through">
                  {formatRupees(product.originalPrice)}
                </span>
                <span className="text-xs font-bold text-success">
                  Save {formatRupees(product.originalPrice - product.price)}
                </span>
              </>
            )}
          </div>

          <p className="text-sm text-muted leading-relaxed">
            {product.shortDescription}
          </p>

          {product.requiresPrescription && (
            <div className="p-4 rounded-xl bg-tint border border-primary/20 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-navy">
                <FileCheck2 className="w-4 h-4 text-primary" />
                <span>Prescription Verification Required (Rx)</span>
              </div>
              <p className="text-xs text-muted leading-relaxed">
                Per pharmacy regulations, this medication requires a valid physician prescription verified by a MediFlow licensed pharmacist before shipment.
              </p>
              <button
                type="button"
                onClick={() => setIsPrescriptionModalOpen(true)}
                className="text-xs font-semibold text-primary underline cursor-pointer"
              >
                Upload your prescription now
              </button>
            </div>
          )}

          {/* Quantity & Add to Cart */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3 pt-2">
            <div className="flex items-center border border-border rounded-xl h-12 bg-canvas shrink-0">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-10 sm:w-11 h-full flex items-center justify-center text-navy hover:bg-white rounded-l-xl cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-9 sm:w-10 text-center text-sm font-bold tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                aria-label="Increase quantity"
                className="w-10 sm:w-11 h-full flex items-center justify-center text-navy hover:bg-white rounded-r-xl cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!inStock}
              onClick={() => {
                addToCart(product.id, quantity);
                setIsCartOpen(true);
              }}
              className="flex-1 min-w-40 h-12 px-4 sm:px-5 rounded-xl bg-primary hover:bg-primary-hover disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span>{inStock ? 'Add to Cart' : 'Out of Stock'}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle wishlist"
              className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                isWishlisted
                  ? 'border-primary bg-tint text-primary'
                  : 'border-border text-navy hover:border-primary'
              }`}
            >
              <Heart className="w-5 h-5" fill={isWishlisted ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-border text-xs text-muted">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-success shrink-0" />
              <span>
                {deliveryOptions.freeDeliveryThreshold > 0
                  ? `Free delivery over ${formatRupees(deliveryOptions.freeDeliveryThreshold)}`
                  : `Delivery from ${formatRupees(deliveryOptions.deliveryCharge)}`}
                {paymentOptions.cod ? ' · COD available' : ''}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-success shrink-0" />
              <span>Direct dispensary stock · Batch verified</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Clinical & Factual Tabs */}
      <div data-gsap="reveal" className="mt-10 bg-white rounded-2xl border border-border p-5 sm:p-6 lg:p-8">
        <div className="flex overflow-x-auto sm:flex-wrap gap-2 border-b border-border pb-4 mb-6">
          {[
            { id: 'overview', label: 'Composition & Overview' },
            { id: 'usage', label: 'Directions, Storage & Warnings' },
            { id: 'reviews', label: `Customer Reviews (${product.reviews.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap shrink-0 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-primary text-white'
                  : 'bg-canvas text-navy hover:bg-tint'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div ref={tabContentRef}>
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <h3 className="font-bold text-navy mb-1.5">Active Ingredients</h3>
                <p className="text-muted leading-relaxed">{product.activeIngredients}</p>
              </div>
              <div>
                <h3 className="font-bold text-navy mb-1.5">Form & Pack Details</h3>
                <p className="text-muted leading-relaxed">
                  Manufacturer / Brand: {product.brand} · Dosage Form: {product.dosageForm} · Pack Size: {product.packSize}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'usage' && (
            <div className="space-y-4 text-sm">
              <div>
                <h3 className="font-bold text-navy mb-1">Directions for Use</h3>
                <p className="text-muted leading-relaxed">{product.usageDirections}</p>
              </div>
              <div>
                <h3 className="font-bold text-navy mb-1">Storage Conditions</h3>
                <p className="text-muted leading-relaxed">{product.storageInfo}</p>
              </div>
              <div className="p-4 rounded-xl bg-amber-50 border border-warning/40 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold text-navy">Safety Warnings</h3>
                  <p className="text-muted mt-0.5 leading-relaxed">{product.warnings}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-4">
              {product.reviews.length === 0 ? (
                <p className="text-sm text-muted">
                  No written customer reviews have been published for this product yet.
                </p>
              ) : (
                product.reviews.map((rev) => (
                  <div key={rev.id} className="pb-4 border-b border-border last:border-b-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-navy">{rev.author}</span>
                      <span className="text-xs text-muted">{rev.date}</span>
                    </div>
                    <div className="flex items-center gap-1 my-1">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 text-warning" fill="#F59E0B" />
                      ))}
                      {rev.verifiedPurchase && (
                        <span className="text-xs text-success font-medium ml-2">
                          Verified MediFlow Order
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted mt-1">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Recently Viewed Products */}
      {recentProducts.length > 0 && (
        <section className="mt-12">
          <h2 data-gsap="reveal" className="text-xl sm:text-2xl font-bold text-navy mb-5">
            Recently Viewed Products
          </h2>
          <div
            data-gsap="stagger"
            className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5"
          >
            {recentProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
