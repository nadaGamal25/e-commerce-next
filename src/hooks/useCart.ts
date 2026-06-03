import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useRef } from "react";
import {
  getCart, addToCart, updateCartItem, removeCartItem, clearCart,
} from "@/lib/cartApi";
import { useCartStore } from "@/store/cartStore";

export const cartKeys = {
  all: ["cart"] as const,
};

// ─── useCart ──────────────────────────────────────────────────────────────────
// Returns { data, cart, isLoading, isError } — both data and cart for compatibility.
// cart = data?.data (the actual Cart object)
export function useCart() {
  const { setCart } = useCartStore();

  const query = useQuery({
    queryKey: cartKeys.all,
    queryFn: async () => {
      const result = await getCart();
      if (result?.data) setCart(result.data); // navbar badge
      return result;
    },
    staleTime: 1000 * 60 * 2,
    placeholderData: (prev) => prev,
  });

  return {
    ...query,
    // Convenience alias — every page can use `cart` directly
    cart: query.data?.data ?? null,
  };
}

// ─── useAddToCart ─────────────────────────────────────────────────────────────
// pendingRef prevents double-add from double-click or Strict Mode double-invoke
export function useAddToCart() {
  const queryClient = useQueryClient();
  const pendingRef  = useRef(false);

  return useMutation({
    mutationFn: (productId: string) => {
      if (pendingRef.current) return Promise.resolve(null as any);
      pendingRef.current = true;
      return addToCart({ productId });
    },
    onSuccess: (data) => {
      pendingRef.current = false;
      if (!data) return; // deduplicated call — skip
      queryClient.setQueryData(cartKeys.all, data);
      useCartStore.getState().setCart(data.data);
      toast.success("Added to cart!");
    },
    onError: () => {
      pendingRef.current = false;
      toast.error("Failed to add to cart.");
    },
    onSettled: () => {
      // Always reset after 800ms so rapid-fire adds still work after a pause
      setTimeout(() => { pendingRef.current = false; }, 800);
    },
  });
}

// ─── useUpdateCartItem ────────────────────────────────────────────────────────
export function useUpdateCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, count }: { itemId: string; count: number }) =>
      updateCartItem(itemId, { count }),

    onMutate: async ({ itemId, count }) => {
      await queryClient.cancelQueries({ queryKey: cartKeys.all });
      const previous = queryClient.getQueryData(cartKeys.all);

      queryClient.setQueryData(cartKeys.all, (old: any) => {
        if (!old?.data) return old;
        const products = old.data.products.map((p: any) =>
          p.product._id === itemId ? { ...p, count } : p
        );
        return {
          ...old,
          data: {
            ...old.data,
            products,
            totalCartPrice: products.reduce((s: number, p: any) => s + p.price * p.count, 0),
          },
        };
      });

      return { previous };
    },

    onSuccess: (data) => {
      queryClient.setQueryData(cartKeys.all, data);
      useCartStore.getState().setCart(data.data);
    },

    onError: (_e, _v, context: any) => {
      if (context?.previous) queryClient.setQueryData(cartKeys.all, context.previous);
      toast.error("Failed to update quantity.");
    },
  });
}

// ─── useRemoveCartItem ────────────────────────────────────────────────────────
// Route API: DELETE /api/v1/cart/:productId  (product._id, not cart item _id)
export function useRemoveCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (productId: string) => removeCartItem(productId),

    onMutate: async (productId: string) => {
      await queryClient.cancelQueries({ queryKey: cartKeys.all });
      const previous = queryClient.getQueryData(cartKeys.all);

      queryClient.setQueryData(cartKeys.all, (old: any) => {
        if (!old?.data) return old;
        const products = old.data.products.filter(
          (p: any) => p.product._id !== productId
        );
        const updated = {
          ...old,
          numOfCartItems: products.length,
          data: {
            ...old.data,
            products,
            totalCartPrice: products.reduce((s: number, p: any) => s + p.price * p.count, 0),
          },
        };
        useCartStore.getState().setCart(updated.data);
        return updated;
      });

      return { previous };
    },

    onSuccess: (data) => {
      queryClient.setQueryData(cartKeys.all, data);
      useCartStore.getState().setCart(data.data);
      toast.success("Item removed.");
    },

    onError: (_e, _v, context: any) => {
      if (context?.previous) {
        queryClient.setQueryData(cartKeys.all, context.previous);
        const prev = context.previous as any;
        if (prev?.data) useCartStore.getState().setCart(prev.data);
      }
      toast.error("Failed to remove item.");
    },
  });
}

// ─── useClearCart ─────────────────────────────────────────────────────────────
export function useClearCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: clearCart,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: cartKeys.all });
      useCartStore.getState().clearCart();
      toast.success("Cart cleared.");
    },
    onError: () => toast.error("Failed to clear cart."),
  });
}