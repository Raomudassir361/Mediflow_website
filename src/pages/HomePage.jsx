import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import {
  ArrowRight,
  ChevronDown,
  Clock,
  FileCheck2,
  FileUp,
  Mail,
  PackageCheck,
  PhoneCall,
  ShieldCheck,
  ThermometerSnowflake,
  Truck,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  FAQS,
  HEALTH_ARTICLES,
  HERO_IMAGES,
  HERO_SLIDES,
  PRODUCT_IMAGES,
  TESTIMONIALS,
} from '../data/pharmacyData';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { CategoryIcon } from '../components/CategoryIcon';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { FREE_SHIPPING_THRESHOLD, formatRupees } from '../utils/currency';
import { gsap, prefersReducedMotion, useGsapPageAnimations } from '../utils/gsapMotion';

const CARE_SOLUTIONS = [
  {
    id: 'sol-1',
    title: 'Seasonal Allergy & Pain Relief',
    description: 'Non-drowsy antihistamines and OTC analgesics stocked with batch expiry checks.',
    to: '/shop?category=medicines',
    image: PRODUCT_IMAGES.medicine,
    cta: 'Shop Medicines',
  },
  {
    id: 'sol-2',
    title: 'Daily Vitamins & Immunity',
    description: 'Multivitamins, Vitamin D3, Omega-3 softgels, and electrolyte hydration sachets.',
    to: '/shop?category=vitamins-supplements',
    image: HERO_IMAGES.vitaminsWellness,
    cta: 'Shop Vitamins',
  },
  {
    id: 'sol-3',
    title: 'Home Diagnostic & BP Care',
    description: 'Clinically validated upper-arm monitors, infrared thermometers, and first aid kits.',
    to: '/shop?category=medical-devices',
    image: HERO_IMAGES.medicalDevices,
    cta: 'Shop Devices',
  },
];

