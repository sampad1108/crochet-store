"use client";

import { Heart } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { cn } from "@/lib/utils";

interface WishlistButtonProps {
  productId: string;
  productTitle?: string;
  variant?: "icon" | "pill";
  className?: string;
}

export function WishlistButton({
  productId,
  productTitle,
  variant = "icon",
  className,
}: WishlistButtonProps) {
  const { isWishlisted, toggleWishlist } = useStore();
  const saved = isWishlisted(productId);

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={() => toggleWishlist(productId, productTitle)}
        aria-pressed={saved}
        className={cn(
          "inline-flex items-center justify-center gap-2 border border-[var(--border-strong)] px-5 py-3.5 text-xs font-medium uppercase tracking-[0.14em] transition-colors",
          saved
            ? "bg-[var(--accent-blush)]/35 border-[var(--accent-blush-deep)] text-[var(--text-mocha)]"
            : "bg-transparent text-[var(--text-mocha)] hover:bg-[var(--bg-cream)]",
          className
        )}
      >
        <Heart
          className={cn(
            "h-4 w-4 transition-transform",
            saved && "fill-[var(--accent-blush-deep)] text-[var(--accent-blush-deep)] scale-110"
          )}
        />
        <span>{saved ? "Saved to Wishlist" : "Save to Wishlist"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(productId, productTitle);
      }}
      aria-label={saved ? `Remove ${productTitle ?? "item"} from wishlist` : `Save ${productTitle ?? "item"} to wishlist`}
      aria-pressed={saved}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-ivory)]/95 text-[var(--text-mocha)] transition-all hover:border-[var(--text-mocha)] focus-visible:outline-2 focus-visible:outline-[var(--text-mocha)]",
        className
      )}
    >
      <Heart
        className={cn(
          "h-4 w-4 transition-all duration-300",
          saved
            ? "fill-[var(--accent-blush-deep)] text-[var(--accent-blush-deep)] scale-110"
            : "text-[var(--text-mocha)]"
        )}
      />
    </button>
  );
}
