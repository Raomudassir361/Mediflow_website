import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardCheck,
  ShieldCheck,
  ThermometerSnowflake,
  Truck,
} from 'lucide-react';
import { HERO_IMAGES } from '../data/pharmacyData';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { useGsapPageAnimations } from '../utils/gsapMotion';

export const AboutPage = () => {
  const pageRef = useRef(null);
  useGsapPageAnimations(pageRef, []);

  return (
    <div ref={pageRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      {/* Intro Split */}
      <section data-gsap="reveal" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            Single-Dispensary Online Pharmacy
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] leading-tight">
            MediFlow — Your Health, Our Priority.
          </h1>
          <p className="text-base text-[#64748B] leading-relaxed">
            MediFlow is a licensed online pharmacy managing our own central dispensary, climate-monitored inventory, authorized supplier relationships, and dedicated delivery fleet. We do not list unverified third-party marketplace sellers.
          </p>
          <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
            Every medicine, vitamin formulation, and diagnostic device leaves our shelves after batch verification and, where required, clinical review by our in-house registered pharmacists.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/shop"
              className="h-11 px-6 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center transition-colors"
            >
              Browse Catalog
            </Link>
            <Link
              to="/contact"
              className="h-11 px-5 rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC] text-sm font-semibold inline-flex items-center"
            >
              Speak With a Pharmacist
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-3xl overflow-hidden aspect-[16/10] shadow-sm border border-[#E2E8F0]">
            <ImageWithFallback
              src={HERO_IMAGES.pharmacyCare}
              alt="MediFlow licensed pharmacy counter and dispensary team"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Operational Pillars */}
      <section data-gsap="stagger" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            icon: <ShieldCheck className="w-5 h-5" />,
            title: 'Authorized Procurement',
            desc: 'All stock is sourced strictly from licensed pharmaceutical manufacturers and accredited national distributors.',
          },
          {
            icon: <ClipboardCheck className="w-5 h-5" />,
            title: 'Pharmacist Verification',
            desc: 'Every prescription order is reviewed by a registered pharmacist for dosage accuracy and regulatory compliance.',
          },
          {
            icon: <ThermometerSnowflake className="w-5 h-5" />,
            title: 'Climate-Controlled Storage',
            desc: 'Continuous warehouse temperature logging between 15°C and 25°C protects formulation stability.',
          },
          {
            icon: <Truck className="w-5 h-5" />,
            title: 'End-to-End Delivery Control',
            desc: 'Packed in tamper-evident parcels inside our facility and tracked through our delivery network.',
          },
        ].map((item) => (
          <div
            key={item.title}
            data-gsap="card"
            className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-2.5"
          >
            <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              {item.icon}
            </div>
            <h2 className="text-base font-bold text-[#0F172A]">{item.title}</h2>
            <p className="text-sm text-[#64748B] leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </section>

      {/* Quality Standards */}
      <section
        data-gsap="reveal"
        className="bg-[#EFF6FF] border border-[#2563EB]/15 rounded-3xl p-6 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center"
      >
        <div className="space-y-3">
          <h2 className="text-2xl font-bold text-[#0F172A]">
            Our Pharmacy Quality Commitment
          </h2>
          <p className="text-sm text-[#64748B] leading-relaxed">
            Whether you are ordering a routine multivitamin refill or an antibiotic course prescribed by your clinician, MediFlow maintains the same dispensary-grade handling from shelf to doorstep.
          </p>
        </div>
        <ul className="space-y-2.5 text-sm text-[#0F172A]">
          {[
            'Licensed Dispensary Registration #MF-DISP-4082',
            'Batch number & minimum 12-month expiry checks before packing',
            'Confidential patient prescription archiving and refill support',
            'Dedicated pharmacist consultation desk open 8:00 AM – 10:00 PM',
          ].map((point) => (
            <li key={point} className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
