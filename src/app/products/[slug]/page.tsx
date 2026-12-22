import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getPublicProductBySlug,
  getPublicProducts,
} from "@/lib/data/storefront";
import { getCurrentAdminProfile } from "@/lib/auth";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import { ProductCard } from "@/components/storefront/ProductCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await getPublicProductBySlug(slug);
  if (!res) return { title: "Product Not Found" };
  return {
    title: res.product.title,
    description: res.product.subtitle,
  };
}

export default async function ProductDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { slug } = await params;
  const { preview } = await searchParams;

  const isAdminPreview =
    preview === "1" ? Boolean(await getCurrentAdminProfile()) : false;

  const [res, allProducts] = await Promise.all([
    getPublicProductBySlug(slug, { allowPreview: isAdminPreview }),
    getPublicProducts(),
  ]);

  if (!res) notFound();

  const { product, isPreview } = res;
  const related = allProducts.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 sm:py-10 lg:px-10 lg:py-10 lg:pb-14">
      {isPreview && (
        <div className="mb-5 border border-[var(--accent-blush-deep)] bg-[var(--accent-blush)]/25 px-4 py-3 text-xs text-[var(--text-mocha)]">
          <strong>Admin Preview Mode:</strong> This product is not published
          yet and is hidden from public visitors.
        </div>
      )}

      <ProductDetailClient product={product} />

      {related.length > 0 && (
        <section className="mt-14 border-t border-[var(--border-hairline)] pt-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
            Pair With
          </p>
          <h2 className="mt-2 font-editorial text-3xl text-[var(--text-mocha)]">
            More Handmade Keepsakes
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