export const HomePage = () => {
  const { products, setIsPrescriptionModalOpen, showToast } = useStore();
  const pageRef = useRef(null);
  const articleModalRef = useRef(null);
  const [openFaqId, setOpenFaqId] = useState(FAQS[0].id);
  const [activeArticle, setActiveArticle] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  useGsapPageAnimations(pageRef, []);

  const animateHeroSlide = (swiper) => {
    if (prefersReducedMotion()) return;
    const activeSlide = swiper.slides?.[swiper.activeIndex];
    if (!activeSlide) return;
    const items = activeSlide.querySelectorAll('[data-hero-animate]');
    if (!items.length) return;
    gsap.fromTo(
      items,
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.5,
        stagger: 0.07,
        ease: 'power3.out',
        overwrite: 'auto',
        clearProps: 'transform,opacity',
      }
    );
  };

  useEffect(() => {
    if (!activeArticle || !articleModalRef.current || prefersReducedMotion()) return;
    gsap.fromTo(
      articleModalRef.current,
      { y: 18, scale: 0.96, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 0.25, ease: 'power3.out', clearProps: 'transform,opacity' }
    );
  }, [activeArticle]);

  const trendingProducts = useMemo(
    () => products.filter((p) => p.tags.includes('trending')).slice(0, 4),
    [products]
  );
  const bestSellingProducts = useMemo(
    () => products.filter((p) => p.tags.includes('bestseller')).slice(0, 4),
    [products]
  );
  const newArrivals = useMemo(
    () => products.filter((p) => p.tags.includes('new')).slice(0, 4),
    [products]
  );
  const offerProducts = useMemo(
    () => products.filter((p) => p.tags.includes('offer')).slice(0, 4),
    [products]
  );
  const featuredProducts = useMemo(
    () => products.filter((p) => p.tags.includes('featured')).slice(0, 4),
    [products]
  );

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterDone(true);
    setNewsletterEmail('');
    showToast('Subscribed to MediFlow wellness newsletter.', 'success');
  };

  return (
    <div ref={pageRef}>
      {/* 1. Full-Width Promotional Hero Slider (Swiper.js, 2s autoplay) */}
      <section className="w-full">
        <div className="w-full overflow-hidden">
          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            navigation
            pagination={{ clickable: true }}
            speed={650}
            autoplay={{ delay: 2000, disableOnInteraction: false }}
            loop
            onSwiper={animateHeroSlide}
            onSlideChangeTransitionStart={animateHeroSlide}
            className="mediflow-hero-swiper"
          >
            {HERO_SLIDES.map((slide) => (
              <SwiperSlide key={slide.id}>
                <div className="relative min-h-[420px] sm:min-h-[460px] lg:min-h-[520px] w-full flex items-center py-12 pb-14 sm:py-16 lg:py-0">
                  <ImageWithFallback
                    src={slide.image}
                    alt={slide.title}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/92 via-[#0F172A]/75 to-[#0F172A]/25" />

                  <div className="relative z-10 max-w-7xl mx-auto w-full flex items-center px-5 sm:px-14 md:px-16 lg:px-20">
                    <div className="max-w-2xl space-y-3.5 sm:space-y-4">
                      <p
                        data-hero-animate
                        className="text-xs sm:text-sm font-semibold text-[#93C5FD] tracking-wide"
                      >
                        {slide.kicker}
                      </p>
                      <h1
                        data-hero-animate
                        className="text-[1.65rem] sm:text-4xl lg:text-[2.75rem] xl:text-5xl font-extrabold text-white leading-[1.14] tracking-tight"
                      >
                        {slide.title}
                      </h1>
                      <p
                        data-hero-animate
                        className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl"
                      >
                        {slide.description}
                      </p>
                      <div data-hero-animate className="flex flex-wrap items-center gap-3 pt-2">
                        <Link
                          to={slide.ctaTo}
                          className="h-11 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                        >
                          <span>{slide.ctaLabel}</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                        {slide.secondaryAction === 'prescription' ? (
                          <button
                            type="button"
                            onClick={() => setIsPrescriptionModalOpen(true)}
                            className="h-11 px-5 rounded-xl bg-white/95 hover:bg-white text-[#0F172A] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <FileUp className="w-4 h-4 text-[#2563EB]" />
                            <span>{slide.secondaryLabel}</span>
                          </button>
                        ) : (
                          <Link
                            to={slide.secondaryTo || '/offers'}
                            className="h-11 px-5 rounded-xl bg-white/95 hover:bg-white text-[#0F172A] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                          >
                            <span>{slide.secondaryLabel}</span>
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>

      {/* 2. Shop by Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div
          data-gsap="reveal"
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 mb-6"
        >
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
              Shop by Categories
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Direct-dispensary medicines, daily supplements, personal care, and home diagnostics.
            </p>
          </div>
          <Link
            to="/categories"
            className="text-sm font-semibold text-[#2563EB] hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-1 self-start sm:self-auto"
          >
            <span>All Categories</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div
          data-gsap="stagger"
          className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4"
        >
          {CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              data-gsap="card"
              to={`/shop?category=${category.slug}`}
              className="group bg-white rounded-2xl border border-[#E2E8F0] p-3.5 hover:border-[#2563EB]/50 hover:shadow-sm transition-all flex items-center gap-3"
            >
              <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0 group-hover:bg-[#2563EB] group-hover:text-white transition-colors">
                <CategoryIcon name={category.iconName} className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[#0F172A] group-hover:text-[#2563EB] truncate">
                  {category.name}
                </h3>
                <p className="text-xs text-[#64748B] truncate mt-0.5">
                  {category.highlights[0]}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Trending Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div
          data-gsap="reveal"
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 mb-6"
        >
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
              Trending Products
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Frequently ordered healthcare essentials and daily wellness formulas.
            </p>
          </div>
          <Link
            to="/shop?tag=trending"
            className="text-sm font-semibold text-[#2563EB] hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-1 self-start sm:self-auto"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div
          data-gsap="stagger"
          className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5"
        >
          {trendingProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. 3-Column Seasonal & Daily Care Solutions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div data-gsap="reveal" className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
              Everyday Care Solutions
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Curated pharmacy departments organized by your household healthcare needs.
            </p>
          </div>
        </div>

        <div data-gsap="stagger" className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {CARE_SOLUTIONS.map((sol) => (
            <Link
              key={sol.id}
              data-gsap="card"
              to={sol.to}
              className="group bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden hover:shadow-md transition-all flex flex-col"
            >
              <div className="p-3 pb-0">
                <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[#F8FAFC]">
                  <ImageWithFallback
                    src={sol.image}
                    alt={sol.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                    {sol.title}
                  </h3>
                  <p className="text-sm text-[#64748B] mt-1.5 leading-relaxed">
                    {sol.description}
                  </p>
                </div>
                <span className="text-sm font-semibold text-[#2563EB] inline-flex items-center gap-1.5">
                  <span>{sol.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Best Selling Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div
          data-gsap="reveal"
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 mb-6"
        >
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
              Best Selling Products
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Trusted everyday remedies, supplements, and home monitoring gear.
            </p>
          </div>
          <Link
            to="/shop?tag=bestseller"
            className="text-sm font-semibold text-[#2563EB] hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-1 self-start sm:self-auto"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div
          data-gsap="stagger"
          className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5"
        >
          {bestSellingProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. 2-Column Prescription Upload & Pharmacist Care Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div data-gsap="stagger" className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Dark Slate Card: Prescription Verification */}
          <div
            data-gsap="card"
            className="bg-[#0F172A] text-white rounded-3xl p-5 sm:p-8 lg:p-9 flex flex-col justify-between gap-6"
          >
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#93C5FD]">
                Licensed Pharmacy Verification
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
                Upload Your Prescription for Pharmacist Review
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Prescription-only medicines are verified in-house by our registered pharmacists prior to sealed dispatch.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3">
                <div className="bg-white/10 rounded-xl p-3.5">
                  <p className="text-xs font-bold text-[#93C5FD]">01. Upload Rx</p>
                  <p className="text-xs text-slate-300 mt-1">Photo or PDF upload</p>
                </div>
                <div className="bg-white/10 rounded-xl p-3.5">
                  <p className="text-xs font-bold text-[#93C5FD]">02. Review</p>
                  <p className="text-xs text-slate-300 mt-1">Pharmacist verification</p>
                </div>
                <div className="bg-white/10 rounded-xl p-3.5">
                  <p className="text-xs font-bold text-[#93C5FD]">03. Dispatch</p>
                  <p className="text-xs text-slate-300 mt-1">Tamper-sealed parcel</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setIsPrescriptionModalOpen(true)}
                className="h-11 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <FileUp className="w-4 h-4" />
                <span>Upload Prescription</span>
              </button>
              <Link
                to="/help"
                className="h-11 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold inline-flex items-center transition-colors"
              >
                Rx Guidelines
              </Link>
            </div>
          </div>

          {/* Soft Blue Tint Card: Speak with a Pharmacist */}
          <div
            data-gsap="card"
            className="bg-[#EFF6FF] border border-[#E2E8F0] rounded-3xl p-5 sm:p-8 lg:p-9 flex flex-col justify-between gap-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              <div className="sm:col-span-7 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                  Direct Dispensary Support
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] leading-tight">
                  Questions About Dosage or Active Ingredients?
                </h2>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  Reach our on-duty pharmacy team from 8:00 AM to 10:00 PM for storage advice, generic inquiries, or refill checks.
                </p>
              </div>
              <div className="sm:col-span-5">
                <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-xs">
                  <ImageWithFallback
                    src={HERO_SLIDES[0].image}
                    alt="MediFlow licensed pharmacist at dispensary counter"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/contact"
                className="h-11 px-5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <PhoneCall className="w-4 h-4 text-[#93C5FD]" />
                <span>Contact Pharmacist</span>
              </Link>
              <Link
                to="/help"
                className="h-11 px-4 rounded-xl bg-white hover:bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0] text-sm font-semibold inline-flex items-center transition-colors"
              >
                Help & Support
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Special Offers and Discounts */}
      <section className="bg-white border-y border-[#E2E8F0] py-12 my-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div
            data-gsap="reveal"
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                Limited Pharmacy Savings · Code HEALTH10
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] mt-1">
                Special Offers & Discounts
              </h2>
            </div>
            <Link
              to="/offers"
              className="text-sm font-semibold text-[#2563EB] hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-1"
            >
              <span>All Offers & Promo Codes</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div
            data-gsap="stagger"
            className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5"
          >
            {offerProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 8. New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div
          data-gsap="reveal"
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 mb-6"
        >
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
              New Arrivals
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Recently added formulations, diagnostic sensors, and sterile care supplies.
            </p>
          </div>
          <Link
            to="/shop?tag=new"
            className="text-sm font-semibold text-[#2563EB] hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Explore New Stock</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div
          data-gsap="stagger"
          className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5"
        >
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 9. Featured Healthcare Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div
          data-gsap="reveal"
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 mb-6"
        >
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
              Featured Healthcare Products
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Pharmacist-selected devices, first aid kits, and daily wellness staples.
            </p>
          </div>
          <Link
            to="/shop?tag=featured"
            className="text-sm font-semibold text-[#2563EB] hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Shop Featured</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div
          data-gsap="stagger"
          className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5"
        >
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 10. Delivery Banner + Why Choose MediFlow + Customer Testimonials */}
      <section className="bg-white border-y border-[#E2E8F0] py-14 my-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          {/* Free Delivery Promo Banner */}
          <div
            data-gsap="reveal"
            className="rounded-3xl bg-[#EFF6FF] border border-[#E2E8F0] p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
          >
            <div className="lg:col-span-8 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#16A34A]">
                Same-Day Central Dispensary Dispatch
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] leading-tight">
                Free Standard Pharmacy Delivery on Orders {formatRupees(FREE_SHIPPING_THRESHOLD)}+
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] max-w-2xl">
                Every parcel is sealed with tamper-evident protection and delivered directly with Cash on Delivery or online payment options.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
              <Link
                to="/shop"
                className="h-11 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <span>Shop Essentials</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/track-order"
                className="h-11 px-5 rounded-xl bg-white hover:bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0] text-sm font-semibold inline-flex items-center transition-colors whitespace-nowrap"
              >
                Track Shipment
              </Link>
            </div>
          </div>

          {/* Why Choose MediFlow */}
          <div>
            <div data-gsap="reveal" className="max-w-2xl mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
                Why Choose MediFlow
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] mt-2">
                Unlike third-party marketplaces, MediFlow controls every step from manufacturer procurement to climate-monitored delivery.
              </p>
            </div>

            <div data-gsap="stagger" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div data-gsap="card" className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#0F172A]">100% Direct Dispensary Stock</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  Sourced directly from authorized pharmaceutical manufacturers with batch & expiry verification.
                </p>
              </div>

              <div data-gsap="card" className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#0F172A]">Licensed Pharmacist Review</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  Registered pharmacists review every Rx upload and screen for dosage clarity before dispatch.
                </p>
              </div>

              <div data-gsap="card" className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                  <ThermometerSnowflake className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#0F172A]">Temperature-Controlled Care</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  Central warehouse maintained at 15°C–25°C with insulated cold-chain pouches when required.
                </p>
              </div>

              <div data-gsap="card" className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                  <Truck className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#0F172A]">Same-Day Dispatch & COD</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  Track every order step live, with flexible Cash on Delivery or online payment options.
                </p>
              </div>
            </div>
          </div>

          {/* Customer Testimonials */}
          <div className="pt-4 border-t border-[#E2E8F0]">
            <h3 data-gsap="reveal" className="text-xl font-bold text-[#0F172A] mb-6">
              Verified Patient & Clinician Feedback
            </h3>
            <div data-gsap="stagger" className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((t) => (
                <blockquote
                  key={t.id}
                  data-gsap="card"
                  className="p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col justify-between gap-4"
                >
                  <p className="text-sm text-[#0F172A] leading-relaxed">
                    “{t.quote}”
                  </p>
                  <footer>
                    <p className="text-sm font-bold text-[#0F172A]">{t.name}</p>
                    <p className="text-xs text-[#64748B]">{t.role}</p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 11. Health & Wellness Information Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div
          data-gsap="reveal"
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 mb-6"
        >
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
              Health & Wellness Guidance
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Practical medication safety and home health guides prepared by our pharmacy team.
            </p>
          </div>
          <Link
            to="/help"
            className="text-sm font-semibold text-[#2563EB] hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Help Center
          </Link>
        </div>

        <div data-gsap="stagger" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {HEALTH_ARTICLES.map((article) => (
            <article
              key={article.id}
              data-gsap="card"
              className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/10] bg-[#F8FAFC]">
                <ImageWithFallback
                  src={article.image}
                  alt={article.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                <div>
                  <div className="text-xs text-[#64748B] flex items-center gap-2">
                    <span className="font-semibold text-[#2563EB]">{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {article.readTime}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#0F172A] mt-2 leading-snug">
                    {article.title}
                  </h3>
                  <p className="text-sm text-[#64748B] mt-2 leading-relaxed">
                    {article.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveArticle(article)}
                  className="text-sm font-semibold text-[#2563EB] hover:underline text-left inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Read Guidance</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 12. 2-Column FAQs Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div data-gsap="reveal" className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-4 space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] leading-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-[#64748B] leading-relaxed">
              Clear answers on prescription verification, Cash on Delivery, batch sourcing, and parcel tracking.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/faqs"
                className="h-10 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <span>View All FAQs</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/help"
                className="h-10 px-4 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-xs sm:text-sm font-semibold inline-flex items-center transition-colors"
              >
                Help Center
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E2E8F0] divide-y divide-[#E2E8F0] px-4 sm:px-6">
            {FAQS.slice(0, 5).map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 text-left font-semibold text-sm sm:text-base text-[#0F172A] hover:text-[#2563EB] cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#2563EB]' : 'text-[#64748B]'
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="text-sm text-[#64748B] leading-relaxed mt-2.5 pr-6">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 13. Newsletter Subscription */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-6">
        <div
          data-gsap="reveal"
          className="bg-[#0F172A] text-white rounded-3xl p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
        >
          <div className="lg:col-span-7 space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#93C5FD]">
              <Mail className="w-4 h-4 text-[#2563EB]" />
              <span>MediFlow Wellness Dispatch</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold leading-snug">
              Stay Informed on Refills & Seasonal Care
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
              Receive practical pharmacist safety notes, restock alerts, and subscriber-only savings on daily wellness products.
            </p>
          </div>

          <div className="lg:col-span-5">
            {newsletterDone ? (
              <div className="p-4 rounded-xl bg-white/10 text-sm text-[#DCFCE7] flex items-center gap-2.5">
                <PackageCheck className="w-5 h-5 text-[#16A34A] shrink-0" />
                <span>You are subscribed. Watch your inbox for our next health update.</span>
              </div>
            ) : (
              <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Email address for newsletter"
                  className="flex-1 h-11 px-4 rounded-xl bg-white text-[#0F172A] text-sm placeholder:text-[#64748B] focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-11 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            )}
            <p className="text-xs text-slate-400 mt-2">
              No spam. Unsubscribe anytime with one click.
            </p>
          </div>
        </div>
      </section>

      {/* Health Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-xs"
          onClick={() => setActiveArticle(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
        >
          <div
            ref={articleModalRef}
            className="bg-white rounded-2xl max-w-xl w-full p-5 sm:p-7 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#2563EB]">
                  {activeArticle.category} · {activeArticle.readTime}
                </p>
                <h3 className="text-xl font-bold text-[#0F172A] mt-1">
                  {activeArticle.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article"
                className="w-8 h-8 rounded-full hover:bg-[#F8FAFC] flex items-center justify-center text-[#64748B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-[16/9] rounded-xl overflow-hidden bg-[#F8FAFC]">
              <ImageWithFallback
                src={activeArticle.image}
                alt={activeArticle.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-3 text-sm text-[#0F172A] leading-relaxed">
              {activeArticle.content.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
            <p className="text-xs text-[#64748B] pt-2 border-t border-[#E2E8F0]">
              Educational guidance only. Always consult your physician or licensed pharmacist for personal medical advice.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
