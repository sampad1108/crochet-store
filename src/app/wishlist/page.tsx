"use client";

import Link from "next/link";
import { useStore } from "@/components/providers/StoreProvider";
import { useStoreConfig } from "@/components/providers/StoreConfigProvider";
import { ProductCard } from "@/components/storefront/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";

export default function WishlistPage() {
  const { wishlistIds } = useStore();
  const { liveProducts } = useStoreConfig();
  const savedProducts = liveProducts.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
            Saved Keepsakes
          </p>
          <h1 className="mt-2 font-editorial text-4xl text-[var(--text-mocha)] sm:text-5xl">
            Your Wishlist
          </h1>
          <p className="mt-2 text-sm text-[var(--text-cocoa)]">
            Saved in your browser with no account required. Move any piece to
            your bag or order directly via WhatsApp or Instagram.
          </p>
        </div>
        <Link
          href="/shop"
          className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-mocha)] underline underline-offset-4"
        >
          Continue Browsing
        </Link>
      </div>

      <div className="mt-10">
        {savedProducts.length === 0 ? (
          <EmptyState
            eyebrow="Empty Wishlist"
            title="No pieces saved yet"
            description="Tap the heart icon on any crochet bouquet, plushie, or stem to keep it here for later."
            actionLabel="Explore Collection"
            actionHref="/shop"
          />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {savedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
