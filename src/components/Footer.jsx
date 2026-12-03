import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useGsapPageAnimations } from '../utils/gsapMotion';

export const Footer = () => {
  const { showToast } = useStore();
  const footerRef = useRef(null);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useGsapPageAnimations(footerRef, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
    showToast('Subscribed to MediFlow health & wellness updates.', 'success');
  };

  return (
    <footer ref={footerRef} className="bg-[#0F172A] text-white pt-14 pb-24 md:pb-10 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div
          data-gsap="stagger"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10"
        >
          {/* Brand */}
          <div data-gsap="card" className="space-y-4">
            <Link
              to="/"
              aria-label="MediFlow Online Pharmacy Home"
              className="inline-flex items-center bg-white rounded-xl px-3.5 py-2 shadow-xs"
            >
              <img
                src="/assets/aistudio/mediflow-logo_0b22c8be.svg"
                alt="MediFlow Online Pharmacy"
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="text-sm font-semibold text-[#93C5FD]">Your Health, Our Priority.</p>
            <p className="text-sm text-slate-300 leading-relaxed">
              A licensed single-pharmacy operation managing verified pharmaceutical stock, cold-chain storage, and pharmacist-checked doorstep delivery.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#DCFCE7]">
              <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" />
              <span>Dispensary License #MF-DISP-4082</span>
            </div>
          </div>

          {/* Pharmacy Links */}
          <div data-gsap="card">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Pharmacy
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/shop" className="hover:text-white transition-colors">
                  Shop All Products
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-white transition-colors">
                  Browse Categories
                </Link>
              </li>
              <li>
                <Link to="/offers" className="hover:text-white transition-colors">
                  Special Offers & Discounts
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About MediFlow
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-white transition-colors">
                  Track Your Order
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div data-gsap="card">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Customer Care
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/account" className="hover:text-white transition-colors">
                  My Account & Reminders
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-white transition-colors">
                  Order History
                </Link>
              </li>
              <li>
                <Link to="/faqs" className="hover:text-white transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/help" className="hover:text-white transition-colors">
                  Help & Support Center
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact Pharmacist Team
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div data-gsap="card" className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Dispensary Contact
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <span>740 Mercer Wellness Way, Seattle, WA 98109</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span className="tabular-nums">+1 (800) 555-0194 (8 AM – 10 PM)</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>care@mediflowpharmacy.com</span>
              </li>
            </ul>

            <form onSubmit={handleSubscribe} className="pt-1">
              <label htmlFor="footer-newsletter" className="block text-xs font-medium text-slate-300 mb-2">
                Health tips & refill reminders
              </label>
              {subscribed ? (
                <p className="text-xs text-[#93C5FD] font-medium">
                  Thank you for subscribing to MediFlow updates.
                </p>
              ) : (
                <div className="flex gap-2">
                  <input
                    id="footer-newsletter"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="flex-1 min-w-0 h-10 px-3 rounded-xl bg-white/10 border border-white/15 text-sm text-white placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-10 px-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors shrink-0 cursor-pointer"
                  >
                    Join
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} MediFlow Pharmacy. All rights reserved.</p>
          <p className="text-center sm:text-right">
            Prescription medicines are dispensed solely against valid physician prescriptions verified by licensed pharmacists.
          </p>
        </div>
      </div>
    </footer>
  );
};
