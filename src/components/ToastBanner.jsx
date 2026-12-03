import React, { useEffect, useRef } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { gsap, prefersReducedMotion } from '../utils/gsapMotion';

export const ToastBanner = () => {
  const { toast } = useStore();
  const toastRef = useRef(null);

  useEffect(() => {
    if (!toast || !toastRef.current || prefersReducedMotion()) return;
    gsap.fromTo(
      toastRef.current,
      { y: 16, opacity: 0, scale: 0.97 },
      { y: 0, opacity: 1, scale: 1, duration: 0.22, ease: 'power3.out', clearProps: 'transform,opacity' }
    );
  }, [toast]);

  if (!toast) return null;

  return (
    <div
      ref={toastRef}
      role="status"
      aria-live="polite"
      className="fixed bottom-18 md:bottom-6 right-4 left-4 md:left-auto md:max-w-sm z-50 bg-[#0F172A] text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 text-sm font-medium"
    >
      {toast.variant === 'success' && <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />}
      {toast.variant === 'info' && <Info className="w-5 h-5 text-[#2563EB] shrink-0" />}
      {toast.variant === 'warning' && <AlertCircle className="w-5 h-5 text-[#F59E0B] shrink-0" />}
      <span className="leading-snug">{toast.message}</span>
    </div>
  );
};
