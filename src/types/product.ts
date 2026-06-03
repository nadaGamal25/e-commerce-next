// ─── Product ──────────────────────────────────────────────────────────────────

export interface Rating {
  rate: number;
  count: number;
}

export interface Product {
  _id: string;
  title: string;
  slug: string;
  description: string;
  quantity: number;
  price: number;
  imageCover: string;
  images: string[];
  category: Category;
  brand?: Brand;
  ratingsAverage: number;
  ratingsQuantity: number;
  sold: number;
  priceAfterDiscount?: number;
  createdAt: string;
  updatedAt: string;
}

// ─── Category ─────────────────────────────────────────────────────────────────

export interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Brand ────────────────────────────────────────────────────────────────────

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

// ─── API response wrappers ────────────────────────────────────────────────────

export interface PaginationMetadata {
  currentPage: number;
  numberOfPages: number;
  limit: number;
  nextPage?: number;
}

export interface ProductsResponse {
  results: number;
  metadata: PaginationMetadata;
  data: Product[];
}

export interface ProductResponse {
  data: Product;
}

export interface CategoriesResponse {
  results: number;
  metadata: PaginationMetadata;
  data: Category[];
}

export interface CategoryResponse {
  data: Category;
}

// ─── Query params ─────────────────────────────────────────────────────────────

export interface ProductsQueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  keyword?: string;
  category?: string;
  brand?: string;
  "price[gte]"?: number;
  "price[lte]"?: number;
  "ratingsAverage[gte]"?: number;
}