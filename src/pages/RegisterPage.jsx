import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, Phone, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useGsapPageAnimations } from '../utils/gsapMotion';

export const RegisterPage = () => {
  const { register } = useStore();
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  useGsapPageAnimations(pageRef, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    register({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || '+1 (555) 234-8910',
    });
    navigate('/account');
  };

  return (
    <div ref={pageRef} className="max-w-md mx-auto px-4 py-12 sm:py-16">
      <div
        data-gsap="reveal"
        className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 shadow-xs space-y-6"
      >
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl font-bold text-[#0F172A]">Create MediFlow Account</h1>
          <p className="text-sm text-[#64748B]">
            Save delivery addresses, track refills, and store verified prescriptions securely.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reg-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Mobile Phone
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reg-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 300 2348910"
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-pass" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reg-pass"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Create Account
          </button>
        </form>

        <div className="text-center text-sm text-[#64748B] pt-2 border-t border-[#E2E8F0]">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
