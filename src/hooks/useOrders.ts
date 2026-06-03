import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getUserOrders, createCashOrder, createCheckoutSession } from "@/lib/ordersApi";
import { useAuthStore } from "@/store/authStore";
import { useClearCart } from "@/hooks/useCart";
import { CashOrderPayload } from "@/types/cart";

export const orderKeys = {
  all: ["orders"] as const,
};

// ─── useUserOrders ────────────────────────────────────────────────────────────
// FIXED: removed userId from query key and API call.
// Route API uses the JWT token to identify the user — no userId in URL needed.
// staleTime: 0 so orders always refetch when the page is visited (catches
// Stripe redirect returns and new orders placed in the same session).
export function useUserOrders() {
  const { isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: orderKeys.all,
    queryFn: getUserOrders,
    enabled: isAuthenticated,
    staleTime: 0, // always refetch — orders must be fresh after payment
    gcTime: 1000 * 60 * 5,
  });
}

// ─── usePlaceCashOrder ────────────────────────────────────────────────────────
export function usePlaceCashOrder() {
  const router      = useRouter();
  const queryClient = useQueryClient();
  const { mutate: clearCart } = useClearCart();

  return useMutation({
    mutationFn: ({
      cartId,
      payload,
    }: {
      cartId: string;
      payload: CashOrderPayload;
    }) => createCashOrder(cartId, payload),

    onSuccess: (data) => {
      // Invalidate orders so the orders page refetches immediately
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
      clearCart();
      toast.success("Order placed successfully!");
      router.push("/allorders");
    },

    onError: (error: any) => {
      const msg =
        error?.response?.data?.message ?? "Failed to place order. Please try again.";
      toast.error(msg);
    },
  });
}

// ─── usePlaceOnlineOrder (Stripe) ─────────────────────────────────────────────
export function usePlaceOnlineOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      cartId,
      payload,
    }: {
      cartId: string;
      payload: CashOrderPayload;
    }) => createCheckoutSession(cartId, payload),

    onSuccess: (data) => {
      // Invalidate orders before redirect so they load fresh on return
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
      // Redirect to Stripe hosted checkout
      window.location.href = data.session.url;
    },

    onError: (error: any) => {
      const msg =
        error?.response?.data?.message ?? "Failed to start payment. Please try again.";
      toast.error(msg);
    },
  });
}