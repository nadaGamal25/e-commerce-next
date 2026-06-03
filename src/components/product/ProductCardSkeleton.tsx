export default function ProductCardSkeleton() {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden animate-pulse">
      {/* Image placeholder */}
      <div className="aspect-square bg-zinc-800" />

      {/* Info placeholder */}
      <div className="p-4 space-y-3">
        <div className="h-3 bg-zinc-800 rounded w-1/3" />
        <div className="space-y-1.5">
          <div className="h-3.5 bg-zinc-800 rounded w-full" />
          <div className="h-3.5 bg-zinc-800 rounded w-4/5" />
        </div>
        <div className="h-3 bg-zinc-800 rounded w-24" />
        <div className="h-5 bg-zinc-800 rounded w-20" />
      </div>
    </div>
  );
}

// Grid of skeletons for loading state
export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
