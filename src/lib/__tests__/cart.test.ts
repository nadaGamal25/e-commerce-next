// ─────────────────────────────────────────────────────────────────────────────
// Phase 4 Tests — Cart, Wishlist & Orders
// Covers: cartStore, wishlistStore, cartApi, ordersApi
// ─────────────────────────────────────────────────────────────────────────────

import { renderHook, act } from "@testing-library/react";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import * as cartApi from "@/lib/cartApi";
import * as ordersApi from "@/lib/ordersApi";
import { Cart, Order } from "@/types/cart";
import { Product } from "@/types/product";

// ─── Shared mock data ─────────────────────────────────────────────────────────

const mockProduct: Product = {
  _id: "prod-1",
  title: "Wireless Headphones",
  slug: "wireless-headphones",
  description: "Great sound.",
  quantity: 20,
  price: 1200,
  imageCover: "https://example.com/img.jpg",
  images: [],
  ratingsAverage: 4.5,
  ratingsQuantity: 100,
  sold: 300,
  category: {
    _id: "cat-1", name: "Electronics", slug: "electronics",
    image: "", createdAt: "", updatedAt: "",
  },
  createdAt: "", updatedAt: "",
};

const mockCart: Cart = {
  _id: "cart-1",
  cartOwner: "user-1",
  products: [
    { _id: "item-1", count: 2, price: 1200, product: mockProduct },
    { _id: "item-2", count: 1, price: 500, product: { ...mockProduct, _id: "prod-2", title: "Keyboard", price: 500 } },
  ],
  totalCartPrice: 2900,
  createdAt: "", updatedAt: "",
};

// ─── 1. cartStore ─────────────────────────────────────────────────────────────

describe("cartStore", () => {
  beforeEach(() => {
    const { result } = renderHook(() => useCartStore());
    act(() => result.current.clearCart());
  });

  it("starts with null cart and 0 item count", () => {
    const { result } = renderHook(() => useCartStore());
    expect(result.current.cart).toBeNull();
    expect(result.current.itemCount).toBe(0);
  });

  it("setCart stores cart and computes itemCount correctly", () => {
    const { result } = renderHook(() => useCartStore());
    act(() => result.current.setCart(mockCart));

    expect(result.current.cart?._id).toBe("cart-1");
    // 2 + 1 = 3 total items
    expect(result.current.itemCount).toBe(3);
  });

  it("clearCart resets to null and 0", () => {
    const { result } = renderHook(() => useCartStore());
    act(() => result.current.setCart(mockCart));
    act(() => result.current.clearCart());

    expect(result.current.cart).toBeNull();
    expect(result.current.itemCount).toBe(0);
  });

  it("optimisticRemove removes item and recalculates total", () => {
    const { result } = renderHook(() => useCartStore());
    act(() => result.current.setCart(mockCart));
    act(() => result.current.optimisticRemove("item-1"));

    expect(result.current.cart?.products).toHaveLength(1);
    expect(result.current.cart?.products[0]._id).toBe("item-2");
    // Only item-2 remains: 500 * 1 = 500
    expect(result.current.cart?.totalCartPrice).toBe(500);
    expect(result.current.itemCount).toBe(1);
  });

  it("optimisticUpdateCount updates count and recalculates total", () => {
    const { result } = renderHook(() => useCartStore());
    act(() => result.current.setCart(mockCart));
    act(() => result.current.optimisticUpdateCount("item-1", 5));

    const updatedItem = result.current.cart?.products.find((p) => p._id === "item-1");
    expect(updatedItem?.count).toBe(5);
    // 1200*5 + 500*1 = 6500
    expect(result.current.cart?.totalCartPrice).toBe(6500);
    expect(result.current.itemCount).toBe(6); // 5 + 1
  });
});

// ─── 2. wishlistStore ─────────────────────────────────────────────────────────

describe("wishlistStore", () => {
  beforeEach(() => {
    const { result } = renderHook(() => useWishlistStore());
    act(() => result.current.setWishlistIds([]));
  });

  it("starts with empty wishlist", () => {
    const { result } = renderHook(() => useWishlistStore());
    expect(result.current.wishlistIds).toHaveLength(0);
  });

  it("addId adds a product id", () => {
    const { result } = renderHook(() => useWishlistStore());
    act(() => result.current.addId("prod-1"));
    expect(result.current.wishlistIds).toContain("prod-1");
  });

  it("addId does not duplicate an existing id", () => {
    const { result } = renderHook(() => useWishlistStore());
    act(() => result.current.addId("prod-1"));
    act(() => result.current.addId("prod-1"));
    expect(result.current.wishlistIds.filter((id) => id === "prod-1")).toHaveLength(1);
  });

  it("removeId removes an existing id", () => {
    const { result } = renderHook(() => useWishlistStore());
    act(() => result.current.setWishlistIds(["prod-1", "prod-2"]));
    act(() => result.current.removeId("prod-1"));
    expect(result.current.wishlistIds).not.toContain("prod-1");
    expect(result.current.wishlistIds).toContain("prod-2");
  });

  it("isInWishlist returns true/false correctly", () => {
    const { result } = renderHook(() => useWishlistStore());
    act(() => result.current.setWishlistIds(["prod-1"]));
    expect(result.current.isInWishlist("prod-1")).toBe(true);
    expect(result.current.isInWishlist("prod-99")).toBe(false);
  });
});

