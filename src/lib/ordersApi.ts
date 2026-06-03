import axiosInstance from "@/lib/axios";
import {
  Order,
  OrdersResponse,
  CashOrderPayload,
  CheckoutSessionResponse,
} from "@/types/cart";

/**
 * POST /api/v1/orders/cashOrder/:cartId
 * Place a cash-on-delivery order.
 *
 * IMPORTANT: The Route API requires the cartId to be the _id field
 * from the Cart object (cart._id), NOT from the CartResponse wrapper.
 * The shippingAddress goes in the request BODY.
 */
export async function createCashOrder(
  cartId: string,
  payload: CashOrderPayload
): Promise<{ status: string; data: Order }> {
  const { data } = await axiosInstance.post(
    `/api/v1/orders/${cartId}`,
    payload
  );
  return data;
}

/**
 * POST /api/v1/orders/checkout-session/:cartId
 * Create a Stripe checkout session.
 */
export async function createCheckoutSession(
  cartId: string,
  payload: CashOrderPayload
): Promise<CheckoutSessionResponse> {
  const { data } = await axiosInstance.post<CheckoutSessionResponse>(
    `/api/v1/orders/checkout-session/${cartId}`,
    payload
  );
  return data;
}

/**
 * GET /api/v1/orders
 * Fetch ALL orders for the authenticated user.
 *
 * FIXED: The Route API returns all orders for the logged-in user
 * at GET /api/v1/orders — the /user/:userId variant doesn't exist
 * in the free tier and returns 404.
 */
export async function getUserOrders(): Promise<OrdersResponse> {
  const { data } = await axiosInstance.get<OrdersResponse>("/api/v1/orders");
  return data;
}

/**
 * GET /api/v1/orders/:orderId
 * Fetch a single order by id.
 */
export async function getOrderById(orderId: string): Promise<{ data: Order }> {
  const { data } = await axiosInstance.get<{ data: Order }>(
    `/api/v1/orders/${orderId}`
  );
  return data;
}