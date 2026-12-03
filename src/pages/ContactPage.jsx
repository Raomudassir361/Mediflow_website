import React, { useRef, useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useGsapPageAnimations } from '../utils/gsapMotion';

export const ContactPage = () => {
  const { showToast } = useStore();
  const pageRef = useRef(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Order & Delivery Inquiry');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  useGsapPageAnimations(pageRef, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
    showToast('Your message has been received by MediFlow Support.', 'success');
  };

  return (
    <div ref={pageRef} className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div data-gsap="reveal" className="max-w-2xl mb-8">
        <h1 className="text-3xl font-bold text-[#0F172A]">Contact MediFlow Pharmacy</h1>
        <p className="text-sm sm:text-base text-[#64748B] mt-2">
          Reach our central dispensary team for order updates, prescription verification questions, or pharmacist product guidance.
        </p>
      </div>

      <div data-gsap="stagger" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div data-gsap="card" className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0F172A]">Central Dispensary</h2>
                <p className="text-sm text-[#64748B] mt-0.5">
                  740 Mercer Wellness Way, Seattle, WA 98109
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0F172A]">Pharmacy Helpline</h2>
                <p className="text-sm text-[#64748B] mt-0.5 tabular-nums">+1 (800) 555-0194</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0F172A]">Customer Care Email</h2>
                <p className="text-sm text-[#64748B] mt-0.5">care@mediflowpharmacy.com</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0F172A]">Dispensary Hours</h2>
                <p className="text-sm text-[#64748B] mt-0.5">
                  Monday – Sunday: 8:00 AM – 10:00 PM
                </p>
              </div>
            </div>
          </div>
        </div>

        <div
          data-gsap="card"
          className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8"
        >
          {sent ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto" />
              <h2 className="text-xl font-bold text-[#0F172A]">Inquiry Received</h2>
              <p className="text-sm text-[#64748B] max-w-md mx-auto">
                Thank you for contacting MediFlow. A pharmacy support representative will respond to {email} shortly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setMessage('');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-xl font-bold text-[#0F172A]">Send a Message</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Topic
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                >
                  <option value="Order & Delivery Inquiry">Order & Delivery Inquiry</option>
                  <option value="Prescription Verification">Prescription Verification</option>
                  <option value="Pharmacist Product Question">Pharmacist Product Question</option>
                  <option value="Returns & Refunds">Returns & Refunds</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Message *
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Include your Order ID if asking about an existing shipment..."
                  className="w-full p-3.5 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="h-11 px-6 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Submit Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
