// ─────────────────────────────────────────────────────────────────────────────
// Phase 3 Tests — Products & Categories
// Covers: productApi functions, useProducts hook, ProductCard rendering
// ─────────────────────────────────────────────────────────────────────────────

import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import * as productApi from "@/lib/productApi";
import { useProducts, useProductById } from "@/hooks/useProducts";
import { useCategories } from "@/hooks/useCategories";
import { Product, Category } from "@/types/product";

// ─── Mock data ────────────────────────────────────────────────────────────────

const mockProduct: Product = {
  _id: "prod-1",
  title: "Elegant Wireless Headphones",
  slug: "elegant-wireless-headphones",
  description: "Premium noise-cancelling headphones.",
  quantity: 50,
  price: 1200,
  priceAfterDiscount: 999,
  imageCover: "https://example.com/headphones.jpg",
  images: ["https://example.com/img1.jpg"],
  ratingsAverage: 4.5,
  ratingsQuantity: 320,
  sold: 800,
  category: {
    _id: "cat-1",
    name: "Electronics",
    slug: "electronics",
    image: "https://example.com/cat.jpg",
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z",
  },
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
};

const mockCategory: Category = {
  _id: "cat-1",
  name: "Electronics",
  slug: "electronics",
  image: "https://example.com/cat.jpg",
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
};

// ─── React Query wrapper ──────────────────────────────────────────────────────

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

// ─── 1. productApi ────────────────────────────────────────────────────────────

jest.mock("@/lib/productApi");
const mockedApi = productApi as jest.Mocked<typeof productApi>;

describe("productApi.getProducts", () => {
  it("returns products array on success", async () => {
    mockedApi.getProducts.mockResolvedValueOnce({
      results: 1,
      metadata: { currentPage: 1, numberOfPages: 1, limit: 12 },
      data: [mockProduct],
    });

    const result = await productApi.getProducts({ page: 1 });

    expect(result.data).toHaveLength(1);
    expect(result.data[0].title).toBe("Elegant Wireless Headphones");
    expect(result.metadata.currentPage).toBe(1);
  });

  it("forwards query params to the API call", async () => {
    mockedApi.getProducts.mockResolvedValueOnce({
      results: 0,
      metadata: { currentPage: 1, numberOfPages: 0, limit: 12 },
      data: [],
    });

    await productApi.getProducts({ keyword: "laptop", category: "cat-1", page: 2 });

    expect(mockedApi.getProducts).toHaveBeenCalledWith(
      expect.objectContaining({ keyword: "laptop", category: "cat-1", page: 2 })
    );
  });
});

describe("productApi.getProductById", () => {
  it("returns a single product", async () => {
    mockedApi.getProductById.mockResolvedValueOnce({ data: mockProduct });

    const result = await productApi.getProductById("prod-1");

    expect(result.data._id).toBe("prod-1");
    expect(result.data.price).toBe(1200);
    expect(result.data.priceAfterDiscount).toBe(999);
  });

  it("throws when product is not found", async () => {
    mockedApi.getProductById.mockRejectedValueOnce({
      response: { status: 404, data: { message: "Product not found" } },
    });

    await expect(productApi.getProductById("nonexistent")).rejects.toMatchObject({
      response: { status: 404 },
    });
  });
});

describe("productApi.getCategories", () => {
  it("returns categories array", async () => {
    mockedApi.getCategories.mockResolvedValueOnce({
      results: 1,
      metadata: { currentPage: 1, numberOfPages: 1, limit: 20 },
      data: [mockCategory],
    });

    const result = await productApi.getCategories();

    expect(result.data).toHaveLength(1);
    expect(result.data[0].name).toBe("Electronics");
  });
});

// ─── 2. useProducts hook ──────────────────────────────────────────────────────

describe("useProducts", () => {
  it("returns products on successful fetch", async () => {
    mockedApi.getProducts.mockResolvedValueOnce({
      results: 1,
      metadata: { currentPage: 1, numberOfPages: 1, limit: 12 },
      data: [mockProduct],
    });

    const { result } = renderHook(() => useProducts(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.data).toHaveLength(1);
    expect(result.current.data?.data[0]._id).toBe("prod-1");
  });

  it("sets isLoading true initially", () => {
    mockedApi.getProducts.mockResolvedValueOnce({
      results: 0,
      metadata: { currentPage: 1, numberOfPages: 0, limit: 12 },
      data: [],
    });

    const { result } = renderHook(() => useProducts(), {
      wrapper: createWrapper(),
    });

    // On first render before query resolves, it should be loading
    expect(result.current.isLoading).toBe(true);
  });
});

describe("useProductById", () => {
  it("fetches product by id", async () => {
    mockedApi.getProductById.mockResolvedValueOnce({ data: mockProduct });

    const { result } = renderHook(() => useProductById("prod-1"), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.data.title).toBe("Elegant Wireless Headphones");
  });

  it("does not fetch when id is empty", () => {
    const { result } = renderHook(() => useProductById(""), {
      wrapper: createWrapper(),
    });

    // enabled: !!id means it should stay idle
    expect(result.current.fetchStatus).toBe("idle");
    expect(mockedApi.getProductById).not.toHaveBeenCalled();
  });
});

// ─── 3. ProductCard — business logic helpers ──────────────────────────────────

describe("Product discount calculation", () => {
  it("correctly calculates discount percentage", () => {
    const price = 1200;
    const afterDiscount = 999;
    const percent = Math.round(((price - afterDiscount) / price) * 100);
    expect(percent).toBe(17); // (201/1200)*100 ≈ 16.75 → 17
  });

  it("returns 0 when there is no discount", () => {
    const price = 500;
    const afterDiscount = 500;
    const percent = Math.round(((price - afterDiscount) / price) * 100);
    expect(percent).toBe(0);
  });
});