import { create } from "zustand";
import { Cart, CartProduct } from "@/types/cart";

interface CartStore {
  // State
  cart: Cart | null;
  itemCount: number;
  isLoading: boolean;

  // Actions — called after API responds to keep UI in sync
  setCart: (cart: Cart) => void;
  clearCart: () => void;
  setLoading: (loading: boolean) => void;

  // Optimistic helpers — update UI instantly before server confirms
  optimisticRemove: (itemId: string) => void;
  optimisticUpdateCount: (itemId: string, count: number) => void;
}

export const useCartStore = create<CartStore>((set, get) => ({
  cart: null,
  itemCount: 0,
  isLoading: false,

  setCart: (cart) =>
    set({
      cart,
      itemCount: cart.products.reduce((sum, item) => sum + item.count, 0),
    }),

  clearCart: () => set({ cart: null, itemCount: 0 }),

  setLoading: (loading) => set({ isLoading: loading }),

  optimisticRemove: (itemId) => {
    const current = get().cart;
    if (!current) return;

    const updated: Cart = {
      ...current,
      products: current.products.filter((p) => p._id !== itemId),
      totalCartPrice: current.products
        .filter((p) => p._id !== itemId)
        .reduce((sum, p) => sum + p.price * p.count, 0),
    };
    set({
      cart: updated,
      itemCount: updated.products.reduce((sum, p) => sum + p.count, 0),
    });
  },

  optimisticUpdateCount: (itemId, count) => {
    const current = get().cart;
    if (!current) return;

    const updatedProducts = current.products.map((p): CartProduct =>
      p._id === itemId ? { ...p, count } : p
    );
    const updated: Cart = {
      ...current,
      products: updatedProducts,
      totalCartPrice: updatedProducts.reduce((sum, p) => sum + p.price * p.count, 0),
    };
    set({
      cart: updated,
      itemCount: updatedProducts.reduce((sum, p) => sum + p.count, 0),
    });
  },
}));