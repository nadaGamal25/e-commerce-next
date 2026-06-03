import { Metadata } from "next";
import { Suspense } from "react";
import ProductsClientPage from "./ProductsClientPage";

export const metadata: Metadata = {
  title: "All Products |  E-Commerce",
  description: "Browse thousands of products across all categories.",
};

// Suspense boundary required because ProductsClientPage uses useSearchParams()
export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center">
        <svg className="w-6 h-6 animate-spin text-[var(--color-accent)]" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
        </svg>
      </div>
    }>
      <ProductsClientPage />
    </Suspense>
  );
}
