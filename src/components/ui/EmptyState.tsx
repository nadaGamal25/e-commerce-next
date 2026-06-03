import Link from "next/link";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

const DEFAULT_ICON = (
  <svg className="w-10 h-10 text-[var(--color-text-muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
  </svg>
);

export default function EmptyState({
  icon = DEFAULT_ICON,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-28 text-center">
      {/* Icon circle */}
      <div className="w-20 h-20 rounded-full bg-[var(--color-bg-card)] border border-[var(--color-border)] flex items-center justify-center mb-5">
        {icon}
      </div>

      <h2 className="font-display text-xl font-semibold text-[var(--color-text-primary)] mb-2">
        {title}
      </h2>

      {description && (
        <p className="text-sm text-[var(--color-text-secondary)] mb-8 max-w-xs leading-relaxed">
          {description}
        </p>
      )}

      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="inline-flex items-center gap-2 bg-[var(--color-accent)] text-zinc-950 font-semibold text-sm px-6 py-3 rounded-xl hover:opacity-90 transition-all active:scale-95"
        >
          {actionLabel}
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </Link>
      )}

      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 bg-[var(--color-accent)] text-zinc-950 font-semibold text-sm px-6 py-3 rounded-xl hover:opacity-90 transition-all active:scale-95"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
