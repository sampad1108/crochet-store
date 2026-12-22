import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import {
  getPublicCategoryBySlug,
  getPublicProducts,
} from "@/lib/data/storefront";
import { ProductCard } from "@/components/storefront/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getPublicCategoryBySlug(slug);
  if (!category) return { title: "Collection Not Found" };
  return {
    title: category.name,
    description: category.description,
  };
}

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [category, allProducts] = await Promise.all([
    getPublicCategoryBySlug(slug),
    getPublicProducts(),
  ]);

  if (!category) notFound();

  const products = allProducts.filter((p) => p.categorySlug === slug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
      <div className="flex flex-col justify-between gap-6 border-b border-[var(--border-hairline)] pb-8 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
            {category.eyebrow}
          </p>
          <h1 className="mt-2 font-editorial text-4xl text-[var(--text-mocha)] sm:text-5xl">
            {category.name}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-cocoa)] sm:text-base">
            {category.description}
          </p>
        </div>
        <Link
          href="/collections"
          className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-mocha)] underline underline-offset-4"
        >
          All Collections
        </Link>
      </div>

      <div className="mt-10">
        {products.length === 0 ? (
          <EmptyState
            title="New pieces are being stitched"
            description="Check back soon or browse our full studio catalogue."
            actionLabel="Browse All Pieces"
            actionHref="/shop"
          />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
