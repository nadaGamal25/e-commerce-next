"use client";

import Link from "next/link";
import { useCart } from "@/hooks/useCart";
import CartItem from "@/components/cart/CartItem";
import CartSummary from "@/components/cart/CartSummary";
import Breadcrumb from "@/components/ui/Breadcrumb";
import EmptyState from "@/components/ui/EmptyState";
import Reveal from "@/components/motion/Reveal";

function CartSkeleton() {
  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="flex-1 space-y-1">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex gap-4 py-5 border-b border-[var(--color-border)]">
            <div className="w-20 h-20 rounded-xl skeleton flex-shrink-0" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-4 rounded skeleton w-3/4" />
              <div className="h-3 rounded skeleton w-1/4" />
              <div className="h-8 rounded skeleton w-28 mt-3" />
            </div>
          </div>
        ))}
      </div>
      <div className="lg:w-80 h-64 rounded-2xl skeleton" />
    </div>
  );
}

const CART_EMPTY_ICON = (
  <svg className="w-9 h-9 text-[var(--color-text-muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
      d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);

export default function CartPage() {
  // Read cart directly from React Query — NOT from Zustand
  // Zustand cartStore is only for the navbar badge
  const { data, isLoading, isError } = useCart();
  const cart = data?.data;

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text-primary)]">
      <div className="max-w-screen-xl mx-auto px-5 py-8">

        <Reveal>
          <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Cart" }]} />
          <h1 className="font-display text-3xl font-semibold text-[var(--color-text-primary)] mt-1 mb-8">
            Your Cart
            {cart && cart.products.length > 0 && (
              <span className="ml-3 text-base font-normal text-[var(--color-text-muted)]">
                ({cart.products.length} {cart.products.length === 1 ? "item" : "items"})
              </span>
            )}
          </h1>
        </Reveal>

        {isLoading ? (
          <CartSkeleton />
        ) : isError ? (
          <div className="text-center py-24">
            <p className="text-[var(--color-text-secondary)] text-sm">
              Failed to load your cart. Please try again.
            </p>
          </div>
        ) : !cart || cart.products.length === 0 ? (
          <EmptyState
            icon={CART_EMPTY_ICON}
            title="Your cart is empty"
            description="Add some products and they'll show up here."
            actionLabel="Browse Products"
            actionHref="/products"
          />
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Items */}
            <div className="flex-1 min-w-0">
              {cart.products.map((item, i) => (
                <Reveal key={item._id} delay={i * 40}>
                  <CartItem item={item} />
                </Reveal>
              ))}
              <Reveal>
                <div className="mt-5">
                  <Link
                    href="/products"
                    className="inline-flex items-center gap-1.5 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
                    </svg>
                    Continue shopping
                  </Link>
                </div>
              </Reveal>
            </div>

            {/* Summary */}
            <Reveal direction="right" delay={100} className="lg:w-80 flex-shrink-0">
              <CartSummary cart={cart} />
            </Reveal>
          </div>
        )}
      </div>
    </div>
  );
}
