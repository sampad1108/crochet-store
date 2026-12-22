import type { Metadata } from "next";
import { getPublicCategories } from "@/lib/data/storefront";
import { CategoryCard } from "@/components/storefront/CategoryCard";
import { EmptyState } from "@/components/ui/EmptyState";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Explore our curated crochet collections: bouquets, individual flowers, plushies, keychains, accessories, and personalized gifts.",
};

export default async function CollectionsPage() {
  const categories = await getPublicCategories();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
      <div className="max-w-2xl border-b border-[var(--border-hairline)] pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
          Curated Editions
        </p>
        <h1 className="mt-2 font-editorial text-4xl text-[var(--text-mocha)] sm:text-5xl">
          Collections
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-cocoa)] sm:text-base">
          Distinct worlds of slow-crafted cotton yarn—designed for gifting,
          decorating, and keeping close.
        </p>
      </div>

      <div className="mt-10">
        {categories.length === 0 ? (
          <EmptyState
            eyebrow="Collections"
            title="Collections are being curated"
            description="Check back soon or send a custom crochet enquiry."
            actionLabel="Request Custom Design"
            actionHref="/custom-orders"
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                aspectClass="aspect-[4/5]"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
