"use client";

import Link from "next/link";
import { Cart } from "@/types/cart";
import { useClearCart } from "@/hooks/useCart";

interface CartSummaryProps {
  cart: Cart;
}

export default function CartSummary({ cart }: CartSummaryProps) {
  const { mutate: clearCart, isPending: isClearing } = useClearCart();

  const subtotal = cart.totalCartPrice;
  const discounted = cart.totalCartPriceAfterDiscount;
  const shipping = 0; // Free shipping
  const total = discounted ?? subtotal;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sticky top-6">
      <h2 className="text-base font-semibold text-white mb-5">Order Summary</h2>

      <div className="space-y-3 text-sm">
        <div className="flex justify-between text-zinc-400">
          <span>Subtotal ({cart.products.length} items)</span>
          <span className="text-zinc-200">EGP {subtotal.toLocaleString()}</span>
        </div>

        {discounted && discounted < subtotal && (
          <div className="flex justify-between text-emerald-400">
            <span>Discount applied</span>
            <span>− EGP {(subtotal - discounted).toLocaleString()}</span>
          </div>
        )}

        <div className="flex justify-between text-zinc-400">
          <span>Shipping</span>
          <span className="text-emerald-400 font-medium">Free</span>
        </div>

        <div className="border-t border-zinc-800 pt-3 flex justify-between font-semibold text-base">
          <span className="text-zinc-200">Total</span>
          <span className="text-white">EGP {total.toLocaleString()}</span>
        </div>
      </div>

      {/* Checkout CTA */}
      <Link
        href="/checkout"
        className="mt-6 flex items-center justify-center w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm rounded-xl py-3.5 transition-all active:scale-[0.98]"
      >
        Proceed to Checkout →
      </Link>

      {/* Clear cart */}
      <button
        onClick={() => clearCart()}
        disabled={isClearing}
        className="mt-3 w-full text-xs text-zinc-600 hover:text-red-400 transition-colors py-1.5 disabled:opacity-40"
      >
        {isClearing ? "Clearing…" : "Clear cart"}
      </button>

      {/* Security badge */}
      <div className="mt-5 flex items-center justify-center gap-1.5 text-xs text-zinc-600">
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
        Secure checkout
      </div>
    </div>
  );
}
