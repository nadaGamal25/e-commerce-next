"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCategories } from "@/hooks/useCategories";
import { Category } from "@/types/product";
import Reveal from "@/components/motion/Reveal";

function CategoryTile({ category, index }: { category: Category; index: number }) {
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  return (
    <Reveal delay={index * 60}>
      <Link
        href={`/categories/${category._id}`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="group relative block rounded-2xl overflow-hidden border border-[var(--color-border)] card-hover"
        style={{ aspectRatio: "4/5" }}
      >
        {/* Image */}
        {!imgError ? (
          <Image
            src={category.image}
            alt={category.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover transition-transform duration-700 group-hover:scale-110"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="absolute inset-0 bg-[var(--color-bg-raised)] flex items-center justify-center">
            <svg className="w-10 h-10 text-[var(--color-text-muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01" />
            </svg>
          </div>
        )}

        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/30 to-transparent transition-opacity duration-300 group-hover:opacity-90" />

        {/* Accent line — slides in on hover */}
        <div
          className="absolute bottom-0 left-0 h-[2px] bg-[var(--color-accent)] transition-all duration-500 ease-out-expo"
          style={{ width: hovered ? "100%" : "0%" }}
        />

        {/* Label */}
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <p className="text-[10px] font-semibold text-[var(--color-text-muted)] uppercase tracking-[0.15em] mb-1 transition-colors duration-300 group-hover:text-[var(--color-accent)]">
            Category
          </p>
          <h3 className="font-display text-lg font-semibold text-[var(--color-text-primary)] leading-tight">
            {category.name}
          </h3>
          <p
            className="mt-2 text-xs text-[var(--color-text-secondary)] flex items-center gap-1 transition-all duration-300"
            style={{ opacity: hovered ? 1 : 0, transform: hovered ? "translateY(0)" : "translateY(6px)" }}
          >
            Browse all
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </p>
        </div>
      </Link>
    </Reveal>
  );
}

export default function FeaturedCategories() {
  const { data, isLoading } = useCategories();
  const categories = data?.data.slice(0, 6) ?? [];

  return (
    <section className="max-w-screen-xl mx-auto px-5 py-20">
      {/* Section header */}
      <Reveal>
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-[11px] font-semibold text-[var(--color-accent)] uppercase tracking-[0.15em] mb-2">
              Browse by category
            </p>
            <h2 className="font-display text-4xl font-semibold text-[var(--color-text-primary)]">
              What are you<br />
              <span className="italic">looking for?</span>
            </h2>
          </div>
          <Link
            href="/categories"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] transition-colors group mb-1"
          >
            All categories
            <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </Reveal>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="rounded-2xl skeleton" style={{ aspectRatio: "4/5" }} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((cat, i) => (
            <CategoryTile key={cat._id} category={cat} index={i} />
          ))}
        </div>
      )}
    </section>
  );
}
