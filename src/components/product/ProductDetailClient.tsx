"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { Product } from "@/types/storefront";
import { useStore } from "@/components/providers/StoreProvider";
import { WishlistButton } from "@/components/ui/WishlistButton";
import { SafeMarkdown } from "@/components/ui/SafeMarkdown";
import { MessagingOrderDialog } from "@/components/storefront/MessagingOrderDialog";
import { generateEnquiryRef } from "@/lib/enquiry";
import { formatAvailabilityLabel, formatPrice, cn } from "@/lib/utils";

export function ProductDetailClient({ product }: { product: Product }) {
  const { addToCart, openCart } = useStore();
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? ""
  );
  const [quantity, setQuantity] = useState(1);

  const [customValues, setCustomValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const field of product.customizationFields ?? []) {
      if (field.isRequired && field.options && field.options.length > 0) {
        initial[field.label] = field.options[0];
      }
    }
    return initial;
  });

  const [giftMessage, setGiftMessage] = useState("");
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [enquiryRef, setEnquiryRef] = useState(() => generateEnquiryRef());

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight" && product.images.length > 1) {
        setActiveImageIdx((i) => (i + 1) % product.images.length);
      }
      if (e.key === "ArrowLeft" && product.images.length > 1) {
        setActiveImageIdx(
          (i) => (i - 1 + product.images.length) % product.images.length
        );
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, product.images.length]);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const baseOrVariantPricePaise =
    activeVariant?.pricePaise ?? product.pricePaise;

  const visibleCustomizationFields = (product.customizationFields ?? []).filter(
    (field) => field.label.trim().toLowerCase() !== "gift message"
  );

  const customizationExtraPaise = visibleCustomizationFields.reduce(
    (sum, field) => {
      const val = customValues[field.label];
      if (field.additionalPricePaise && val && val.trim() !== "") {
        return sum + field.additionalPricePaise;
      }
      return sum;
    },
    0
  );

  const unitPricePaise = baseOrVariantPricePaise + customizationExtraPaise;

  // Crossed-out original price is only valid if it is strictly greater than the selected variant's base price
  const showCompareAtPrice =
    typeof product.compareAtPricePaise === "number" &&
    product.compareAtPricePaise > baseOrVariantPricePaise;

  const activeImage = product.images[activeImageIdx] ?? product.images[0];

  const buildCustomizationSummary = () => {
    const noteParts = Object.entries(customValues)
      .filter(([, val]) => val.trim() !== "")
      .map(([k, val]) => `${k}: ${val.trim()}`);
    return noteParts.length > 0 ? noteParts.join(" · ") : undefined;
  };

  const handleAddToBag = () => {
    const customSummary = buildCustomizationSummary();
    const combinedNote = [
      customSummary,
      giftMessage.trim() ? `Gift Message: ${giftMessage.trim()}` : "",
    ]
      .filter(Boolean)
      .join(" · ");

    addToCart({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      image: product.images[0]?.url ?? "/images/hero-bouquet.jpg",
      variantId: activeVariant?.id ?? "default",
      variantName: activeVariant?.name ?? "Standard",
      pricePaise: unitPricePaise,
      quantity,
      availability: product.availability,
      leadTimeDays: product.leadTimeDays,
      customizationNote: combinedNote || undefined,
    });
    openCart();
  };

  const handleDirectOrder = () => {
    setEnquiryRef(generateEnquiryRef());
    setOrderModalOpen(true);
  };

  return (
    <div>
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-cocoa)]"
      >
        <Link href="/" className="hover:text-[var(--text-mocha)]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/collections/${product.categorySlug}`}
          className="hover:text-[var(--text-mocha)]"
        >
          {product.categoryName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-[var(--text-mocha)]">{product.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Sticky Image & Video Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 lg:self-start">
          <div className="group relative aspect-[4/5] w-full overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-cream)]">
            {activeImage ? (
              <Image
                src={activeImage.url}
                alt={activeImage.alt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                onClick={() => setIsZoomed((z) => !z)}
                className={cn(
                  "cursor-zoom-in object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isZoomed ? "scale-150 cursor-zoom-out" : "group-hover:scale-[1.03]"
                )}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[var(--text-muted)]">
                No product image
              </div>
            )}

            {activeImage && (
              <div className="absolute bottom-3 right-3 flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsZoomed((z) => !z)}
                  aria-label={isZoomed ? "Zoom out" : "Zoom in"}
                  className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-ivory)]/92 text-[var(--text-mocha)] transition-colors hover:bg-[var(--bg-cream)]"
                >
                  {isZoomed ? (
                    <ZoomOut className="h-4 w-4" />
                  ) : (
                    <ZoomIn className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Open fullscreen image"
                  className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-ivory)]/92 text-[var(--text-mocha)] transition-colors hover:bg-[var(--bg-cream)]"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-2.5">
              {product.images.map((img, i) => (
                <button
                  key={`${img.url}-${i}`}
                  type="button"
                  onClick={() => {
                    setActiveImageIdx(i);
                    setIsZoomed(false);
                  }}
                  className={cn(
                    "relative aspect-[4/5] overflow-hidden border transition-all",
                    i === activeImageIdx
                      ? "border-[var(--text-mocha)] ring-1 ring-[var(--text-mocha)]"
                      : "border-[var(--border-hairline)] opacity-65 hover:opacity-100"
                  )}
                >
                  <Image
                    src={img.url}
                    alt={img.alt}
                    fill
                    sizes="100px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {product.videos && product.videos.length > 0 && (
            <div className="mt-3 space-y-3">
              {product.videos.map((vid, idx) => (
                <div
                  key={`${vid.url}-${idx}`}
                  className="overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-cream)]"
                >
                  <video
                    src={vid.url}
                    controls
                    playsInline
                    className="max-h-80 w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Configuration & Details */}
        <div className="lg:col-span-6">
          <div className="border-b border-[var(--border-hairline)] pb-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--text-cocoa)]">
              {product.categoryName} ·{" "}
              {formatAvailabilityLabel(
                product.availability,
                product.leadTimeDays
              )}
            </p>
            <h1 className="mt-2 font-editorial text-3xl text-[var(--text-mocha)] sm:text-4xl">
              {product.title}
            </h1>
            {product.subtitle && (
              <p className="mt-1.5 text-sm text-[var(--text-cocoa)]">
                {product.subtitle}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-medium tabular-nums text-[var(--text-mocha)]">
                {formatPrice(unitPricePaise)}
              </span>
              {showCompareAtPrice && product.compareAtPricePaise && (
                <span className="text-sm text-[var(--text-muted)] line-through tabular-nums">
                  {formatPrice(product.compareAtPricePaise)}
                </span>
              )}
              {customizationExtraPaise > 0 && (
                <span className="text-xs text-[var(--text-cocoa)]">
                  (includes +{formatPrice(customizationExtraPaise)} customization)
                </span>
              )}
            </div>
          </div>

          {/* Variant Selector */}
          {product.variants.length > 0 && (
            <div className="mt-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-mocha)]">
                Select Size / Style
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.variants.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={cn(
                      "border px-4 py-2 text-xs font-medium transition-colors",
                      variant.id === activeVariant?.id
                        ? "border-[var(--text-mocha)] bg-[var(--text-mocha)] text-[var(--bg-ivory)]"
                        : "border-[var(--border-strong)] bg-[var(--bg-ivory)] text-[var(--text-mocha)] hover:bg-[var(--bg-cream)]"
                    )}
                  >
                    <span>{variant.name}</span>
                    {variant.pricePaise !== undefined && (
                      <span className="ml-1.5 opacity-80">
                        ({formatPrice(variant.pricePaise)})
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Customization Fields */}
          {product.isCustomizable && visibleCustomizationFields.length > 0 && (
              <div className="mt-5 space-y-3.5 border border-[var(--border-hairline)] bg-[var(--bg-cream)]/55 p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-mocha)]">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--accent-blush-deep)]" />
                  <span>Personalize This Piece</span>
                </p>
                {visibleCustomizationFields.map((field) => (
                  <div key={field.label}>
                    <label className="flex items-center justify-between text-xs font-medium text-[var(--text-cocoa)]">
                      <span>
                        {field.label}
                        {field.isRequired ? " *" : ""}
                      </span>
                      {field.additionalPricePaise ? (
                        <span className="text-[11px] font-semibold text-[var(--text-mocha)]">
                          +{formatPrice(field.additionalPricePaise)} per item
                        </span>
                      ) : null}
                    </label>
                    {(field.type === "select" || field.type === "swatch") &&
                    field.options &&
                    field.options.length > 0 ? (
                      <select
                        value={customValues[field.label] ?? ""}
                        onChange={(e) =>
                          setCustomValues((prev) => ({
                            ...prev,
                            [field.label]: e.target.value,
                          }))
                        }
                        className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-3 py-2 text-sm text-[var(--text-mocha)] focus:border-[var(--text-mocha)] focus:outline-none"
                      >
                        {!field.isRequired && (
                          <option value="">None (Standard)</option>
                        )}
                        {field.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                            {field.additionalPricePaise
                              ? ` (+${formatPrice(field.additionalPricePaise)})`
                              : ""}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={customValues[field.label] ?? ""}
                        onChange={(e) =>
                          setCustomValues((prev) => ({
                            ...prev,
                            [field.label]: e.target.value,
                          }))
                        }
                        placeholder="Optional note..."
                        className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-3 py-2 text-sm text-[var(--text-mocha)] placeholder:text-[var(--text-muted)] focus:border-[var(--text-mocha)] focus:outline-none"
                      />
                    )}
                  </div>
                ))}
              </div>
            )}

          {/* Quantity + Order on WhatsApp + Add to Bag + Single Gift Message + Wishlist */}
          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-12 items-center border border-[var(--border-strong)] bg-[var(--bg-ivory)]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="inline-flex h-full w-11 items-center justify-center text-[var(--text-mocha)] hover:bg-[var(--bg-cream)]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="inline-flex h-full w-11 items-center justify-center text-[var(--text-mocha)] hover:bg-[var(--bg-cream)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleDirectOrder}
                className="flex h-12 flex-1 items-center justify-center gap-2 bg-[var(--text-mocha)] px-5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--bg-ivory)] transition-colors hover:bg-[#3A2B26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-mocha)]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>
                  Order on WhatsApp · {formatPrice(unitPricePaise * quantity)}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToBag}
              className="flex h-12 w-full items-center justify-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-cream)] px-6 text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-mocha)] transition-colors hover:bg-[var(--bg-linen)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-mocha)]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Add to Bag · {formatPrice(unitPricePaise * quantity)}</span>
            </button>

            <p className="text-[11px] leading-relaxed text-[var(--text-cocoa)]">
              Instagram DM ordering &amp; copy-message fallback are available
              inside the enquiry dialog. Payment &amp; delivery are confirmed
              directly with the artist.
            </p>

            <div>
              <label
                htmlFor="product-gift-note"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-cocoa)]"
              >
                Gift Message (Optional)
              </label>
              <input
                id="product-gift-note"
                type="text"
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
                placeholder="Add a personal note for your recipient..."
                className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm text-[var(--text-mocha)] placeholder:text-[var(--text-muted)] focus:border-[var(--text-mocha)] focus:outline-none"
              />
            </div>

            <WishlistButton
              productId={product.id}
              productTitle={product.title}
              variant="pill"
              className="w-full"
            />
          </div>

          {/* Mobile Sticky Ordering Bar */}
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-hairline)] bg-[var(--bg-ivory)]/98 px-4 py-3 backdrop-blur-sm lg:hidden">
            <div className="mx-auto flex max-w-lg items-center gap-2.5">
              <div className="min-w-0 pr-1">
                <p className="truncate text-xs font-medium text-[var(--text-mocha)]">
                  {product.title}
                </p>
                <p className="text-sm font-semibold tabular-nums text-[var(--text-mocha)]">
                  {formatPrice(unitPricePaise * quantity)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddToBag}
                aria-label="Add to Bag"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-cream)] text-[var(--text-mocha)]"
              >
                <ShoppingBag className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleDirectOrder}
                className="flex h-11 flex-1 items-center justify-center gap-2 bg-[var(--text-mocha)] px-4 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Order on WhatsApp</span>
              </button>
            </div>
          </div>

          <MessagingOrderDialog
            open={orderModalOpen}
            onClose={() => setOrderModalOpen(false)}
            enquiryRef={enquiryRef}
            initialGiftMessage={giftMessage}
            hideGiftMessageInput
            items={[
              {
                productId: product.id,
                slug: product.slug,
                title: product.title,
                variantName: activeVariant?.name ?? "Standard",
                customizationNote: buildCustomizationSummary(),
                selectedCustomizations: customValues,
                quantity,
                unitPricePaise,
              },
            ]}
          />

          {/* Description & Craft Details */}
          <div className="mt-7 space-y-5 border-t border-[var(--border-hairline)] pt-5 text-sm leading-relaxed text-[var(--text-cocoa)]">
            {product.description && (
              <div>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-mocha)]">
                  About This Piece
                </h2>
                <SafeMarkdown content={product.description} className="mt-2" />
              </div>
            )}

            <div className="border-t border-[var(--border-hairline)] pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-mocha)]">
                Care Instructions
              </p>
              <p className="mt-1 text-xs">{product.careInstructions}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && activeImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2C1F1B]/95 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen product image"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close fullscreen view"
            className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center border border-white/30 text-white hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>

          {product.images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActiveImageIdx(
                    (i) => (i - 1 + product.images.length) % product.images.length
                  )
                }
                aria-label="Previous image"
                className="absolute left-4 inline-flex h-10 w-10 items-center justify-center border border-white/30 text-white hover:bg-white/10"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveImageIdx((i) => (i + 1) % product.images.length)
                }
                aria-label="Next image"
                className="absolute right-4 inline-flex h-10 w-10 items-center justify-center border border-white/30 text-white hover:bg-white/10"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div className="relative h-[82vh] w-full max-w-4xl">
            <Image
              src={activeImage.url}
              alt={activeImage.alt}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
