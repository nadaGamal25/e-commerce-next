/**
 * toast.ts
 * Re-exports sonner's toast with pre-styled variants matching our design tokens.
 * Import this instead of sonner directly for consistent toasts everywhere.
 *
 * Usage:
 *   import { toast } from "@/lib/toast";
 *   toast.success("Added to cart!");
 *   toast.error("Something went wrong.");
 *   toast.loading("Placing order...");
 */

import { toast as sonnerToast } from "sonner";

export const toast = {
  success: (message: string, description?: string) =>
    sonnerToast.success(message, {
      description,
      icon: "✓",
      style: {
        background:   "var(--color-bg-raised)",
        border:       "1px solid rgba(74,222,128,0.25)",
        color:        "var(--color-text-primary)",
      },
    }),

  error: (message: string, description?: string) =>
    sonnerToast.error(message, {
      description,
      style: {
        background:   "var(--color-bg-raised)",
        border:       "1px solid rgba(248,113,113,0.25)",
        color:        "var(--color-text-primary)",
      },
    }),

  info: (message: string) =>
    sonnerToast(message, {
      style: {
        background: "var(--color-bg-raised)",
        border:     "1px solid var(--color-border-mid)",
        color:      "var(--color-text-primary)",
      },
    }),

  loading: (message: string) =>
    sonnerToast.loading(message, {
      style: {
        background: "var(--color-bg-raised)",
        border:     "1px solid var(--color-border-mid)",
        color:      "var(--color-text-primary)",
      },
    }),

  promise: sonnerToast.promise,
  dismiss: sonnerToast.dismiss,
};