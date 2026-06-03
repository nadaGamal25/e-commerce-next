"use client";

import Link from "next/link";
import { useUserOrders } from "@/hooks/useOrders";
import { Order } from "@/types/cart";
import Breadcrumb from "@/components/ui/Breadcrumb";
import EmptyState from "@/components/ui/EmptyState";
import Reveal from "@/components/motion/Reveal";

const ORDERS_EMPTY_ICON = (
  <svg className="w-9 h-9 text-[var(--color-text-muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
  </svg>
);

function StatusBadge({ isPaid, isDelivered }: { isPaid: boolean; isDelivered: boolean }) {
  if (isDelivered) return (
    <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-[var(--color-accent-dim)] text-[var(--color-accent)] border border-[var(--color-accent)]/20">
      <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)]"/> Delivered
    </span>
  );
  if (isPaid) return (
    <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
      <span className="w-1.5 h-1.5 rounded-full bg-blue-400"/> Paid · Processing
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"/> Pending Payment
    </span>
  );
}

function OrderCard({ order, index }: { order: Order; index: number }) {
  const date = new Date(order.createdAt).toLocaleDateString("en-EG", {
    year: "numeric", month: "short", day: "numeric",
  });

  return (
    <Reveal delay={index * 60}>
      <div>
        <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-5 hover:border-[var(--color-border-mid)] transition-all duration-200 group card-hover">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <p className="text-xs text-[var(--color-text-muted)] font-mono">
                #{order._id.slice(-8).toUpperCase()}
              </p>
              <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{date}</p>
            </div>
            <StatusBadge isPaid={order.isPaid} isDelivered={order.isDelivered}/>
          </div>

          <div className="space-y-1.5 mb-4">
            {order.cartItems.slice(0, 2).map((item) => (
              <div key={item._id} className="flex justify-between text-xs">
                <span className="text-[var(--color-text-secondary)] line-clamp-1 flex-1 pr-4">
                  {item.product.title}
                </span>
                <span className="text-[var(--color-text-muted)] flex-shrink-0">× {item.count}</span>
              </div>
            ))}
            {order.cartItems.length > 2 && (
              <p className="text-xs text-[var(--color-text-muted)]">
                +{order.cartItems.length - 2} more items
              </p>
            )}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[var(--color-border)]">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--color-text-muted)]">
                {order.paymentMethodType === "cash" ? "💵 Cash" : "💳 Card"}
              </span>
              <span className="text-[var(--color-text-muted)]">·</span>
              <span className="text-xs text-[var(--color-text-muted)]">
                {order.cartItems.length} {order.cartItems.length === 1 ? "item" : "items"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                EGP {order.totalOrderPrice.toLocaleString()}
              </span>
              <svg
                className="w-4 h-4 text-[var(--color-text-muted)] group-hover:text-[var(--color-text-secondary)] group-hover:translate-x-0.5 transition-all"
                fill="none" viewBox="0 0 24 24" stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export default function OrdersPage() {
  // useUserOrders now calls GET /api/v1/orders (no userId in URL)
  // staleTime: 0 so this always refetches — catches Stripe redirect returns
  const { data, isLoading, isError, isFetching } = useUserOrders();
  const orders = data?.data ?? [];

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text-primary)]">
      <div className="max-w-screen-lg mx-auto px-5 py-8">

        <Reveal>
          <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Orders" }]}/>
          <div className="flex items-center justify-between mt-1 mb-8">
            <h1 className="font-display text-3xl font-semibold text-[var(--color-text-primary)]">
              My Orders
              {orders.length > 0 && (
                <span className="ml-3 text-base font-normal text-[var(--color-text-muted)]">
                  ({orders.length})
                </span>
              )}
            </h1>
            {isFetching && !isLoading && (
              <svg className="w-4 h-4 animate-spin text-[var(--color-accent)]" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
            )}
          </div>
        </Reveal>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-44 rounded-2xl skeleton border border-[var(--color-border)]"/>
            ))}
          </div>
        ) : isError ? (
          <p className="text-[var(--color-text-secondary)] text-sm text-center py-20">
            Failed to load orders. Please refresh the page.
          </p>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={ORDERS_EMPTY_ICON}
            title="No orders yet"
            description="Your completed orders will appear here."
            actionLabel="Start Shopping"
            actionHref="/products"
          />
        ) : (
          <div className="space-y-4">
            {orders.map((order, i) => (
              <OrderCard key={order._id} order={order} index={i}/>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
