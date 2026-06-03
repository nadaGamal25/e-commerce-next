import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useRef } from "react";
import { getWishlist, addToWishlist, removeFromWishlist } from "@/lib/wishlistApi";
import { Product } from "@/types/product";
import { WishlistResponse } from "@/types/cart";

export const wishlistKeys = {
  all: ["wishlist"] as const,
};

// ─── useWishlist ──────────────────────────────────────────────────────────────
// Single source of truth: React Query cache only.
// No Zustand store, no useEffect sync — both were root causes of every bug.
export function useWishlist() {
  return useQuery({
    queryKey: wishlistKeys.all,
    queryFn: getWishlist,
    staleTime: 1000 * 60 * 5,
  });
}

// ─── Helper: extract product IDs from wishlist response ──────────────────────
// GET /api/v1/wishList → returns full Product objects
// POST/DELETE → returns string[] of product IDs
// This normalises both shapes into string[]
function extractIds(data: WishlistResponse["data"]): string[] {
  if (!Array.isArray(data)) return [];
  return data.map((item) => (typeof item === "string" ? item : (item as Product)._id));
}

// ─── useIsInWishlist ──────────────────────────────────────────────────────────
// Read wishlist status directly from React Query cache — no Zustand needed.
export function useIsInWishlist(productId: string): boolean {
  const queryClient = useQueryClient();
  const cached = queryClient.getQueryData<WishlistResponse>(wishlistKeys.all);
  if (!cached?.data) return false;
  return extractIds(cached.data).includes(productId);
}

// ─── useWishlistToggle ────────────────────────────────────────────────────────
// Uses a ref to prevent double-fire in React Strict Mode.
// Optimistic update goes directly into React Query cache.
// No Zustand, no useEffect, no feedback loops.
export function useWishlistToggle() {
  const queryClient = useQueryClient();
  const pendingRef  = useRef(false); // prevent double-click / Strict Mode double-invoke

  const mutation = useMutation({
    mutationFn: ({
      productId,
      shouldRemove,
    }: {
      productId: string;
      shouldRemove: boolean;
    }) => (shouldRemove ? removeFromWishlist(productId) : addToWishlist(productId)),

    onMutate: async ({ productId, shouldRemove }) => {
      // Snapshot for rollback
      await queryClient.cancelQueries({ queryKey: wishlistKeys.all });
      const previous = queryClient.getQueryData<WishlistResponse>(wishlistKeys.all);

      // Optimistically update React Query cache
      queryClient.setQueryData<WishlistResponse>(wishlistKeys.all, (old) => {
        if (!old) return old;
        const ids = extractIds(old.data);
        const newIds = shouldRemove
          ? ids.filter((id) => id !== productId)
          : [...ids, productId];

        // Rebuild data preserving full Product objects where possible
        const oldProducts = Array.isArray(old.data)
          ? (old.data as Product[]).filter((p) => typeof p === "object")
          : [];

        const newData = shouldRemove
          ? oldProducts.filter((p) => p._id !== productId)
          : oldProducts; // on add, server will return the full product on next fetch

        return {
          ...old,
          count: newIds.length,
          data: newData.length > 0 ? newData : (newIds as any),
        };
      });

      return { previous };
    },

    onSuccess: (_data, { shouldRemove }) => {
      // Refetch to get the real server state (full Product objects)
      queryClient.invalidateQueries({ queryKey: wishlistKeys.all });
      toast.success(shouldRemove ? "Removed from wishlist." : "Added to wishlist! ♡");
    },

    onError: (_err, _vars, context: any) => {
      // Roll back optimistic update
      if (context?.previous) {
        queryClient.setQueryData(wishlistKeys.all, context.previous);
      }
      toast.error("Something went wrong. Please try again.");
    },
  });

  const toggle = (productId: string) => {
    if (pendingRef.current) return; // block double-fire
    pendingRef.current = true;
    setTimeout(() => { pendingRef.current = false; }, 1000); // reset after 1s

    const cached = queryClient.getQueryData<WishlistResponse>(wishlistKeys.all);
    const ids     = cached?.data ? extractIds(cached.data) : [];
    const shouldRemove = ids.includes(productId);

    mutation.mutate({ productId, shouldRemove });
  };

  return {
    toggle,
    isPending: mutation.isPending,
  };
}