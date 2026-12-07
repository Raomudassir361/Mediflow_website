import { useMemo, useRef, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../controllers/StoreController';
import { ProductCard } from '../components/ProductCard';
import { formatRupees } from '../utils/currency';
import { gsap, prefersReducedMotion, useGsapPageAnimations } from '../utils/gsapMotion';

export const ShopPage = () => {
  const { products, categories } = useStore();
  const pageRef = useRef(null);
  const gridRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'all';
  const initialTag = searchParams.get('tag') || null;

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [maxPrice, setMaxPrice] = useState(15000);
  const [rxFilter, setRxFilter] = useState('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const cat = searchParams.get('category') || 'all';
    setSelectedCategory(cat);
  }, [searchParams]);

  useGsapPageAnimations(pageRef, []);

  useEffect(() => {
    if (!gridRef.current || prefersReducedMotion()) return;
    const cards = gridRef.current.querySelectorAll('[data-gsap="card"]');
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
  }, [selectedCategory, selectedBrand, maxPrice, rxFilter, inStockOnly, sortBy]);

  const brands = useMemo(() => {
    return Array.from(new Set(products.map((p) => p.brand))).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (selectedCategory !== 'all' && p.categorySlug !== selectedCategory) return false;
        if (initialTag && !p.tags.includes(initialTag)) return false;
        if (selectedBrand !== 'all' && p.brand !== selectedBrand) return false;
        if (p.price > maxPrice) return false;
        if (rxFilter === 'otc' && p.requiresPrescription) return false;
        if (rxFilter === 'rx' && !p.requiresPrescription) return false;
        if (inStockOnly && !p.inStock) return false;
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'price-asc':
            return a.price - b.price;
          case 'price-desc':
            return b.price - a.price;
          case 'rating':
            return b.rating - a.rating;
          case 'name':
            return a.name.localeCompare(b.name);
          default:
            return 0;
        }
      });
  }, [products, selectedCategory, initialTag, selectedBrand, maxPrice, rxFilter, inStockOnly, sortBy]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedBrand('all');
    setMaxPrice(15000);
    setRxFilter('all');
    setInStockOnly(false);
    setSortBy('featured');
    setSearchParams({});
  };

  const activeCategoryName =
    selectedCategory === 'all'
      ? initialTag
        ? `${initialTag.charAt(0).toUpperCase() + initialTag.slice(1)} Collection`
        : 'All Pharmacy Products'
      : categories.find((category) => category.slug === selectedCategory)?.name || 'Shop';

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-navy flex items-center gap-2">
          <Filter className="w-4 h-4 text-primary" />
          <span>Filters</span>
        </h2>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Category Filter */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted mb-2.5">
          Category
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSearchParams({});
            }}
            className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-tint text-primary font-semibold'
                : 'text-navy hover:bg-canvas'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.slug);
                setSearchParams({ category: cat.slug });
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
                selectedCategory === cat.slug
                  ? 'bg-tint text-primary font-semibold'
                  : 'text-navy hover:bg-canvas'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Brand Filter */}
      <div>
        <label htmlFor="brand-filter" className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
          Brand
        </label>
        <select
          id="brand-filter"
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="w-full h-10 px-3 rounded-xl border border-border bg-white text-sm text-navy focus:border-primary focus:outline-none"
        >
          <option value="all">All Brands</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted mb-2">
          <span>Max Price</span>
          <span className="text-navy tabular-nums">{formatRupees(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={500}
          max={15000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-primary"
        />
      </div>

      {/* Prescription Requirement */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted mb-2">
          Dispensing Type
        </h3>
        <div className="grid grid-cols-3 gap-1 p-1 bg-canvas rounded-xl border border-border">
          {[
            { id: 'all', label: 'All' },
            { id: 'otc', label: 'OTC' },
            { id: 'rx', label: 'Rx Only' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRxFilter(opt.id)}
              className={`py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                rxFilter === opt.id
                  ? 'bg-white text-primary shadow-xs'
                  : 'text-muted hover:text-navy'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <label className="flex items-center gap-2.5 text-sm text-navy cursor-pointer">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="w-4 h-4 accent-primary rounded"
        />
        <span>In Stock Only</span>
      </label>
    </div>
  );

  return (
    <div ref={pageRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div
        data-gsap="reveal"
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border mb-8"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-navy">
            {activeCategoryName}
          </h1>
          <p className="text-sm text-muted mt-1 tabular-nums">
            Showing {filteredProducts.length} verified pharmacy product{filteredProducts.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden h-10 px-4 rounded-xl bg-white border border-border text-sm font-semibold text-navy inline-flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-primary" />
            <span>Filters</span>
          </button>

          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="flex-1 sm:flex-initial min-w-0 h-10 px-3.5 rounded-xl bg-white border border-border text-sm font-medium text-navy focus:border-primary focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 bg-white rounded-2xl border border-border p-5 sticky top-24">
          {FilterPanel}
        </aside>

        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-border p-12 text-center space-y-3">
              <h2 className="text-lg font-bold text-navy">No matching products found</h2>
              <p className="text-sm text-muted">
                Try broadening your price ceiling, brand filter, or category selection.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div
              ref={gridRef}
              className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5"
            >
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-navy/50 backdrop-blur-xs flex justify-end"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="w-80 max-w-[85vw] bg-white h-full p-5 overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-border">
              <span className="font-bold text-navy">Filter Catalog</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-canvas flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
};
