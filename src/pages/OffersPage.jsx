import React, { useMemo, useRef } from 'react';
import { Copy, Tag } from 'lucide-react';
import { PROMO_CODES } from '../data/pharmacyData';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { useGsapPageAnimations } from '../utils/gsapMotion';

export const OffersPage = () => {
  const { products, showToast } = useStore();
  const pageRef = useRef(null);
  useGsapPageAnimations(pageRef, []);

  const discountedProducts = useMemo(() => {
    return products.filter(
      (p) => (p.originalPrice && p.originalPrice > p.price) || p.tags.includes('offer')
    );
  }, [products]);

  const copyCode = (code) => {
    navigator.clipboard?.writeText(code);
    showToast(`Promo code ${code} copied to clipboard.`, 'success');
  };

  return (
    <div ref={pageRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div data-gsap="reveal">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
          Special Offers & Pharmacy Savings
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Direct dispensary discounts on daily supplements, skincare, home diagnostics, and OTC essentials.
        </p>
      </div>

      {/* Promo Codes */}
      <div data-gsap="stagger" className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {PROMO_CODES.map((promo) => (
          <div
            key={promo.code}
            data-gsap="card"
            className="bg-[#EFF6FF] border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                <Tag className="w-3.5 h-3.5" />
                <span>Active Dispensary Offer</span>
              </div>
              <h2 className="text-lg font-bold text-[#0F172A]">{promo.title}</h2>
              <p className="text-sm text-[#64748B]">{promo.description}</p>
            </div>
            <button
              type="button"
              onClick={() => copyCode(promo.code)}
              className="h-11 px-4 rounded-xl bg-white border border-[#2563EB]/30 hover:bg-[#2563EB] hover:text-white text-[#0F172A] font-mono text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 transition-colors cursor-pointer"
            >
              <span>{promo.code}</span>
              <Copy className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Discounted Products Grid */}
      <div>
        <h2 data-gsap="reveal" className="text-xl font-bold text-[#0F172A] mb-5">
          Discounted Healthcare Items ({discountedProducts.length})
        </h2>
        <div
          data-gsap="stagger"
          className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5"
        >
          {discountedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
};
