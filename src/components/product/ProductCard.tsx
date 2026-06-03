"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Product } from "@/types/product";
import StarRating from "@/components/ui/StarRating";
import { useIsInWishlist, useWishlistToggle } from "@/hooks/useWishlist";
import { useAddToCart } from "@/hooks/useCart";

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  onAddToWishlist?: (product: Product) => void;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [imgError, setImgError] = useState(false);

  // All state read from React Query cache — no Zustand, no props
  const isInWishlist            = useIsInWishlist(product._id);
  const { toggle: toggleWish, isPending: wishPending } = useWishlistToggle();
  const { mutate: addToCart,  isPending: cartPending  } = useAddToCart();

  const hasDiscount = product.priceAfterDiscount && product.priceAfterDiscount < product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - product.priceAfterDiscount!) / product.price) * 100)
    : 0;

  const handleCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart(product._id);
  };

  const handleWish = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleWish(product._id);
  };

  return (
    <Link href={`/products/${product._id}`} className="group block h-full">
      <article className="h-full flex flex-col bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl overflow-hidden card-hover">

        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-[var(--color-bg-raised)] flex-shrink-0">
          {!imgError ? (
            <Image
              src={product.imageCover}
              alt={product.title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-700 group-hover:scale-110"
              onError={() => setImgError(true)}
              placeholder="blur"
              blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[var(--color-text-muted)]">
              <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01"/>
              </svg>
            </div>
          )}

          {/* Discount badge */}
          {hasDiscount && (
            <span className="absolute top-3 left-3 bg-[var(--color-accent)] text-zinc-950 text-[10px] font-bold px-2 py-0.5 rounded-full">
              -{discountPct}%
            </span>
          )}

          {/* Wishlist button */}
          <button
            onClick={handleWish}
            disabled={wishPending}
            aria-label={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
            className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 disabled:opacity-50 ${
              isInWishlist
                ? "bg-red-500 text-white opacity-100"
                : "bg-[var(--color-bg-card)]/80 backdrop-blur-sm text-[var(--color-text-muted)] opacity-0 group-hover:opacity-100 hover:text-red-400"
            }`}
          >
            <svg className="w-3.5 h-3.5" fill={isInWishlist ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
            </svg>
          </button>

          {/* Add to cart overlay */}
          <div className="absolute bottom-0 inset-x-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out-expo">
            <button
              onClick={handleCart}
              disabled={cartPending}
              className="w-full py-3 text-[13px] font-semibold bg-[var(--color-bg-raised)]/95 backdrop-blur-sm text-[var(--color-text-primary)] hover:bg-[var(--color-accent)] hover:text-zinc-950 transition-colors disabled:opacity-50"
            >
              {cartPending ? "Adding…" : "Add to Cart"}
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="p-4 flex flex-col flex-1">
          {product.category && (
            <span className="text-[10px] font-semibold text-[var(--color-text-muted)] uppercase tracking-[0.1em]">
              {product.category.name}
            </span>
          )}
          <h3 className="mt-1 text-[13px] font-medium text-[var(--color-text-secondary)] line-clamp-2 leading-snug group-hover:text-[var(--color-text-primary)] transition-colors flex-1">
            {product.title}
          </h3>
          <div className="mt-2">
            <StarRating rating={product.ratingsAverage} count={product.ratingsQuantity} size="sm" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              EGP {(product.priceAfterDiscount ?? product.price).toLocaleString()}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[var(--color-text-muted)] line-through">
                EGP {product.price.toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
}
