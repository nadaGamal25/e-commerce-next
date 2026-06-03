"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useProductSearch } from "@/hooks/useProducts";

interface SearchBarProps {
  /**
   * navigateOnSubmit (default true):
   *   true  → pressing Enter navigates to /products?keyword=...
   *           Used in Navbar.
   *   false → typing updates the URL param in-place (debounced).
   *           Used on the Products page to filter the grid live.
   */
  navigateOnSubmit?: boolean;
  className?: string;
}

export default function SearchBar({
  navigateOnSubmit = true,
  className = "",
}: SearchBarProps) {
  const router      = useRouter();
  const pathname    = usePathname();
  const searchParams = useSearchParams();

  const { keyword, handleSearch, data, isLoading, isFetching } = useProductSearch();
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // URL-update timer for inline mode (navigateOnSubmit=false)
  const urlTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleChange = (value: string) => {
    handleSearch(value);         // update local debounced state for dropdown
    setIsOpen(true);

    // In inline mode — also update the URL so the product grid reacts
    if (!navigateOnSubmit) {
      if (urlTimerRef.current) clearTimeout(urlTimerRef.current);
      urlTimerRef.current = setTimeout(() => {
        const params = new URLSearchParams(searchParams.toString());
        if (value.trim()) {
          params.set("keyword", value.trim());
        } else {
          params.delete("keyword");
        }
        params.delete("category"); // clear category filter when searching
        router.push(`${pathname}?${params.toString()}`, { scroll: false });
      }, 400);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && keyword.trim()) {
      setIsOpen(false);
      if (navigateOnSubmit) {
        router.push(`/products?keyword=${encodeURIComponent(keyword.trim())}`);
      } else {
        // Immediate URL update on Enter in inline mode
        const params = new URLSearchParams(searchParams.toString());
        params.set("keyword", keyword.trim());
        router.push(`${pathname}?${params.toString()}`, { scroll: false });
      }
    }
    if (e.key === "Escape") setIsOpen(false);
  };

  const handleClear = () => {
    handleSearch("");
    setIsOpen(false);
    if (!navigateOnSubmit) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("keyword");
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    }
  };

  const showDropdown = isOpen && keyword.trim().length >= 1;
  const results      = data?.data?.slice(0, 6) ?? [];
  const isPending    = (isLoading || isFetching) && keyword.trim().length >= 1;

  return (
    <div ref={wrapperRef} className={`relative w-full max-w-md ${className}`}>
      {/* Input */}
      <div className="relative">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)] pointer-events-none"
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
        </svg>

        <input
          type="search"
          placeholder="Search products…"
          value={keyword}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => keyword.trim().length >= 1 && setIsOpen(true)}
          onKeyDown={handleKeyDown}
          className="w-full bg-[var(--color-bg-raised)] border border-[var(--color-border)] rounded-xl pl-10 pr-10 py-2.5 text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)]/20 transition-all"
        />

        {/* Right icon */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          {isPending ? (
            <svg className="w-4 h-4 text-[var(--color-accent)] animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
            </svg>
          ) : keyword.length > 0 ? (
            <button
              onClick={handleClear}
              className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
              aria-label="Clear search"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          ) : null}
        </div>
      </div>

      {/* Dropdown */}
      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[var(--color-bg-raised)] border border-[var(--color-border-mid)] rounded-xl shadow-2xl shadow-black/60 overflow-hidden z-[100]">
          {results.length === 0 && !isPending ? (
            <p className="px-4 py-6 text-sm text-[var(--color-text-muted)] text-center">
              No results for &ldquo;{keyword}&rdquo;
            </p>
          ) : (
            <>
              <ul>
                {results.map((product) => (
                  <li key={product._id}>
                    <Link
                      href={`/products/${product._id}`}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--color-bg-card)] transition-colors"
                    >
                      <div className="relative w-10 h-10 flex-shrink-0 rounded-lg overflow-hidden bg-[var(--color-bg-card)]">
                        <Image
                          src={product.imageCover}
                          alt={product.title}
                          fill sizes="40px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-[var(--color-text-primary)] truncate">{product.title}</p>
                        <p className="text-xs text-[var(--color-text-muted)]">
                          EGP {(product.priceAfterDiscount ?? product.price).toLocaleString()}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>

              {(data?.results ?? 0) > 6 && (
                <div className="border-t border-[var(--color-border)]">
                  <Link
                    href={`/products?keyword=${encodeURIComponent(keyword)}`}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center px-4 py-3 text-sm text-[var(--color-accent)] hover:bg-[var(--color-bg-card)] transition-colors"
                  >
                    See all {data?.results} results →
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
