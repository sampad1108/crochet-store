import { Suspense } from "react";
import type { Metadata } from "next";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";

export const metadata: Metadata = {
  title: "Shop All Handmade Crochet",
  description:
    "Browse handmade crochet bouquets, individual flower stems, plushies, keychains, accessories, and personalized gifts.",
};

export default function ShopPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
      <div className="max-w-2xl border-b border-[var(--border-hairline)] pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
          Handmade Catalogue
        </p>
        <h1 className="mt-2 font-editorial text-4xl text-[var(--text-mocha)] sm:text-5xl">
          Shop All Pieces
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-cocoa)] sm:text-base">
          Every piece is crocheted by hand in small batches. Filter by
          collection, occasion, or ready-to-ship availability.
        </p>
      </div>

      <div className="mt-10">
        <Suspense
          fallback={
            <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          }
        >
          <ShopCatalogClient />
        </Suspense>
      </div>
    </div>
  );
}
