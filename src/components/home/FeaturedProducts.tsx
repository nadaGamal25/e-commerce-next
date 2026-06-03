"use client";

import Link from "next/link";
import { useProducts } from "@/hooks/useProducts";
import ProductCard from "@/components/product/ProductCard";
import Reveal from "@/components/motion/Reveal";
import ProductCardSkeleton from "../product/ProductCardSkeleton";

export default function FeaturedProducts() {
  const { data, isLoading } = useProducts({ limit: 8, sort: "-sold" });
  const products = data?.data ?? [];

  return (
    <section className="max-w-screen-xl mx-auto px-5 py-20">
      <Reveal>
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-[11px] font-semibold text-[var(--color-accent)] uppercase tracking-[0.15em] mb-2">
              Handpicked for you
            </p>
            <h2 className="font-display text-4xl font-semibold text-[var(--color-text-primary)]">
              Best selling<br />
              <span className="italic">this week.</span>
            </h2>
          </div>
          <Link
            href="/products?sort=-sold"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] transition-colors group mb-1"
          >
            View all
            <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3"/>
            </svg>
          </Link>
        </div>
      </Reveal>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {isLoading
          ? [...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)
          : products.map((product, i) => (
              <Reveal key={product._id} delay={i * 50}>
                {/* ProductCard handles its own useAddToCart + useWishlistToggle internally */}
                <ProductCard product={product} />
              </Reveal>
            ))}
      </div>
    </section>
  );
}
