"use client";

import Image from "next/image";
import Link from "next/link";
import { CartProduct } from "@/types/cart";
import { useRemoveCartItem, useUpdateCartItem } from "@/hooks/useCart";

interface CartItemProps { item: CartProduct }

export default function CartItem({ item }: CartItemProps) {
  const { mutate: removeItem, isPending: isRemoving } = useRemoveCartItem();
  const { mutate: updateItem, isPending: isUpdating  } = useUpdateCartItem();

  // Route API requires product._id for both DELETE and PUT — not the cart item's own _id
  const handleDecrease = () => {
    if (item.count <= 1 || isUpdating) return;
    updateItem({ itemId: item.product._id, count: item.count - 1 });
  };

  const handleIncrease = () => {
    if (isUpdating) return;
    updateItem({ itemId: item.product._id, count: item.count + 1 });
  };

  const handleRemove = () => {
    // Pass product._id — Route API: DELETE /api/v1/cart/:productId
    removeItem(item.product._id);
  };
  const imageSrc =
  typeof item?.product?.imageCover === "string" &&
  item.product.imageCover.trim().length > 0
    ? item.product.imageCover
    : "/images/placeholder.png";

  return (
    <div
      className={`flex gap-4 py-5 border-b border-[var(--color-border)] transition-all duration-300 ${
        isRemoving ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Image */}
      <Link href={`/products/${item.product._id}`} className="flex-shrink-0">
        <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-[var(--color-bg-raised)] border border-[var(--color-border)]">
        <Image
  key={imageSrc}
  src={imageSrc}
  alt={item?.product?.title || "Product image"}
  fill
  unoptimized
  sizes="80px"
  className="object-cover hover:scale-105 transition-transform duration-300"
/>
        </div>
      </Link>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              href={`/products/${item.product._id}`}
              className="text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors line-clamp-2 leading-snug"
            >
              {item.product.title}
            </Link>
            {item.product.category && (
              <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                {item.product.category.name}
              </p>
            )}
          </div>

          {/* Remove button */}
          <button
            onClick={handleRemove}
            disabled={isRemoving}
            aria-label="Remove item"
            className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-40"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <div className="flex items-center justify-between mt-3">
          {/* Quantity controls */}
          <div className="flex items-center border border-[var(--color-border-mid)] rounded-lg overflow-hidden">
            <button
              onClick={handleDecrease}
              disabled={item.count <= 1 || isUpdating}
              className="w-8 h-8 flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-raised)] transition-colors disabled:opacity-30 text-lg leading-none select-none"
            >
              −
            </button>

            <span className="w-9 text-center text-sm font-medium text-[var(--color-text-primary)] tabular-nums">
              {isUpdating ? (
                <svg className="w-3.5 h-3.5 mx-auto animate-spin text-[var(--color-accent)]" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                </svg>
              ) : item.count}
            </span>

            <button
              onClick={handleIncrease}
              disabled={isUpdating}
              className="w-8 h-8 flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-raised)] transition-colors text-lg leading-none select-none"
            >
              +
            </button>
          </div>

          {/* Price */}
          <div className="text-right">
            <p className="text-sm font-semibold text-[var(--color-text-primary)]">
              EGP {(item.price * item.count).toLocaleString()}
            </p>
            <p className="text-xs text-[var(--color-text-muted)]">
              EGP {item.price.toLocaleString()} each
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
