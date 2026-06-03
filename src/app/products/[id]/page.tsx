"use client";

import { useState } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { useProductById } from "@/hooks/useProducts";
import { useAddToCart } from "@/hooks/useCart";
import { useWishlistToggle } from "@/hooks/useWishlist";
import { useWishlistStore } from "@/store/wishlistStore";
import StarRating from "@/components/ui/StarRating";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Reveal from "@/components/motion/Reveal";
import { use } from "react";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default function ProductDetailPage({ params }: Props) {
  const { id } = use(params);

  const { data, isLoading, isError }               = useProductById(id);
  const { mutate: addToCart,  isPending: cartPending } = useAddToCart();
  const { toggle: toggleWish, isPending: wishPending } = useWishlistToggle();
  const isInWishlist = useWishlistStore((s) => s.isInWishlist(id));

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity]           = useState(1);

  /* ── Loading skeleton ──────────────────────────────────────────── */
  if (isLoading) {
    return (
      <div className="max-w-screen-xl mx-auto px-5 py-8">
        <div className="flex flex-col lg:flex-row gap-10">
          <div className="lg:w-1/2 space-y-3">
            <div className="aspect-square rounded-2xl skeleton" />
            <div className="flex gap-2">
              {[...Array(4)].map((_, i) => <div key={i} className="w-16 h-16 rounded-xl skeleton" />)}
            </div>
          </div>
          <div className="lg:w-1/2 space-y-4 pt-2">
            {[["w-1/4","h-3"],["w-3/4","h-7"],["w-1/3","h-4"],["w-1/4","h-8"]].map(([w,h],i)=>(
              <div key={i} className={`${h} ${w} rounded skeleton`} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError || !data?.data) return notFound();

  const product     = data.data;
  const allImages   = [product.imageCover, ...(product.images ?? [])].filter(Boolean);
  const hasDiscount = product.priceAfterDiscount && product.priceAfterDiscount < product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - product.priceAfterDiscount!) / product.price) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text-primary)]">
      <div className="max-w-screen-xl mx-auto px-5 py-8">

        <Reveal>
          <Breadcrumb items={[
            { label: "Home",     href: "/" },
            { label: "Products", href: "/products" },
            { label: product.category?.name ?? "Category", href: `/categories/${product.category?._id}` },
            { label: product.title },
          ]} />
        </Reveal>

        <div className="flex flex-col lg:flex-row gap-12 mt-4">

          {/* ── Image gallery ──────────────────────────────────────── */}
          <Reveal direction="left" className="lg:w-1/2">
            <div className="space-y-3">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-[var(--color-bg-raised)] border border-[var(--color-border)]">
                <Image
                  src={allImages[selectedImage] ?? product.imageCover}
                  alt={product.title}
                  fill priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                {hasDiscount && (
                  <span className="absolute top-4 left-4 bg-[var(--color-accent)] text-zinc-950 text-xs font-bold px-2.5 py-1.5 rounded-full">
                    {discountPct}% OFF
                  </span>
                )}
              </div>

              {allImages.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {allImages.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedImage(i)}
                      className={`relative w-16 h-16 flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all ${
                        selectedImage === i
                          ? "border-[var(--color-accent)]"
                          : "border-[var(--color-border)] hover:border-[var(--color-border-mid)]"
                      }`}
                    >
                      <Image src={img} alt={`View ${i + 1}`} fill sizes="64px" className="object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Reveal>

          {/* ── Product info ───────────────────────────────────────── */}
          <Reveal direction="right" delay={80} className="lg:w-1/2">
            <div>
              {/* Category / brand */}
              <div className="flex items-center gap-2 mb-2">
                {product.category && (
                  <span className="text-[10px] font-semibold text-[var(--color-text-muted)] uppercase tracking-[0.15em]">
                    {product.category.name}
                  </span>
                )}
                {product.brand && (
                  <>
                    <span className="text-[var(--color-text-muted)]">·</span>
                    <span className="text-[10px] font-semibold text-[var(--color-text-muted)] uppercase tracking-[0.15em]">
                      {product.brand.name}
                    </span>
                  </>
                )}
              </div>

              <h1 className="font-display text-3xl font-semibold text-[var(--color-text-primary)] leading-tight">
                {product.title}
              </h1>

              <div className="mt-3">
                <StarRating rating={product.ratingsAverage} count={product.ratingsQuantity} size="md" />
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3 mt-5">
                <span className="text-3xl font-bold text-[var(--color-text-primary)]">
                  EGP {(product.priceAfterDiscount ?? product.price).toLocaleString()}
                </span>
                {hasDiscount && (
                  <span className="text-lg text-[var(--color-text-muted)] line-through">
                    EGP {product.price.toLocaleString()}
                  </span>
                )}
              </div>

              {/* Stock */}
              <p className={`mt-2 text-sm font-medium ${product.quantity > 0 ? "text-[var(--color-accent)]" : "text-red-400"}`}>
                {product.quantity > 0
                  ? `✓ In Stock (${product.quantity} available)`
                  : "✗ Out of Stock"}
              </p>

              <p className="mt-5 text-sm text-[var(--color-text-secondary)] leading-relaxed">
                {product.description}
              </p>

              <div className="border-t border-[var(--color-border)] my-6" />

              {/* Qty + Actions */}
              <div className="flex items-center gap-3">
                {/* Quantity */}
                {/* <div className="flex items-center border border-[var(--color-border-mid)] rounded-xl overflow-hidden">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-11 flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-raised)] transition-colors text-lg"
                  >−</button>
                  <span className="w-10 text-center text-sm font-medium text-[var(--color-text-primary)]">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.quantity, q + 1))}
                    className="w-10 h-11 flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-raised)] transition-colors text-lg"
                  >+</button>
                </div> */}

                {/* Add to Cart */}
                <button
                  onClick={() => addToCart(product._id)}
                  disabled={product.quantity === 0 || cartPending}
                  className="flex-1 h-11 rounded-xl font-semibold text-sm bg-[var(--color-accent)] hover:opacity-90 text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
                >
                  {cartPending ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                      </svg>
                      Adding…
                    </span>
                  ) : "Add to Cart"}
                </button>

                {/* Wishlist */}
                <button
                  onClick={() => toggleWish(product._id)}
                  disabled={wishPending}
                  aria-label={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
                  className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-all ${
                    isInWishlist
                      ? "bg-red-500/10 border-red-500/40 text-red-400"
                      : "border-[var(--color-border-mid)] text-[var(--color-text-muted)] hover:text-red-400 hover:border-red-500/40"
                  }`}
                >
                  <svg className="w-5 h-5" fill={isInWishlist ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
                  </svg>
                </button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 mt-6">
                {[
                  { label: "Sold",    value: product.sold?.toLocaleString() ?? "0" },
                  { label: "Reviews", value: product.ratingsQuantity?.toLocaleString() ?? "0" },
                  { label: "Rating",  value: `${product.ratingsAverage?.toFixed(1)} / 5` },
                ].map((stat) => (
                  <div key={stat.label} className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-xl p-3 text-center">
                    <p className="text-base font-semibold text-[var(--color-text-primary)]">{stat.value}</p>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
