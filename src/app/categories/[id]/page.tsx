"use client";

import { useCategoryById } from "@/hooks/useCategories";
import { useProductsByCategory } from "@/hooks/useProducts";
import ProductCard from "@/components/product/ProductCard";
import { ProductGridSkeleton } from "@/components/product/ProductCardSkeleton";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Image from "next/image";
import { use } from "react";
interface CategoryDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function CategoryDetailPage({ params }: CategoryDetailPageProps) {
  const { id } = use(params); // ✅ فكينا الـ Promise

  const { data: catData, isLoading: catLoading } = useCategoryById(id);
  const { data: productsData, isLoading: productsLoading } =
    useProductsByCategory(id);

  const category = catData?.data;
  const products = productsData?.data ?? [];

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="max-w-screen-xl mx-auto px-4 py-8">

        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Categories", href: "/categories" },
            { label: catLoading ? "…" : (category?.name ?? "Category") },
          ]}
        />

        {/* Category hero */}
        {catLoading ? (
          <div className="h-40 bg-zinc-800 rounded-2xl animate-pulse mb-8" />
        ) : category ? (
          <div className="relative h-40 rounded-2xl overflow-hidden mb-8 border border-zinc-800">
            <Image
              src={category.image}
              alt={category.name}
              fill
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/90 to-transparent" />
            <div className="absolute inset-0 flex items-center px-8">
              <div>
                <h1 className="text-3xl font-bold text-white">{category.name}</h1>
                <p className="text-zinc-400 mt-1 text-sm">
                  {productsLoading ? "Loading…" : `${productsData?.results ?? 0} products`}
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {/* Products */}
        {productsLoading ? (
          <ProductGridSkeleton count={8} />
        ) : products.length === 0 ? (
          <p className="text-center text-zinc-500 py-20">No products found in this category.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
