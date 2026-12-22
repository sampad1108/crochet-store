"use client";

import Image from "next/image";
import Link from "next/link";
import { Eye, ShoppingBag, Sparkles } from "lucide-react";
import type { Product } from "@/types/storefront";
import { useStore } from "@/components/providers/StoreProvider";
import { WishlistButton } from "@/components/ui/WishlistButton";
import { formatAvailabilityLabel, formatPrice } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, openQuickView, openCart } = useStore();
  const primaryImage = product.images[0];
  const secondaryImage = product.images[1];
  const defaultVariant = product.variants[0];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      image: primaryImage?.url ?? "/images/hero-bouquet.jpg",
      variantId: defaultVariant?.id ?? "default",
      variantName: defaultVariant?.name ?? "Standard",
      pricePaise: defaultVariant?.pricePaise ?? product.pricePaise,
      quantity: 1,
      availability: product.availability,
      leadTimeDays: product.leadTimeDays,
    });
    openCart();
  };

  const defaultPricePaise = defaultVariant?.pricePaise ?? product.pricePaise;
  const hasDiscount =
    typeof product.compareAtPricePaise === "number" &&
    product.compareAtPricePaise > defaultPricePaise;

  return (
    <article className="group flex flex-col justify-between">
      <div>
        {/* Image Frame */}
        <div className="relative aspect-[4/5] w-full overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-cream)]">
          <Link
            href={`/products/${product.slug}`}
            className="block h-full w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-mocha)]"
          >
            {primaryImage ? (
              <Image
                src={primaryImage.url}
                alt={primaryImage.alt}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-[var(--text-muted)]">
                No image
              </div>
            )}
            {secondaryImage && (
              <Image
                src={secondaryImage.url}
                alt={secondaryImage.alt}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
            )}
          </Link>

          {/* Top-left availability badge */}
          <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col gap-1">
            <span
              className={
                product.availability === "ready_to_ship"
                  ? "border border-[var(--border-hairline)] bg-[var(--bg-ivory)]/95 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--accent-sage-deep)]"
                  : "border border-[var(--border-hairline)] bg-[var(--bg-ivory)]/95 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--text-cocoa)]"
              }
            >
              {formatAvailabilityLabel(product.availability, product.leadTimeDays)}
            </span>
          </div>

          {/* Top-right accessible wishlist button */}
          <div className="absolute right-2.5 top-2.5 z-10">
            <WishlistButton productId={product.id} productTitle={product.title} />
          </div>
        </div>

        {/* Product Meta */}
        <div className="mt-3.5 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--text-cocoa)]">
            <span>{product.categoryName}</span>
            {product.isCustomizable && (
              <span className="inline-flex items-center gap-1 text-[var(--accent-blush-deep)]">
                <Sparkles className="h-3 w-3" />
                <span>Customizable</span>
              </span>
            )}
          </div>

          <Link
            href={`/products/${product.slug}`}
            className="block font-editorial text-xl leading-snug text-[var(--text-mocha)] transition-colors hover:text-[var(--accent-blush-deep)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-mocha)]"
          >
            {product.title}
          </Link>

          <div className="flex items-baseline gap-2 pt-0.5">
            <span className="text-sm font-semibold text-[var(--text-mocha)] tabular-nums">
              {formatPrice(defaultPricePaise)}
            </span>
            {hasDiscount && product.compareAtPricePaise && (
              <span className="text-xs text-[var(--text-muted)] line-through tabular-nums">
                {formatPrice(product.compareAtPricePaise)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Always-visible, uncluttered ordering & quick view bar */}
      <div className="mt-3.5 flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleQuickAdd}
          className="flex h-10 flex-1 items-center justify-center gap-1.5 bg-[var(--text-mocha)] px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--bg-ivory)] transition-colors hover:bg-[#3A2B26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-mocha)]"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          <span>Add to Bag</span>
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            openQuickView(product);
          }}
          aria-label={`Quick view ${product.title}`}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-ivory)] text-[var(--text-mocha)] transition-colors hover:bg-[var(--bg-cream)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-mocha)]"
        >
          <Eye className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
