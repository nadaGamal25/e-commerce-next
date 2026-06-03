"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useCategories } from "@/hooks/useCategories";
import { useProducts } from "@/hooks/useProducts";
import ProductCard from "@/components/product/ProductCard";
import { ProductGridSkeleton } from "@/components/product/ProductCardSkeleton";
import SearchBar from "@/components/search/SearchBar";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Reveal from "@/components/motion/Reveal";
import { ProductsQueryParams } from "@/types/product";

const SORT_OPTIONS = [
  { label: "Newest",       value: "-createdAt" },
  { label: "Price: Low",   value: "price" },
  { label: "Price: High",  value: "-price" },
  { label: "Top Rated",    value: "-ratingsAverage" },
  { label: "Best Selling", value: "-sold" },
];

export default function ProductsClientPage() {
  const searchParams = useSearchParams();
  const router       = useRouter();
  const pathname     = usePathname();

  const urlKeyword  = searchParams.get("keyword")  ?? undefined;
  const urlCategory = searchParams.get("category") ?? undefined;

  const [sort, setSort] = useState("-createdAt");
  const [page, setPage] = useState(1);

  useEffect(() => { setPage(1); }, [urlKeyword, urlCategory]);

  const params: ProductsQueryParams = {
    page, limit: 12, sort,
    ...(urlKeyword  && { keyword: urlKeyword }),
    ...(urlCategory && { category: urlCategory }),
  };

  const { data, isLoading, isError } = useProducts(params);
  const { data: catData }            = useCategories();

  const categories = catData?.data ?? [];
  const products   = data?.data ?? [];
  const totalPages = data?.metadata?.numberOfPages ?? 1;

  const setCategory = (id: string | null) => {
    const p = new URLSearchParams(searchParams.toString());
    if (id) p.set("category", id); else p.delete("category");
    p.delete("keyword");
    router.push(`${pathname}?${p.toString()}`);
  };

  const activeCategory = categories.find((c) => c._id === urlCategory);

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text-primary)]">
      <div className="max-w-screen-xl mx-auto px-5 py-8">

        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
            <div>
              <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Products" }]} />
              <h1 className="font-display text-3xl font-semibold text-[var(--color-text-primary)] mt-1">
                {urlKeyword
                  ? <>Results for <span className="italic text-[var(--color-accent)]">&ldquo;{urlKeyword}&rdquo;</span></>
                  : activeCategory ? activeCategory.name : "All Products"}
              </h1>
              {!isLoading && (
                <p className="text-sm text-[var(--color-text-muted)] mt-1">
                  {data?.results ?? 0} products found
                </p>
              )}
            </div>
            <Suspense fallback={null}>
              <SearchBar navigateOnSubmit className="sm:w-72 flex-shrink-0" />
            </Suspense>
          </div>
        </Reveal>

        <div className="flex gap-8">
          {/* Sidebar */}
          <aside className="hidden lg:block w-52 flex-shrink-0">
            <Reveal direction="left">
              <h2 className="text-[10px] font-semibold text-[var(--color-text-muted)] uppercase tracking-[0.15em] mb-4">
                Categories
              </h2>
              <ul className="space-y-0.5">
                <li>
                  <button
                    onClick={() => setCategory(null)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      !urlCategory
                        ? "bg-[var(--color-accent-dim)] text-[var(--color-accent)] font-medium"
                        : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-raised)]"
                    }`}
                  >
                    All Categories
                  </button>
                </li>
                {categories.map((cat) => (
                  <li key={cat._id}>
                    <button
                      onClick={() => setCategory(cat._id)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                        urlCategory === cat._id
                          ? "bg-[var(--color-accent-dim)] text-[var(--color-accent)] font-medium"
                          : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-raised)]"
                      }`}
                    >
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </Reveal>
          </aside>

          {/* Grid */}
          <main className="flex-1 min-w-0">
            <Reveal>
              <div className="flex items-center justify-between mb-5">
                <p className="text-xs text-[var(--color-text-muted)]">
                  Page {page} of {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider">Sort</span>
                  <select
                    value={sort}
                    onChange={(e) => { setSort(e.target.value); setPage(1); }}
                    className="bg-[var(--color-bg-raised)] border border-[var(--color-border)] text-[var(--color-text-secondary)] text-sm rounded-lg px-3 py-1.5 outline-none focus:border-[var(--color-accent)] cursor-pointer"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </Reveal>

            {isLoading ? (
              <ProductGridSkeleton count={12} />
            ) : isError ? (
              <div className="flex flex-col items-center py-20 text-center">
                <p className="text-[var(--color-text-muted)] text-sm">Failed to load products.</p>
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center py-24 text-center gap-3">
                <svg className="w-14 h-14 text-[var(--color-text-muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                </svg>
                <p className="text-[var(--color-text-secondary)]">No products found</p>
                <button onClick={() => router.push("/products")} className="text-sm text-[var(--color-accent)] hover:underline">
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {products.map((product, i) => (
                  <Reveal key={product._id} delay={i * 40}>
                    {/* No props — ProductCard is self-contained */}
                    <ProductCard product={product} />
                  </Reveal>
                ))}
              </div>
            )}

            {/* Pagination */}
            {!isLoading && totalPages > 1 && (
              <Reveal>
                <div className="flex items-center justify-center gap-2 mt-12">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="w-9 h-9 flex items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-mid)] hover:text-[var(--color-text-primary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
                    </svg>
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                    .reduce<(number | "...")[]>((acc, p, idx, arr) => {
                      if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push("...");
                      acc.push(p);
                      return acc;
                    }, [])
                    .map((p, i) =>
                      p === "..." ? (
                        <span key={`e-${i}`} className="w-9 h-9 flex items-center justify-center text-[var(--color-text-muted)]">…</span>
                      ) : (
                        <button
                          key={p}
                          onClick={() => setPage(p as number)}
                          className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                            page === p
                              ? "bg-[var(--color-accent)] text-zinc-950"
                              : "border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-mid)] hover:text-[var(--color-text-primary)]"
                          }`}
                        >
                          {p}
                        </button>
                      )
                    )}

                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="w-9 h-9 flex items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-mid)] hover:text-[var(--color-text-primary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
                    </svg>
                  </button>
                </div>
              </Reveal>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
