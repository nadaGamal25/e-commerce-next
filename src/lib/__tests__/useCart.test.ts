// src/__tests__/hooks/useCart.test.ts
import { renderHook, waitFor, act } from "@testing-library/react";
import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useCart, useAddToCart, useUpdateCartItem, useRemoveCartItem, useClearCart, cartKeys } from "@/hooks/useCart";
import * as cartApi from "@/lib/cartApi";
import { useCartStore } from "@/store/cartStore";
import { mockCart, mockCartResponse, createTestQueryClient } from "../test-utils";

jest.mock("@/lib/cartApi");
const mockedCartApi = cartApi as jest.Mocked<typeof cartApi>;

// Mock sonner so toasts don't blow up in tests
jest.mock("sonner", () => ({ toast: { success: jest.fn(), error: jest.fn() } }));

function makeWrapper(qc?: QueryClient) {
  const client = qc ?? createTestQueryClient();
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  act(() => useCartStore.getState().clearCart());
});

// ─── useCart ──────────────────────────────────────────────────────────────────
describe("useCart", () => {
  it("fetches cart on mount and returns it", async () => {
    mockedCartApi.getCart.mockResolvedValueOnce(mockCartResponse);

    const { result } = renderHook(() => useCart(), { wrapper: makeWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.cart?._id).toBe("cart-1");
    expect(result.current.cart?.products).toHaveLength(2);
  });

  it("syncs itemCount into cartStore on successful fetch", async () => {
    mockedCartApi.getCart.mockResolvedValueOnce(mockCartResponse);

    const { result } = renderHook(() => useCart(), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(useCartStore.getState().itemCount).toBe(3); // 2 + 1
  });

  it("returns null cart while loading", () => {
    mockedCartApi.getCart.mockImplementationOnce(() => new Promise(() => {})); // never resolves

    const { result } = renderHook(() => useCart(), { wrapper: makeWrapper() });

    expect(result.current.cart).toBeNull();
    expect(result.current.isLoading).toBe(true);
  });

  it("sets isError true when API fails", async () => {
    mockedCartApi.getCart.mockRejectedValueOnce(new Error("Network error"));

    const { result } = renderHook(() => useCart(), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

// ─── useAddToCart ─────────────────────────────────────────────────────────────
describe("useAddToCart", () => {
  it("calls addToCart API and updates React Query cache on success", async () => {
    mockedCartApi.addToCart.mockResolvedValueOnce(mockCartResponse);

    const qc = createTestQueryClient();
    const { result } = renderHook(() => useAddToCart(), { wrapper: makeWrapper(qc) });

    await act(async () => {
      result.current.mutate("prod-1");
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(mockedCartApi.addToCart).toHaveBeenCalledWith({ productId: "prod-1" });
    // Cache should be set
    const cached = qc.getQueryData(cartKeys.all);
    expect(cached).toBeTruthy();
  });

  it("blocks second call within 800ms (pendingRef dedup)", async () => {
    mockedCartApi.addToCart.mockResolvedValue(mockCartResponse);

    const { result } = renderHook(() => useAddToCart(), { wrapper: makeWrapper() });

    await act(async () => { result.current.mutate("prod-1"); });
    await act(async () => { result.current.mutate("prod-1"); }); // second call within 800ms

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    // Should only have been called once due to pendingRef guard
    expect(mockedCartApi.addToCart).toHaveBeenCalledTimes(1);
  });

  it("shows error toast on API failure", async () => {
    const { toast } = require("sonner");
    mockedCartApi.addToCart.mockRejectedValueOnce(new Error("fail"));

    const { result } = renderHook(() => useAddToCart(), { wrapper: makeWrapper() });

    await act(async () => { result.current.mutate("bad-id"); });
    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(toast.error).toHaveBeenCalled();
  });
});

// ─── useUpdateCartItem ────────────────────────────────────────────────────────
describe("useUpdateCartItem", () => {
  it("optimistically updates cache before API responds", async () => {
    // Seed the cache with existing cart data
    const qc = createTestQueryClient();
    qc.setQueryData(cartKeys.all, mockCartResponse);

    // API resolves slowly
    mockedCartApi.updateCartItem.mockImplementationOnce(
      () => new Promise((res) => setTimeout(() => res(mockCartResponse as any), 100))
    );

    const { result } = renderHook(() => useUpdateCartItem(), { wrapper: makeWrapper(qc) });

    act(() => { result.current.mutate({ itemId: "prod-1", count: 5 }); });

    // Optimistic update should be in cache immediately
    const cached: any = qc.getQueryData(cartKeys.all);
    const updatedItem = cached?.data?.products?.find((p: any) => p.product._id === "prod-1");
    expect(updatedItem?.count).toBe(5);
  });

  it("rolls back cache on API error", async () => {
    const qc = createTestQueryClient();
    qc.setQueryData(cartKeys.all, mockCartResponse);

    mockedCartApi.updateCartItem.mockRejectedValueOnce(new Error("fail"));

    const { result } = renderHook(() => useUpdateCartItem(), { wrapper: makeWrapper(qc) });

    await act(async () => {
      result.current.mutate({ itemId: "prod-1", count: 99 });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    // Cache should be rolled back to original
    const cached: any = qc.getQueryData(cartKeys.all);
    const item = cached?.data?.products?.find((p: any) => p.product._id === "prod-1");
    expect(item?.count).toBe(2); // original count from mockCart
  });
});

// ─── useRemoveCartItem ────────────────────────────────────────────────────────
describe("useRemoveCartItem", () => {
  it("optimistically removes item from cache", async () => {
    const qc = createTestQueryClient();
    qc.setQueryData(cartKeys.all, mockCartResponse);

    mockedCartApi.removeCartItem.mockImplementationOnce(
      () => new Promise((res) => setTimeout(() => res({
        status: "success",
        numOfCartItems: 1,
        data: { ...mockCart, products: [mockCart.products[1]] },
      } as any), 100))
    );

    const { result } = renderHook(() => useRemoveCartItem(), { wrapper: makeWrapper(qc) });

    act(() => { result.current.mutate("prod-1"); });

    // Check cache immediately — item should be gone
    const cached: any = qc.getQueryData(cartKeys.all);
    expect(cached?.data?.products?.find((p: any) => p.product._id === "prod-1")).toBeUndefined();
  });

  it("calls removeCartItem API with productId", async () => {
    const qc = createTestQueryClient();
    qc.setQueryData(cartKeys.all, mockCartResponse);

    mockedCartApi.removeCartItem.mockResolvedValueOnce({
      status: "success",
      numOfCartItems: 1,
      data: { ...mockCart, products: [mockCart.products[1]] },
    } as any);

    const { result } = renderHook(() => useRemoveCartItem(), { wrapper: makeWrapper(qc) });

    await act(async () => { result.current.mutate("prod-1"); });

    expect(mockedCartApi.removeCartItem).toHaveBeenCalledWith("prod-1");
  });

  it("rolls back on error and shows error toast", async () => {
    const { toast } = require("sonner");
    const qc = createTestQueryClient();
    qc.setQueryData(cartKeys.all, mockCartResponse);

    mockedCartApi.removeCartItem.mockRejectedValueOnce(new Error("fail"));

    const { result } = renderHook(() => useRemoveCartItem(), { wrapper: makeWrapper(qc) });

    await act(async () => { result.current.mutate("prod-1"); });
    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(toast.error).toHaveBeenCalled();
    // Cache rolled back — item should be back
    const cached: any = qc.getQueryData(cartKeys.all);
    expect(cached?.data?.products).toHaveLength(2);
  });
});

// ─── useClearCart ─────────────────────────────────────────────────────────────
describe("useClearCart", () => {
  it("calls clearCart API and removes cart from cache", async () => {
    mockedCartApi.clearCart.mockResolvedValueOnce({ message: "success" });

    const qc = createTestQueryClient();
    qc.setQueryData(cartKeys.all, mockCartResponse);

    const { result } = renderHook(() => useClearCart(), { wrapper: makeWrapper(qc) });

    await act(async () => { result.current.mutate(); });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(mockedCartApi.clearCart).toHaveBeenCalled();
    expect(qc.getQueryData(cartKeys.all)).toBeUndefined();
    expect(useCartStore.getState().cart).toBeNull();
  });
});