import { useEffect, useRef } from 'react';
import { AlertCircle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { useStore } from '../controllers/StoreController';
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
      role={toast.variant === 'error' ? 'alert' : 'status'}
      aria-live="polite"
      className={`fixed bottom-18 md:bottom-6 right-4 left-4 md:left-auto md:max-w-sm z-50 ${
        toast.variant === 'error' ? 'bg-red-800' : 'bg-navy'
      } text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 text-sm font-medium`}
    >
      {toast.variant === 'success' && <CheckCircle2 className="w-5 h-5 text-success shrink-0" />}
      {toast.variant === 'info' && <Info className="w-5 h-5 text-primary shrink-0" />}
      {toast.variant === 'warning' && <AlertCircle className="w-5 h-5 text-warning shrink-0" />}
      {toast.variant === 'error' && <XCircle className="w-5 h-5 text-red-200 shrink-0" />}
      <span className="leading-snug">{toast.message}</span>
    </div>
  );
};
