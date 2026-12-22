import Link from "next/link";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  eyebrow?: string;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  eyebrow = "Nothing here yet",
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "mx-auto max-w-lg border border-[var(--border-hairline)] bg-[var(--bg-cream)]/60 px-6 py-12 text-center",
        className
      )}
    >
      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--text-cocoa)]">
        {eyebrow}
      </p>
      <h3 className="mt-2 font-editorial text-2xl text-[var(--text-mocha)] sm:text-3xl">
        {title}
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-[var(--text-cocoa)]">
        {description}
      </p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-6 inline-flex items-center justify-center bg-[var(--text-mocha)] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)] transition-colors hover:bg-[#3A2B26]"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionHref && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 inline-flex items-center justify-center bg-[var(--text-mocha)] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)] transition-colors hover:bg-[#3A2B26]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
