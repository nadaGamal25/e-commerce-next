import { Product } from "@/types/product";

// ─── Cart ─────────────────────────────────────────────────────────────────────

export interface CartProduct {
  _id: string;
  count: number;
  price: number;
  product: Product;
}

export interface Cart {
  _id: string;
  cartOwner: string;
  products: CartProduct[];
  totalCartPrice: number;
  totalCartPriceAfterDiscount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartResponse {
  status: string;
  numOfCartItems: number;
  cartId?: string;
  data: Cart;
}

export interface UpdateCartItemResponse {
  status: string;
  numOfCartItems: number;
  data: Cart;
}

export interface AddToCartPayload {
  productId: string;
}

export interface UpdateCartItemPayload {
  count: number;
}

// ─── Wishlist ─────────────────────────────────────────────────────────────────

export interface WishlistResponse {
  status: string;
  message?: string;
  count?: number;
  data: Product[] | string[]; // GET returns Product[], POST/DELETE returns string[] of ids
}

// ─── Orders ──────────────────────────────────────────────────────────────────

export interface ShippingAddress {
  details: string;
  phone: string;
  city: string;
}

export interface OrderItem {
  count: number;
  _id: string;
  product: Product;
  price: number;
}

export interface Order {
  _id: string;
  user: {
    _id: string;
    name: string;
    email: string;
    phone: string;
  };
  cartItems: OrderItem[];
  shippingAddress: ShippingAddress;
  paymentMethodType: "cash" | "card";
  totalOrderPrice: number;
  isPaid: boolean;
  paidAt?: string;
  isDelivered: boolean;
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrdersResponse {
  results: number;
  data: Order[];
}

export interface CashOrderPayload {
  shippingAddress: ShippingAddress;
}

export interface CheckoutSessionResponse {
  status: string;
  session: {
    url: string;  // Stripe redirect URL
  };
}