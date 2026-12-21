import { useMemo, useRef } from 'react';
import { useStore } from '../controllers/StoreController';
import { ProductCard } from '../components/ProductCard';
import { useGsapPageAnimations } from '../utils/gsapMotion';

export const OffersPage = () => {
  const { products } = useStore();
  const pageRef = useRef(null);
  useGsapPageAnimations(pageRef, []);

  const offerProducts = useMemo(
    () => products.filter((product) => product.tags.includes('offer')),
    [products],
  );

  return (
    <div ref={pageRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div data-gsap="reveal">
        <h1 className="text-2xl sm:text-3xl font-bold text-navy">
          Special Offers & Pharmacy Savings
        </h1>
        <p className="text-sm text-muted mt-1">
          Direct dispensary discounts on daily supplements, skincare, home diagnostics, and OTC essentials.
        </p>
      </div>

      <div>
        <h2 data-gsap="reveal" className="text-xl font-bold text-navy mb-5">
          Current Pharmacy Offers ({offerProducts.length})
        </h2>
        {offerProducts.length ? (
          <div
            data-gsap="stagger"
            className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5"
          >
            {offerProducts.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <p className="rounded-2xl border border-border bg-white p-8 text-sm text-muted">
            No products are currently included in offers.
          </p>
        )}
      </div>
    </div>
  );
};
