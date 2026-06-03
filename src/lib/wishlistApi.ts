import axiosInstance from "@/lib/axios";
import { WishlistResponse } from "@/types/cart";

/**
 * GET /api/v1/wishList
 * Fetch all wishlist products for the logged-in user.
 */
export async function getWishlist(): Promise<WishlistResponse> {
  const { data } = await axiosInstance.get<WishlistResponse>("/api/v1/wishList");
  return data;
}

/**
 * POST /api/v1/wishList
 * Add a product to wishlist.
 */
export async function addToWishlist(productId: string): Promise<WishlistResponse> {
  const { data } = await axiosInstance.post<WishlistResponse>("/api/v1/wishList", {
    productId,
  });
  return data;
}

/**
 * DELETE /api/v1/wishList/:productId
 * Remove a product from wishlist.
 */
export async function removeFromWishlist(productId: string): Promise<WishlistResponse> {
  const { data } = await axiosInstance.delete<WishlistResponse>(
    `/api/v1/wishList/${productId}`
  );
  return data;
}