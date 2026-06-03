import axiosInstance from "@/lib/axios";
import {
  CartResponse,
  UpdateCartItemResponse,
  AddToCartPayload,
  UpdateCartItemPayload,
} from "@/types/cart";

/**
 * GET /api/v1/cart
 * Fetch the logged-in user's cart.
 */
export async function getCart(): Promise<CartResponse> {
  const { data } = await axiosInstance.get<CartResponse>("/api/v1/cart");
  return data;
}

/**
 * POST /api/v1/cart
 * Add a product to cart.
 */
export async function addToCart(payload: AddToCartPayload): Promise<CartResponse> {
  const { data } = await axiosInstance.post<CartResponse>("/api/v1/cart", payload);
  return data;
}

/**
 * PUT /api/v1/cart/:itemId
 * Update quantity of a cart item.
 */
export async function updateCartItem(
  itemId: string,
  payload: UpdateCartItemPayload
): Promise<UpdateCartItemResponse> {
  const { data } = await axiosInstance.put<UpdateCartItemResponse>(
    `/api/v1/cart/${itemId}`,
    payload
  );
  return data;
}

/**
 * DELETE /api/v1/cart/:itemId
 * Remove a specific item from cart.
 */
export async function removeCartItem(itemId: string): Promise<UpdateCartItemResponse> {
  const { data } = await axiosInstance.delete<UpdateCartItemResponse>(
    `/api/v1/cart/${itemId}`
  );
  return data;
}

/**
 * DELETE /api/v1/cart
 * Clear the entire cart.
 */
export async function clearCart(): Promise<{ message: string }> {
  const { data } = await axiosInstance.delete<{ message: string }>("/api/v1/cart");
  return data;
}