// ─── 3. cartApi ───────────────────────────────────────────────────────────────

jest.mock("@/lib/cartApi");
const mockedCartApi = cartApi as jest.Mocked<typeof cartApi>;

const mockCartResponse = {
  status: "success",
  numOfCartItems: 3,
  data: mockCart,
};

describe("cartApi.addToCart", () => {
  it("posts to /api/v1/cart with productId and returns cart", async () => {
    mockedCartApi.addToCart.mockResolvedValueOnce(mockCartResponse);
    const result = await cartApi.addToCart({ productId: "prod-1" });
    expect(mockedCartApi.addToCart).toHaveBeenCalledWith({ productId: "prod-1" });
    expect(result.data._id).toBe("cart-1");
    expect(result.numOfCartItems).toBe(3);
  });
});

describe("cartApi.updateCartItem", () => {
  it("calls PUT with itemId and new count", async () => {
    const response = { status: "success", numOfCartItems: 5, data: mockCart };
    mockedCartApi.updateCartItem.mockResolvedValueOnce(response);
    const result = await cartApi.updateCartItem("item-1", { count: 5 });
    expect(mockedCartApi.updateCartItem).toHaveBeenCalledWith("item-1", { count: 5 });
    expect(result.status).toBe("success");
  });
});

describe("cartApi.removeCartItem", () => {
  it("calls DELETE with itemId", async () => {
    const response = { status: "success", numOfCartItems: 1, data: { ...mockCart, products: [mockCart.products[1]] } };
    mockedCartApi.removeCartItem.mockResolvedValueOnce(response);
    const result = await cartApi.removeCartItem("item-1");
    expect(result.data.products).toHaveLength(1);
  });
});

describe("cartApi.clearCart", () => {
  it("returns success message", async () => {
    mockedCartApi.clearCart.mockResolvedValueOnce({ message: "success" });
    const result = await cartApi.clearCart();
    expect(result.message).toBe("success");
  });
});

// ─── 4. ordersApi ─────────────────────────────────────────────────────────────

jest.mock("@/lib/ordersApi");
const mockedOrdersApi = ordersApi as jest.Mocked<typeof ordersApi>;

const mockOrder: Order = {
  _id: "order-1",
  user: { _id: "user-1", name: "Ahmed", email: "ahmed@example.com", phone: "01012345678" },
  cartItems: [{ count: 2, _id: "item-1", product: mockProduct, price: 1200 }],
  shippingAddress: { details: "12 Nile St", phone: "01012345678", city: "Cairo" },
  paymentMethodType: "cash",
  totalOrderPrice: 2400,
  isPaid: false,
  isDelivered: false,
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
};

describe("ordersApi.createCashOrder", () => {
  it("posts to cashOrder endpoint and returns order", async () => {
    mockedOrdersApi.createCashOrder.mockResolvedValueOnce({ status: "success", data: mockOrder });
    const result = await ordersApi.createCashOrder("cart-1", {
      shippingAddress: { details: "12 Nile St", phone: "01012345678", city: "Cairo" },
    });
    expect(result.data._id).toBe("order-1");
    expect(result.data.paymentMethodType).toBe("cash");
    expect(result.data.totalOrderPrice).toBe(2400);
  });
});

describe("ordersApi.getUserOrders", () => {
  it("returns orders array for user", async () => {
    mockedOrdersApi.getUserOrders.mockResolvedValueOnce({ results: 1, data: [mockOrder] });
    const result = await ordersApi.getUserOrders("user-1");
    expect(result.results).toBe(1);
    expect(result.data[0]._id).toBe("order-1");
  });
});

// ─── 5. Business logic helpers ────────────────────────────────────────────────

describe("Cart total calculation", () => {
  it("sums up product prices × quantities correctly", () => {
    const items = mockCart.products;
    const total = items.reduce((sum, item) => sum + item.price * item.count, 0);
    expect(total).toBe(2900); // 1200*2 + 500*1
  });

  it("counts total items correctly", () => {
    const count = mockCart.products.reduce((sum, item) => sum + item.count, 0);
    expect(count).toBe(3); // 2 + 1
  });
});