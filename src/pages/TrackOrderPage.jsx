import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Circle, PackageSearch, Truck } from 'lucide-react';
import { useStore } from '../controllers/StoreController';
import { formatRupees } from '../utils/currency';
import { gsap, prefersReducedMotion, useGsapPageAnimations } from '../utils/gsapMotion';

export const TrackOrderPage = () => {
  const { orders, user, authLoading } = useStore();
  const pageRef = useRef(null);
  const timelineRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get('id') || orders[0]?.id || '';
  const [inputId, setInputId] = useState(initialId);

  const activeId = searchParams.get('id') || inputId || orders[0]?.id || '';

  useGsapPageAnimations(pageRef, []);

  const matchedOrder = useMemo(() => {
    const clean = activeId.trim().toLowerCase();
    if (!clean) return undefined;
    return orders.find(
      (o) =>
        o.id.toLowerCase() === clean ||
        o.backendId?.toLowerCase() === clean
    );
  }, [orders, activeId]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (inputId.trim()) {
      setSearchParams({ id: inputId.trim() });
    }
  };

  useEffect(() => {
    if (!matchedOrder || !timelineRef.current || prefersReducedMotion()) return;
    const steps = timelineRef.current.querySelectorAll('li');
    if (!steps.length) return;
    gsap.fromTo(
      steps,
      { x: -14, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.35,
        stagger: 0.08,
        ease: 'power2.out',
        overwrite: 'auto',
        clearProps: 'transform,opacity',
      }
    );
  }, [matchedOrder?.id]);

  if (authLoading) {
    return <div className="min-h-[40vh] grid place-items-center text-sm text-muted" role="status">Loading your order history…</div>;
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-navy">Sign In to Track an Order</h1>
        <p className="text-sm text-muted">Order tracking is available to the customer who placed the order.</p>
        <Link
          to="/login"
          state={{ from: '/track-order' }}
          className="inline-flex h-11 items-center rounded-xl bg-primary px-6 text-sm font-semibold text-white"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div ref={pageRef} className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div data-gsap="reveal" className="bg-white rounded-2xl border border-border p-5 sm:p-8 space-y-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-navy">
            Track Your Pharmacy Order
          </h1>
          <p className="text-sm text-muted mt-1">
          Enter your MediFlow order number (e.g., ORD-000001).
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5 max-w-xl">
          <div className="relative flex-1 min-w-0">
            <PackageSearch className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={inputId}
              onChange={(e) => setInputId(e.target.value)}
              placeholder="ORD-000001"
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-canvas border border-border text-sm font-mono text-navy focus:bg-white focus:border-primary focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="h-11 px-5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold cursor-pointer transition-colors shrink-0"
          >
            Track
          </button>
        </form>

        {orders.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-muted">Recent orders:</span>
            {orders.slice(0, 4).map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => {
                  setInputId(o.id);
                  setSearchParams({ id: o.id });
                }}
                className="px-2.5 py-1 rounded-lg bg-canvas border border-border hover:bg-tint font-mono font-semibold text-navy hover:text-primary cursor-pointer transition-colors"
              >
                {o.id}
              </button>
            ))}
          </div>
        )}
      </div>

      {matchedOrder ? (
        <div className="bg-white rounded-2xl border border-border p-5 sm:p-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-border">
            <div>
              <p className="text-xs font-semibold text-primary">
                Order #{matchedOrder.id}
              </p>
              <h2 className="text-xl font-bold text-navy mt-0.5">
                Order {matchedOrder.id} — {matchedOrder.status}
              </h2>
              {matchedOrder.estimatedDelivery && (
                <p className="text-sm text-muted mt-1">
                  Estimated Delivery: <strong className="text-navy">{matchedOrder.estimatedDelivery}</strong>
                </p>
              )}
            </div>
            <div className="w-12 h-12 rounded-2xl bg-tint text-primary flex items-center justify-center">
              <Truck className="w-6 h-6" />
            </div>
          </div>

          {/* 5-Step Status Timeline */}
          <div className="space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted">
              Order Status Timeline
            </h3>
            <ol ref={timelineRef} className="space-y-5">
              {matchedOrder.timeline.map((entry, index) => (
                <li key={entry.step} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    {entry.completed ? (
                      <CheckCircle2 className="w-6 h-6 text-success shrink-0" />
                    ) : (
                      <Circle className="w-6 h-6 text-slate-300 shrink-0" />
                    )}
                    {index < matchedOrder.timeline.length - 1 && (
                      <div
                        className={`w-0.5 flex-1 my-1 ${
                          entry.completed ? 'bg-success/40' : 'bg-border'
                        }`}
                      />
                    )}
                  </div>
                  <div className="pb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-bold ${
                          entry.completed ? 'text-navy' : 'text-muted'
                        }`}
                      >
                        {entry.step}
                      </span>
                      {entry.timestamp && (
                        <span className="text-xs text-muted tabular-nums">
                          · {entry.timestamp}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-muted mt-0.5">
                      {entry.note}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Summary Footer */}
          <div className="pt-5 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs font-semibold text-muted">Delivery Address</p>
              <p className="text-navy font-medium mt-1">
                {matchedOrder.shippingAddress.fullName}
                <br />
                {matchedOrder.shippingAddress.street}, {matchedOrder.shippingAddress.city}{' '}
                {matchedOrder.shippingAddress.postalCode}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted">Items & Payment</p>
              <p className="text-navy font-medium mt-1 tabular-nums">
                {matchedOrder.items.length} product(s) · Total {formatRupees(matchedOrder.total)} (
                {matchedOrder.paymentMethod})
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-border p-10 text-center space-y-2">
          <h2 className="text-lg font-bold text-navy">Order Not Found</h2>
          <p className="text-sm text-muted">
            Verify your order number (such as ORD-000001) or select one of your recent orders above.
          </p>
        </div>
      )}
    </div>
  );
};
