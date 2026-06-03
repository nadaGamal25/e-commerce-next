// src/__tests__/test-utils.tsx
//
// Central test utilities — import from here instead of @testing-library/react directly.
//
// WHAT'S IN HERE:
//   1. createTestQueryClient()     — fresh QueryClient per test, no retries, no cache bleed
//   2. render()                    — RTL render pre-wrapped with QueryClientProvider
//   3. userEvent                   — re-exported for convenience
//   4. All shared mock data        — one source of truth for every test file
//
// USAGE:
//   import { render, screen, userEvent, mockProduct, mockCart } from "../test-utils";

import React from "react";
import { render as rtlRender, RenderOptions } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import userEvent from "@testing-library/user-event";

// ─────────────────────────────────────────────────────────────────────────────
// 1. QueryClient factory
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Creates a fresh QueryClient for each test.
 *
 * Key settings:
 *   retry: false  — failed queries fail immediately, don't slow tests with retries
 *   gcTime: 0     — cache is garbage-collected instantly so nothing leaks between tests
 *   logger        — silences expected error console output in test runs
 */
export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries:   { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
    // @ts-ignore — logger is internal API, suppresses red error output for expected failures
    logger: {
      log:   () => {},
      warn:  () => {},
      error: () => {},
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Wrapper component
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Wraps every rendered component in a fresh QueryClientProvider.
 * Each test gets an isolated cache — no state leaks between tests.
 */
function AllProviders({ children }: { children: React.ReactNode }) {
  const queryClient = createTestQueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Custom render
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Drop-in replacement for RTL render.
 * Always includes QueryClientProvider so hooks like useCart, useProducts work.
 *
 * Usage:
 *   render(<CartPage />)
 *   render(<ProductCard product={mockProduct} />, { wrapper: myCustomWrapper })
 */
function customRender(ui: React.ReactElement, options?: RenderOptions) {
  return rtlRender(ui, { wrapper: AllProviders, ...options });
}

// Re-export everything from RTL so tests can use a single import
export * from "@testing-library/react";
export { customRender as render };
export { userEvent };

// ─────────────────────────────────────────────────────────────────────────────
// 4. Shared mock data
// ─────────────────────────────────────────────────────────────────────────────
//
// Why centralised mock data?
//   — Change once, all 48 test files update automatically
//   — Consistent IDs across tests ("prod-1" always maps to the headphones)
//   — Realistic shapes that match the actual API response structure
//
// Naming convention:
//   mock<EntityName>          — a single entity object (mockProduct, mockCart)
//   mock<EntityName>2         — a second variant (mockProduct2 = keyboard)
//   mock<EntityName>Response  — the full API response wrapper ({ status, data, ... })

// ─── Auth ─────────────────────────────────────────────────────────────────────

/** Full User object as returned by the Route API */
export const mockUser = {
  _id:       "user-1",
  name:      "Ahmed Sayed",
  email:     "ahmed@example.com",
  phone:     "01012345678",
  photo:     "https://example.com/photo.jpg",
  role:      "user" as const,
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
};

/** Admin user variant — used for role-based tests */
export const mockAdminUser = {
  ...mockUser,
  _id:  "admin-1",
  name: "Admin User",
  role: "admin" as const,
};

/** AuthResponse — returned by login() and register() */
export const mockAuthResponse = {
  message: "success",
  user:    mockUser,
  token:   "jwt-test-token-abc123",
};

// ─── Category ─────────────────────────────────────────────────────────────────

/** Electronics category */
export const mockCategory = {
  _id:       "cat-1",
  name:      "Electronics",
  slug:      "electronics",
  image:     "https://example.com/electronics.jpg",
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
};

/** Fashion category */
export const mockCategory2 = {
  _id:       "cat-2",
  name:      "Fashion",
  slug:      "fashion",
  image:     "https://example.com/fashion.jpg",
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
};

/** GET /api/v1/categories response */
export const mockCategoriesResponse = {
  results:  2,
  metadata: { currentPage: 1, numberOfPages: 1, limit: 20 },
  data:     [mockCategory, mockCategory2],
};

// ─── Product ──────────────────────────────────────────────────────────────────

/**
 * Wireless Headphones Pro — discounted product.
 * price: 1200, priceAfterDiscount: 999 → ~17% off.
 * Has 2 extra images in the images array (for gallery tests).
 */
export const mockProduct = {
  _id:               "prod-1",
  title:             "Wireless Headphones Pro",
  slug:              "wireless-headphones-pro",
  description:       "Premium noise-cancelling headphones with 30h battery life.",
  quantity:          50,
  price:             1200,
  priceAfterDiscount: 999,
  imageCover:        "https://example.com/headphones.jpg",
  images:            [
    "https://example.com/headphones-side.jpg",
    "https://example.com/headphones-top.jpg",
  ],
  ratingsAverage:    4.5,
  ratingsQuantity:   320,
  sold:              800,
  category:          mockCategory,
  brand:             undefined as undefined,
  createdAt:         "2024-01-01T00:00:00.000Z",
  updatedAt:         "2024-01-01T00:00:00.000Z",
};

/**
 * Mechanical Keyboard RGB — no discount.
 * price: 850, no priceAfterDiscount.
 */
export const mockProduct2 = {
  ...mockProduct,
  _id:               "prod-2",
  title:             "Mechanical Keyboard RGB",
  slug:              "mechanical-keyboard-rgb",
  description:       "TKL mechanical keyboard with per-key RGB lighting.",
  quantity:          30,
  price:             850,
  priceAfterDiscount: undefined as undefined,
  imageCover:        "https://example.com/keyboard.jpg",
  images:            ["https://example.com/keyboard-side.jpg"],
  ratingsAverage:    4.2,
  ratingsQuantity:   145,
  sold:              430,
};

/**
 * Out-of-stock product — used for disabled button tests.
 */
export const mockProductOutOfStock = {
  ...mockProduct,
  _id:      "prod-3",
  title:    "Limited Edition Smartwatch",
  quantity: 0,
  price:    3500,
  priceAfterDiscount: undefined as undefined,
};

/** GET /api/v1/products response */
export const mockProductsResponse = {
  results:  2,
  metadata: { currentPage: 1, numberOfPages: 3, limit: 12 },
  data:     [mockProduct, mockProduct2],
};

/** GET /api/v1/products/:id response */
export const mockProductResponse = {
  data: mockProduct,
};

// ─── Cart ─────────────────────────────────────────────────────────────────────

/**
 * Cart line-item for mockProduct (headphones).
 * count: 2, price: 1200 → subtotal 2400
 *
 * NOTE: item._id is the CART RECORD id ("item-1")
 *       item.product._id is the PRODUCT id ("prod-1")
 * The Route API uses product._id for PUT and DELETE — not item._id.
 */
export const mockCartItem = {
  _id:     "item-1",    // cart line-item record ID
  count:   2,
  price:   1200,
  product: mockProduct, // product._id = "prod-1"
};

/**
 * Cart line-item for mockProduct2 (keyboard).
 * count: 1, price: 850 → subtotal 850
 */
export const mockCartItem2 = {
  _id:     "item-2",
  count:   1,
  price:   850,
  product: mockProduct2,
};

/**
 * Full Cart object.
 * totalCartPrice = 1200*2 + 850*1 = 3050
 */
export const mockCart = {
  _id:            "cart-1",
  cartOwner:      "user-1",
  products:       [mockCartItem, mockCartItem2],
  totalCartPrice: 3050,
  // No totalCartPriceAfterDiscount — use mockCartWithDiscount for coupon tests
  createdAt:      "2024-01-01T00:00:00.000Z",
  updatedAt:      "2024-01-01T00:00:00.000Z",
};

/**
 * Cart with a coupon/discount applied.
 * Discount: 3050 - 2500 = 550 EGP off
 */
export const mockCartWithDiscount = {
  ...mockCart,
  _id:                         "cart-2",
  totalCartPriceAfterDiscount: 2500,
};

/**
 * Empty cart — used for empty state tests.
 */
export const mockEmptyCart = {
  ...mockCart,
  _id:            "cart-empty",
  products:       [] as typeof mockCart.products,
  totalCartPrice: 0,
};

/**
 * CartResponse wrapper — what useCart() receives from GET /api/v1/cart.
 * Note: the Cart object is at .data, the response wrapper is the outer object.
 */
export const mockCartResponse = {
  status:         "success",
  numOfCartItems: 3,   // 2 + 1 = 3 total items across all products
  data:           mockCart,
};

export const mockEmptyCartResponse = {
  status:         "success",
  numOfCartItems: 0,
  data:           mockEmptyCart,
};

// ─── Wishlist ─────────────────────────────────────────────────────────────────

/**
 * GET /api/v1/wishList response — returns full Product objects.
 */
export const mockWishlistResponse = {
  status: "success",
  count:  1,
  data:   [mockProduct] as typeof mockProduct[],
};

/**
 * POST /api/v1/wishList response — returns string[] of product IDs.
 */
export const mockWishlistAddResponse = {
  status:  "success",
  message: "Product added successfully to your wishlist",
  data:    ["prod-1"] as string[],
};

/**
 * DELETE /api/v1/wishList/:productId response — returns remaining IDs.
 */
export const mockWishlistRemoveResponse = {
  status:  "success",
  message: "Product removed successfully from your wishlist",
  data:    [] as string[],
};

// ─── Orders ───────────────────────────────────────────────────────────────────

/** Shipping address — reused in order placement tests */
export const mockShippingAddress = {
  details: "12 Nile Street, Apartment 4B, near the pharmacy",
  phone:   "01012345678",
  city:    "Cairo",
};

/**
 * Full Order object — cash payment, not yet paid or delivered.
 */
export const mockOrder = {
  _id:  "order-1",
  user: {
    _id:   "user-1",
    name:  "Ahmed Sayed",
    email: "ahmed@example.com",
    phone: "01012345678",
  },
  cartItems: [
    { count: 2, _id: "item-1", product: mockProduct, price: 1200 },
  ],
  shippingAddress:   mockShippingAddress,
  paymentMethodType: "cash" as const,
  totalOrderPrice:   2400,
  isPaid:            false,
  isDelivered:       false,
  createdAt:         "2024-01-01T00:00:00.000Z",
  updatedAt:         "2024-01-01T00:00:00.000Z",
};

/**
 * Paid card order — used for "Paid · Processing" badge tests.
 */
export const mockPaidOrder = {
  ...mockOrder,
  _id:               "order-2",
  paymentMethodType: "card" as const,
  isPaid:            true,
  paidAt:            "2024-01-02T00:00:00.000Z",
  totalOrderPrice:   999,
  cartItems: [
    { count: 1, _id: "item-2", product: mockProduct, price: 999 },
  ],
};

/**
 * Fully delivered order — used for "Delivered" badge tests.
 */
export const mockDeliveredOrder = {
  ...mockOrder,
  _id:          "order-3",
  isPaid:       true,
  isDelivered:  true,
  deliveredAt:  "2024-01-05T00:00:00.000Z",
};

/** GET /api/v1/orders response */
export const mockOrdersResponse = {
  results: 1,
  data:    [mockOrder],
};

/** POST /api/v1/orders/cashOrder/:cartId response */
export const mockCashOrderResponse = {
  status: "success",
  data:   mockOrder,
};

/** POST /api/v1/orders/checkout-session/:cartId response */
export const mockStripeSessionResponse = {
  status: "success",
  session: {
    url: "https://checkout.stripe.com/pay/cs_test_abc123xyz",
  },
};
8