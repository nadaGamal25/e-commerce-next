"use client";

import { useCategories } from "@/hooks/useCategories";
import CategoryCard from "@/components/category/CategoryCard";
import Breadcrumb from "@/components/ui/Breadcrumb";

function CategoryCardSkeleton() {
  return (
    <div className="aspect-square rounded-2xl bg-zinc-800 animate-pulse border border-zinc-800" />
  );
}

export default function CategoriesClientPage() {
  const { data, isLoading, isError } = useCategories();
  const categories = data?.data ?? [];

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="max-w-screen-xl mx-auto px-4 py-8">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Categories" }]} />

        <h1 className="text-2xl font-semibold text-white mb-8">All Categories</h1>

        {isError ? (
          <p className="text-zinc-400 text-center py-20">Failed to load categories. Please try again.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {isLoading
              ? Array.from({ length: 10 }).map((_, i) => <CategoryCardSkeleton key={i} />)
              : categories.map((cat) => <CategoryCard key={cat._id} category={cat} />)}
          </div>
        )}
      </div>
    </div>
  );
}
