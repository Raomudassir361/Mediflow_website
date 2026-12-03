import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Package, RotateCw, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { formatRupees } from '../utils/currency';
import { useGsapPageAnimations } from '../utils/gsapMotion';

export const OrdersPage = () => {
  const { orders, quickReorder } = useStore();
  const pageRef = useRef(null);
  useGsapPageAnimations(pageRef, []);

  return (
    <div ref={pageRef} className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div
        data-gsap="reveal"
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">My Orders</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Review past dispensary orders, inspect statuses, or reorder in one click.
          </p>
        </div>
        <Link
          to="/track-order"
          className="h-10 px-4 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#2563EB] text-sm font-semibold inline-flex items-center gap-2 self-start transition-colors"
        >
          <Truck className="w-4 h-4" />
          <span>Track an Order ID</span>
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center space-y-3">
          <Package className="w-10 h-10 text-[#2563EB] mx-auto" />
          <h2 className="text-lg font-bold text-[#0F172A]">No Orders Yet</h2>
          <Link
            to="/shop"
            className="inline-flex h-11 px-6 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold items-center transition-colors"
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
              className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden"
            >
              <div className="px-4 sm:px-5 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 sm:gap-4 text-sm">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  <div>
                    <p className="text-xs text-[#64748B]">Order ID</p>
                    <p className="font-mono font-bold text-[#0F172A]">{order.id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">Date</p>
                    <p className="font-medium text-[#0F172A]">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">Payment</p>
                    <p className="font-medium text-[#0F172A]">{order.paymentMethod}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">Total</p>
                    <p className="font-bold text-[#0F172A] tabular-nums">
                      {formatRupees(order.total)}
                    </p>
                  </div>
                </div>

                <span
                  className={`text-xs font-bold px-3 py-1 rounded-lg ${
                    order.status === 'Delivered'
                      ? 'bg-[#DCFCE7] text-[#16A34A]'
                      : 'bg-[#FFFBEB] text-[#B45309] border border-[#F59E0B]/30'
                  }`}
                >
                  {order.status}
                </span>
              </div>

              <div className="p-4 sm:p-5 space-y-4">
                <div className="space-y-3">
                  {order.items.map((item) => (
                    <div key={item.productId} className="flex items-center gap-3.5">
                      <div className="w-14 h-12 rounded-lg overflow-hidden bg-[#F8FAFC] border border-[#E2E8F0] shrink-0">
                        <ImageWithFallback src={item.image} alt={item.name} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/product/${item.productId}`}
                          className="text-sm font-semibold text-[#0F172A] hover:text-[#2563EB] truncate block"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-[#64748B]">
                          Qty {item.quantity} · {item.packSize}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-[#0F172A] tabular-nums">
                        {formatRupees(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-[#64748B]">
                    Estimated / Delivery Status: <strong className="text-[#0F172A]">{order.estimatedDelivery}</strong>
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => quickReorder(order)}
                      className="h-10 px-4 rounded-xl border border-[#E2E8F0] hover:border-[#2563EB] text-[#0F172A] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>Quick Reorder</span>
                    </button>
                    <Link
                      to={`/track-order?id=${order.id}`}
                      className="h-10 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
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
