import axiosInstance from "@/lib/axios";
import {
  ProductsResponse,
  ProductResponse,
  CategoriesResponse,
  CategoryResponse,
  ProductsQueryParams,
} from "@/types/product";

// ─── Products ─────────────────────────────────────────────────────────────────

/**
 * GET /api/v1/products
 * Supports pagination, sorting, keyword search, and filters.
 */
export async function getProducts(
  params: ProductsQueryParams = {}
): Promise<ProductsResponse> {
  const { data } = await axiosInstance.get<ProductsResponse>(
    "/api/v1/products",
    { params }
  );
  return data;
}

/**
 * GET /api/v1/products/:id
 */
export async function getProductById(id: string): Promise<ProductResponse> {
  const { data } = await axiosInstance.get<ProductResponse>(
    `/api/v1/products/${id}`
  );
  return data;
}

/**
 * GET /api/v1/products?category=:categoryId
 */
export async function getProductsByCategory(
  categoryId: string,
  params: ProductsQueryParams = {}
): Promise<ProductsResponse> {
  const { data } = await axiosInstance.get<ProductsResponse>(
    "/api/v1/products",
    { params: { ...params, category: categoryId } }
  );
  return data;
}

// ─── Categories ───────────────────────────────────────────────────────────────

/**
 * GET /api/v1/categories
 */
export async function getCategories(): Promise<CategoriesResponse> {
  const { data } = await axiosInstance.get<CategoriesResponse>(
    "/api/v1/categories"
  );
  return data;
}

/**
 * GET /api/v1/categories/:id
 */
export async function getCategoryById(id: string): Promise<CategoryResponse> {
  const { data } = await axiosInstance.get<CategoryResponse>(
    `/api/v1/categories/${id}`
  );
  return data;
}