import React, { useMemo, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { FAQS } from '../data/pharmacyData';
import { useGsapPageAnimations } from '../utils/gsapMotion';

export const FaqsPage = () => {
  const pageRef = useRef(null);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [openId, setOpenId] = useState(FAQS[0].id);

  useGsapPageAnimations(pageRef, []);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(FAQS.map((f) => f.category)))],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQS.filter((f) => {
      if (selectedCategory !== 'All' && f.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q)
      );
    });
  }, [query, selectedCategory]);

  return (
    <div ref={pageRef} className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div data-gsap="reveal" className="space-y-2">
        <h1 className="text-3xl font-bold text-[#0F172A]">Frequently Asked Questions</h1>
        <p className="text-sm sm:text-base text-[#64748B]">
          Answers about prescription verification, delivery timings, Cash on Delivery, and genuine dispensary sourcing.
        </p>
      </div>

      <div data-gsap="reveal" className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter questions..."
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`h-11 px-3.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-white border border-[#E2E8F0] text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#2563EB]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div
        data-gsap="reveal"
        className="bg-white rounded-2xl border border-[#E2E8F0] divide-y divide-[#E2E8F0] px-4 sm:px-6"
      >
        {filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#64748B]">
            No questions matched your filter.
          </p>
        ) : (
          filtered.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? '' : faq.id)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-left font-semibold text-base text-[#0F172A] hover:text-[#2563EB] cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#2563EB]' : 'text-[#64748B]'
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="mt-2.5 text-sm text-[#64748B] leading-relaxed">
                    <span className="text-xs font-semibold text-[#2563EB] mr-2">
                      {faq.category} ·
                    </span>
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
