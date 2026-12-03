import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  FileCheck2,
  PhoneCall,
  RefreshCcw,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FREE_SHIPPING_THRESHOLD, formatRupees } from '../utils/currency';
import { useGsapPageAnimations } from '../utils/gsapMotion';

export const HelpPage = () => {
  const { setIsPrescriptionModalOpen, showToast } = useStore();
  const pageRef = useRef(null);
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [requested, setRequested] = useState(false);

  useGsapPageAnimations(pageRef, []);

  const handleCallback = (e) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setRequested(true);
    setPhone('');
    setNote('');
    showToast('Pharmacist callback request logged.', 'success');
  };

  return (
    <div ref={pageRef} className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div data-gsap="reveal" className="max-w-2xl">
        <h1 className="text-3xl font-bold text-[#0F172A]">Help & Support Center</h1>
        <p className="text-sm sm:text-base text-[#64748B] mt-2">
          Guidance on prescription regulations, insulated shipping, returns, and direct pharmacist support.
        </p>
      </div>

      <div data-gsap="stagger" className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div data-gsap="card" className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-[#0F172A]">Prescription Policy</h2>
          <p className="text-sm text-[#64748B] leading-relaxed">
            Rx-marked products require a legible prescription signed by a licensed physician showing patient name, medication, strength, and issue date.
          </p>
          <button
            type="button"
            onClick={() => setIsPrescriptionModalOpen(true)}
            className="text-sm font-semibold text-[#2563EB] hover:underline cursor-pointer"
          >
            Upload Prescription →
          </button>
        </div>

        <div data-gsap="card" className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
            <Truck className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-[#0F172A]">Delivery & Tracking</h2>
          <p className="text-sm text-[#64748B] leading-relaxed">
            Orders verified before 2:00 PM dispatch same day. Free shipping applies automatically on orders of {formatRupees(FREE_SHIPPING_THRESHOLD)} or more.
          </p>
          <Link to="/track-order" className="text-sm font-semibold text-[#2563EB] hover:underline inline-block">
            Track Your Order →
          </Link>
        </div>

        <div data-gsap="card" className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
            <RefreshCcw className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-[#0F172A]">Returns & Replacements</h2>
          <p className="text-sm text-[#64748B] leading-relaxed">
            Damaged or incorrect deliveries are replaced within 48 hours. Unopened sealed non-cold-chain items qualify for 7-day return.
          </p>
          <Link to="/contact" className="text-sm font-semibold text-[#2563EB] hover:underline inline-block">
            Request Return Support →
          </Link>
        </div>
      </div>

      {/* Pharmacist Callback Form */}
      <div
        data-gsap="reveal"
        className="bg-[#EFF6FF] border border-[#2563EB]/15 rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
      >
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            <PhoneCall className="w-4 h-4" />
            <span>Direct Dispensary Support</span>
          </div>
          <h2 className="text-2xl font-bold text-[#0F172A]">
            Request a Licensed Pharmacist Callback
          </h2>
          <p className="text-sm text-[#64748B] leading-relaxed">
            Have a question about medicine storage, dosage instructions, or an active prescription order? Leave your phone number and a MediFlow pharmacist will call you during dispensary hours.
          </p>
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E2E8F0] p-6">
          {requested ? (
            <div className="py-6 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-[#16A34A] mx-auto" />
              <p className="font-bold text-[#0F172A]">Callback Scheduled</p>
              <p className="text-xs text-[#64748B]">
                Our on-duty pharmacist will reach out within 30 minutes during dispensary hours.
              </p>
            </div>
          ) : (
            <form onSubmit={handleCallback} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 300 2348910"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Question Summary (Optional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g., Clarification on prescription order"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Request Pharmacist Callback
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
