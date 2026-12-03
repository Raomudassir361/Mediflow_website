import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { gsap, prefersReducedMotion, useGsapPageAnimations } from '../utils/gsapMotion';

const QUICK_TERMS = [
  'Paracetamol',
  'Amoxicillin',
  'Vitamin D3',
  'Atorvastatin',
  'Omron',
  'Ketoconazole',
  'Baby Lotion',
];

export const SearchResultsPage = () => {
  const { products } = useStore();
  const pageRef = useRef(null);
  const resultsRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);

  const activeQuery = (searchParams.get('q') || query).trim();

  useGsapPageAnimations(pageRef, []);

  const matches = useMemo(() => {
    const q = activeQuery.toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.genericName.toLowerCase().includes(q) ||
        p.activeIngredients.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, activeQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSearchParams(query.trim() ? { q: query.trim() } : {});
  };

  const applyQuickTerm = (term) => {
    setQuery(term);
    setSearchParams({ q: term });
  };

  useEffect(() => {
    if (!resultsRef.current || prefersReducedMotion()) return;
    const cards = resultsRef.current.querySelectorAll('[data-gsap="card"]');
    if (!cards.length) return;
    gsap.fromTo(
      cards,
      { y: 14, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.35,
        stagger: 0.035,
        ease: 'power2.out',
        overwrite: 'auto',
        clearProps: 'transform,opacity',
      }
    );
  }, [activeQuery]);

  return (
    <div ref={pageRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div data-gsap="reveal" className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-8 mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
          Search Medicines & Healthcare Products
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Search by brand name (e.g., Panadol, Lipitor) or generic active ingredient (e.g., Paracetamol, Atorvastatin).
        </p>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col sm:flex-row gap-2.5 max-w-2xl">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter medicine brand, generic name, or health item..."
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm focus:bg-white focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="h-11 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer shrink-0"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 mt-4">
          <span className="text-xs font-medium text-[#64748B]">Popular searches:</span>
          {QUICK_TERMS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => applyQuickTerm(term)}
              className="px-3 py-1 rounded-lg bg-[#F8FAFC] hover:bg-[#EFF6FF] text-xs font-medium text-[#0F172A] hover:text-[#2563EB] transition-colors cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-[#64748B] tabular-nums">
          {activeQuery ? (
            <>
              Found <strong className="text-[#0F172A]">{matches.length}</strong> result
              {matches.length === 1 ? '' : 's'} for “{activeQuery}”
            </>
          ) : (
            <>Showing all {matches.length} pharmacy items</>
          )}
        </p>
      </div>

      {matches.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center space-y-3">
          <h2 className="text-lg font-bold text-[#0F172A]">
            No products matched “{activeQuery}”
          </h2>
          <p className="text-sm text-[#64748B]">
            Check spelling or try searching by generic active ingredient (such as Paracetamol or Loratadine).
          </p>
          <button
            type="button"
            onClick={() => applyQuickTerm('')}
            className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer"
          >
            Show Full Catalog
          </button>
        </div>
      ) : (
        <div
          ref={resultsRef}
          className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5"
        >
          {matches.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
