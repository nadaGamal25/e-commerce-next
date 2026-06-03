import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface WishlistStore {
  wishlistIds: string[]; // product IDs in wishlist
  setWishlistIds: (ids: string[]) => void;
  addId: (id: string) => void;
  removeId: (id: string) => void;
  isInWishlist: (id: string) => boolean;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      wishlistIds: [],

      setWishlistIds: (ids) => set({ wishlistIds: ids }),

      addId: (id) =>
        set((state) => ({
          wishlistIds: state.wishlistIds.includes(id)
            ? state.wishlistIds
            : [...state.wishlistIds, id],
        })),

      removeId: (id) =>
        set((state) => ({
          wishlistIds: state.wishlistIds.filter((wid) => wid !== id),
        })),

      isInWishlist: (id) => get().wishlistIds.includes(id),
    }),
    {
      name: "wishlist-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
);