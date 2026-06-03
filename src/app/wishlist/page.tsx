"use client";

import Image from "next/image";
import Link from "next/link";
import { useWishlist, useWishlistToggle } from "@/hooks/useWishlist";
import { useAddToCart } from "@/hooks/useCart";
import { Product } from "@/types/product";
import Breadcrumb from "@/components/ui/Breadcrumb";
import EmptyState from "@/components/ui/EmptyState";
import Reveal from "@/components/motion/Reveal";

const WISH_EMPTY_ICON = (
  <svg className="w-9 h-9 text-[var(--color-text-muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
  </svg>
);

function WishlistCard({ product, index }: { product: Product; index: number }) {
  // useWishlistToggle keeps the same simple toggle(id) API
  const { toggle, isPending: isToggling }          = useWishlistToggle();
  const { mutate: addToCart, isPending: isAdding } = useAddToCart();

  return (
    <Reveal delay={index * 50}>
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl overflow-hidden group card-hover">
        <div className="relative aspect-square overflow-hidden bg-[var(--color-bg-raised)]">
          <Image
            src={product.imageCover}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 50vw, 25vw"
            className="object-cover transition-transform duration-700 group-hover:scale-110"
          />
          {/* Remove from wishlist */}
          <button
            onClick={() => toggle(product._id)}
            disabled={isToggling}
            aria-label="Remove from wishlist"
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-red-500 hover:bg-red-400 text-white flex items-center justify-center transition-colors disabled:opacity-50"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
            </svg>
          </button>
        </div>

        <div className="p-4">
          <p className="text-[10px] font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-1">
            {product.category?.name}
          </p>
          <Link href={`/products/${product._id}`}>
            <h3 className="text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] line-clamp-2 leading-snug transition-colors">
              {product.title}
            </h3>
          </Link>
          <p className="text-base font-semibold text-[var(--color-text-primary)] mt-2">
            EGP {(product.priceAfterDiscount ?? product.price).toLocaleString()}
          </p>

          <button
            onClick={() => addToCart(product._id)}
            disabled={isAdding}
            className="mt-3 w-full bg-[var(--color-bg-raised)] hover:bg-[var(--color-accent)] hover:text-zinc-950 text-[var(--color-text-secondary)] font-medium text-sm rounded-xl py-2.5 border border-[var(--color-border)] transition-all duration-200 disabled:opacity-50"
          >
            {isAdding ? "Adding…" : "Add to Cart"}
          </button>
        </div>
      </div>
    </Reveal>
  );
}

function WishlistSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="bg-[var(--color-bg-card)] rounded-2xl overflow-hidden border border-[var(--color-border)]">
          <div className="aspect-square skeleton" />
          <div className="p-4 space-y-2">
            <div className="h-3 rounded skeleton w-1/3" />
            <div className="h-4 rounded skeleton w-3/4" />
            <div className="h-5 rounded skeleton w-1/2" />
            <div className="h-9 rounded-xl skeleton" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function WishlistPage() {
  const { data, isLoading, isError } = useWishlist();
  const products = (data?.data ?? []) as Product[];

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text-primary)]">
      <div className="max-w-screen-xl mx-auto px-5 py-8">
        <Reveal>
          <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Wishlist" }]} />
          <h1 className="font-display text-3xl font-semibold text-[var(--color-text-primary)] mt-1 mb-8">
            Wishlist
            {products.length > 0 && (
              <span className="ml-3 text-base font-normal text-[var(--color-text-muted)]">
                ({products.length} {products.length === 1 ? "item" : "items"})
              </span>
            )}
          </h1>
        </Reveal>

        {isLoading ? (
          <WishlistSkeleton />
        ) : isError ? (
          <p className="text-[var(--color-text-secondary)] text-sm text-center py-20">
            Failed to load wishlist.
          </p>
        ) : products.length === 0 ? (
          <EmptyState
            icon={WISH_EMPTY_ICON}
            title="Your wishlist is empty"
            description="Save products you love and find them here later."
            actionLabel="Discover Products"
            actionHref="/products"
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((product, i) => (
              <WishlistCard key={product._id} product={product} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
