import { useQuery } from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";
import { getProducts, getProductById, getProductsByCategory } from "@/lib/productApi";
import { ProductsQueryParams } from "@/types/product";

export const productKeys = {
  all: ["products"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  list: (params: ProductsQueryParams) => [...productKeys.lists(), params] as const,
  details: () => [...productKeys.all, "detail"] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
  byCategory: (categoryId: string, params?: ProductsQueryParams) =>
    [...productKeys.all, "category", categoryId, params] as const,
};

export function useProducts(params: ProductsQueryParams = {}) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => getProducts(params),
    staleTime: 1000 * 60 * 5,
  });
}

export function useProductById(id: string) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => getProductById(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 10,
  });
}

export function useProductsByCategory(
  categoryId: string,
  params: ProductsQueryParams = {}
) {
  return useQuery({
    queryKey: productKeys.byCategory(categoryId, params),
    queryFn: () => getProductsByCategory(categoryId, params),
    enabled: !!categoryId,
    staleTime: 1000 * 60 * 5,
  });
}

// ─── useProductSearch ─────────────────────────────────────────────────────────
// FIXED:
// - enabled at length >= 1 (was > 1, missed single-char searches)
// - debounce 400ms via stable useRef timer
// - returns both keyword (display value) and debouncedKeyword (query value)
export function useProductSearch() {
  const [keyword, setKeyword]               = useState("");
  const [debouncedKeyword, setDebounced]    = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSearch = useCallback((value: string) => {
    setKeyword(value);
    if (timerRef.current) clearTimeout(timerRef.current);
    if (!value.trim()) {
      setDebounced(""); // clear immediately on empty
      return;
    }
    timerRef.current = setTimeout(() => setDebounced(value.trim()), 400);
  }, []);

  const query = useQuery({
    queryKey: productKeys.list({ keyword: debouncedKeyword }),
    queryFn: () => getProducts({ keyword: debouncedKeyword }),
    enabled: debouncedKeyword.length >= 1,  // was > 1, now >= 1
    staleTime: 1000 * 60 * 2,
  });

  return { keyword, handleSearch, debouncedKeyword, ...query };
}