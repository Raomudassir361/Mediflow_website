import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Package, RotateCw, Truck } from 'lucide-react';
import { useStore } from '../controllers/StoreController';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { formatRupees } from '../utils/currency';
import { useGsapPageAnimations } from '../utils/gsapMotion';

export const OrdersPage = () => {
  const { orders, quickReorder, user, authLoading } = useStore();
  const pageRef = useRef(null);
  useGsapPageAnimations(pageRef, []);

  if (authLoading) {
    return <div className="min-h-[40vh] grid place-items-center text-sm text-muted" role="status">Loading your orders…</div>;
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-navy">Sign In to View Orders</h1>
        <p className="text-sm text-muted">Order history is available in your customer account.</p>
        <Link to="/login" state={{ from: '/orders' }} className="inline-flex h-11 items-center rounded-xl bg-primary px-6 text-sm font-semibold text-white">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div ref={pageRef} className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div
        data-gsap="reveal"
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-navy">My Orders</h1>
          <p className="text-sm text-muted mt-1">
            Review past dispensary orders, inspect statuses, or reorder in one click.
          </p>
        </div>
        <Link
          to="/track-order"
          className="h-10 px-4 rounded-xl bg-tint hover:bg-blue-100 text-primary text-sm font-semibold inline-flex items-center gap-2 self-start transition-colors"
        >
          <Truck className="w-4 h-4" />
          <span>Track an Order ID</span>
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-border p-12 text-center space-y-3">
          <Package className="w-10 h-10 text-primary mx-auto" />
          <h2 className="text-lg font-bold text-navy">No Orders Yet</h2>
          <Link
            to="/shop"
            className="inline-flex h-11 px-6 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold items-center transition-colors"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div data-gsap="stagger" className="space-y-5">
          {orders.map((order) => (
            <article
              key={order.id}
              data-gsap="card"
              className="bg-white rounded-2xl border border-border overflow-hidden"
            >
              <div className="px-4 sm:px-5 py-4 bg-canvas border-b border-border flex flex-wrap items-center justify-between gap-3 sm:gap-4 text-sm">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  <div>
                    <p className="text-xs text-muted">Order ID</p>
                    <p className="font-mono font-bold text-navy">{order.id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted">Date</p>
                    <p className="font-medium text-navy">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted">Payment</p>
                    <p className="font-medium text-navy">{order.paymentMethod}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted">Total</p>
                    <p className="font-bold text-navy tabular-nums">
                      {formatRupees(order.total)}
                    </p>
                  </div>
                </div>

                <span
                  className={`text-xs font-bold px-3 py-1 rounded-lg ${
                    order.status === 'Delivered'
                      ? 'bg-green-100 text-success'
                      : 'bg-amber-50 text-amber-700 border border-warning/30'
                  }`}
                >
                  {order.status}
                </span>
              </div>

              <div className="p-4 sm:p-5 space-y-4">
                <div className="space-y-3">
                  {order.items.map((item) => (
                    <div key={item.productId} className="flex items-center gap-3.5">
                      <div className="w-14 h-12 rounded-lg overflow-hidden bg-canvas border border-border shrink-0">
                        <ImageWithFallback src={item.image} alt={item.name} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/product/${item.productId}`}
                          className="text-sm font-semibold text-navy hover:text-primary truncate block"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-muted">
                          Qty {item.quantity} · {item.packSize}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-navy tabular-nums">
                        {formatRupees(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-muted">
                    Order status: <strong className="text-navy">{order.status}</strong>
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => quickReorder(order)}
                      className="h-10 px-4 rounded-xl border border-border hover:border-primary text-navy text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5 text-primary" />
                      <span>Quick Reorder</span>
                    </button>
                    <Link
                      to={`/track-order?id=${order.id}`}
                      className="h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Track Order</span>
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
