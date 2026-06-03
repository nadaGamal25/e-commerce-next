"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCart } from "@/hooks/useCart";
import { usePlaceCashOrder, usePlaceOnlineOrder } from "@/hooks/useOrders";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Reveal from "@/components/motion/Reveal";
import Link from "next/link";

const checkoutSchema = z.object({
  details: z.string().min(10, "Please enter a detailed address (min 10 characters)"),
  phone: z.string().regex(/^01[0125][0-9]{8}$/, "Enter a valid Egyptian phone number"),
  city: z.string().min(2, "Please enter your city"),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;
type PaymentMethod = "cash" | "card";

export default function CheckoutPage() {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");

  // cart = the Cart object directly (cart._id, cart.products, cart.totalCartPrice)
  const { cart, isLoading: cartLoading } = useCart();

  const { mutate: placeCashOrder,   isPending: isCashPending    } = usePlaceCashOrder();
  const { mutate: placeOnlineOrder, isPending: isOnlinePending  } = usePlaceOnlineOrder();
  const isSubmitting = isCashPending || isOnlinePending;

  const { register, handleSubmit, formState: { errors } } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
  });

  const onSubmit = (formData: CheckoutFormData) => {
    // Guard: cart must exist and have an _id
    if (!cart?._id) {
      return;
    }
    const payload = { shippingAddress: formData };
    if (paymentMethod === "cash") {
      placeCashOrder({ cartId: cart._id, payload });
    } else {
      placeOnlineOrder({ cartId: cart._id, payload });
    }
  };

  if (cartLoading) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center">
        <svg className="w-6 h-6 animate-spin text-[var(--color-accent)]" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
        </svg>
      </div>
    );
  }

  // If cart is empty redirect to cart
  if (!cart || cart.products.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex flex-col items-center justify-center gap-4">
        <p className="text-[var(--color-text-secondary)]">Your cart is empty.</p>
        <Link
          href="/products"
          className="bg-[var(--color-accent)] text-zinc-950 font-semibold text-sm px-6 py-3 rounded-xl hover:opacity-90 transition-all"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const subtotal   = cart.totalCartPrice;
  const discounted = cart.totalCartPriceAfterDiscount;
  const orderTotal = discounted ?? subtotal;

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text-primary)]">
      <div className="max-w-screen-lg mx-auto px-5 py-8">

        <Reveal>
          <Breadcrumb items={[
            { label: "Home",  href: "/" },
            { label: "Cart",  href: "/cart" },
            { label: "Checkout" },
          ]} />
          <h1 className="font-display text-3xl font-semibold text-[var(--color-text-primary)] mt-1 mb-8">
            Checkout
          </h1>
        </Reveal>

        <div className="flex flex-col lg:flex-row gap-8">

          {/* ── Form ──────────────────────────────────────────────── */}
          <form onSubmit={handleSubmit(onSubmit)} className="flex-1 space-y-6" noValidate>

            {/* Step 1 — Address */}
            <Reveal>
              <section className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6">
                <h2 className="text-base font-semibold text-[var(--color-text-primary)] mb-5 flex items-center gap-2">
                  <span className="w-6 h-6 bg-[var(--color-accent-dim)] text-[var(--color-accent)] rounded-full text-xs flex items-center justify-center font-bold">
                    1
                  </span>
                  Shipping Address
                </h2>

                <div className="space-y-4">
                  {/* Details */}
                  <div>
                    <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-2 uppercase tracking-wide">
                      Street Address & Details
                    </label>
                    <textarea
                      rows={3}
                      placeholder="e.g. 12 El-Tahrir St, Apt 4B, near the post office…"
                      className={`w-full bg-[var(--color-bg-raised)] border rounded-xl px-4 py-3 text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] outline-none resize-none transition-all focus:ring-1 focus:ring-[var(--color-accent)] focus:border-[var(--color-accent)] ${
                        errors.details
                          ? "border-red-500/60"
                          : "border-[var(--color-border)] hover:border-[var(--color-border-mid)]"
                      }`}
                      {...register("details")}
                    />
                    {errors.details && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.details.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* City */}
                    <div>
                      <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-2 uppercase tracking-wide">
                        City
                      </label>
                      <input
                        type="text"
                        placeholder="Cairo"
                        className={`w-full bg-[var(--color-bg-raised)] border rounded-xl px-4 py-3 text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] outline-none transition-all focus:ring-1 focus:ring-[var(--color-accent)] focus:border-[var(--color-accent)] ${
                          errors.city
                            ? "border-red-500/60"
                            : "border-[var(--color-border)] hover:border-[var(--color-border-mid)]"
                        }`}
                        {...register("city")}
                      />
                      {errors.city && (
                        <p className="mt-1.5 text-xs text-red-400">{errors.city.message}</p>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-2 uppercase tracking-wide">
                        Phone
                      </label>
                      <input
                        type="tel"
                        placeholder="01xxxxxxxxx"
                        className={`w-full bg-[var(--color-bg-raised)] border rounded-xl px-4 py-3 text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] outline-none transition-all focus:ring-1 focus:ring-[var(--color-accent)] focus:border-[var(--color-accent)] ${
                          errors.phone
                            ? "border-red-500/60"
                            : "border-[var(--color-border)] hover:border-[var(--color-border-mid)]"
                        }`}
                        {...register("phone")}
                      />
                      {errors.phone && (
                        <p className="mt-1.5 text-xs text-red-400">{errors.phone.message}</p>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            </Reveal>

            {/* Step 2 — Payment */}
            <Reveal delay={60}>
              <section className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-6">
                <h2 className="text-base font-semibold text-[var(--color-text-primary)] mb-5 flex items-center gap-2">
                  <span className="w-6 h-6 bg-[var(--color-accent-dim)] text-[var(--color-accent)] rounded-full text-xs flex items-center justify-center font-bold">
                    2
                  </span>
                  Payment Method
                </h2>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: "cash", emoji: "💵", title: "Cash on Delivery", sub: "Pay when you receive" },
                    { id: "card", emoji: "💳", title: "Credit / Debit Card", sub: "Powered by Stripe" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id as PaymentMethod)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        paymentMethod === opt.id
                          ? "border-[var(--color-accent)] bg-[var(--color-accent-dim)]"
                          : "border-[var(--color-border)] hover:border-[var(--color-border-mid)]"
                      }`}
                    >
                      <div className="text-xl mb-2">{opt.emoji}</div>
                      <p className="text-sm font-medium text-[var(--color-text-primary)]">{opt.title}</p>
                      <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{opt.sub}</p>
                      {paymentMethod === opt.id && (
                        <div className="mt-2 w-4 h-4 rounded-full bg-[var(--color-accent)] flex items-center justify-center">
                          <svg className="w-2.5 h-2.5 text-zinc-950" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/>
                          </svg>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </section>
            </Reveal>

            {/* Submit */}
            <Reveal delay={120}>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[var(--color-accent)] hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-950 font-bold text-sm rounded-xl py-4 transition-all active:scale-[0.99]"
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                    </svg>
                    {paymentMethod === "cash" ? "Placing Order…" : "Redirecting to Stripe…"}
                  </span>
                ) : paymentMethod === "cash" ? (
                  "Place Order"
                ) : (
                  "Pay with Card →"
                )}
              </button>
            </Reveal>
          </form>

          {/* ── Order summary ──────────────────────────────────────── */}
          <Reveal direction="right" delay={80} className="lg:w-72 flex-shrink-0">
            <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl p-5 sticky top-6">
              <h2 className="text-sm font-semibold text-[var(--color-text-secondary)] mb-4">
                Your Order
              </h2>

              {cart.products.map((item) => (
                <div
                  key={item._id}
                  className="flex justify-between items-start py-2.5 border-b border-[var(--color-border)] last:border-0"
                >
                  <div className="flex-1 min-w-0 pr-3">
                    <p className="text-xs text-[var(--color-text-secondary)] line-clamp-1">
                      {item.product.title}
                    </p>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">× {item.count}</p>
                  </div>
                  <p className="text-xs font-medium text-[var(--color-text-primary)] flex-shrink-0 tabular-nums">
                    EGP {(item.price * item.count).toLocaleString()}
                  </p>
                </div>
              ))}

              <div className="pt-3 space-y-2 text-sm">
                {discounted && discounted < subtotal && (
                  <div className="flex justify-between text-[var(--color-accent)]">
                    <span>Discount</span>
                    <span>− EGP {(subtotal - discounted).toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-[var(--color-text-muted)]">
                  <span>Shipping</span>
                  <span className="text-[var(--color-accent)] font-medium">Free</span>
                </div>
                <div className="flex justify-between font-semibold text-base pt-2 border-t border-[var(--color-border)]">
                  <span className="text-[var(--color-text-secondary)]">Total</span>
                  <span className="text-[var(--color-text-primary)] tabular-nums">
                    EGP {orderTotal.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
