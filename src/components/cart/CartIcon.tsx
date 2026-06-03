"use client";

import Link from "next/link";
import { useCartStore } from "@/store/cartStore";

export default function CartIcon() {
  const { itemCount } = useCartStore();

  return (
    <Link
      href="/cart"
      className="relative inline-flex items-center justify-center w-9 h-9 text-zinc-400 hover:text-white transition-colors"
      aria-label={`Cart (${itemCount} items)`}
    >
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.75}
          d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
        />
      </svg>

      {itemCount > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-emerald-500 text-zinc-950 text-[10px] font-bold rounded-full flex items-center justify-center px-1 tabular-nums leading-none">
          {itemCount > 99 ? "99+" : itemCount}
        </span>
      )}
    </Link>
  );
}
