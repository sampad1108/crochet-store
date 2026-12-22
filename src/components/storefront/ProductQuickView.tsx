"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MessageCircle, ShoppingBag, Sparkles } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { useStoreConfig } from "@/components/providers/StoreConfigProvider";
import { Dialog } from "@/components/ui/Dialog";
import { WishlistButton } from "@/components/ui/WishlistButton";
import {
  buildStructuredEnquiryMessage,
  buildWhatsAppUrl,
  generateEnquiryRef,
} from "@/lib/enquiry";
import { formatAvailabilityLabel, formatPrice, cn } from "@/lib/utils";

export function ProductQuickView() {
  const { quickViewProduct, closeQuickView, addToCart, openCart } = useStore();
  const { config } = useStoreConfig();
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedVariantId(quickViewProduct.variants[0]?.id ?? "");
      setActiveImageIdx(0);
      setNote("");
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) {
    return (
      <Dialog open={false} onClose={closeQuickView} title="Product Quick View">
        <div />
      </Dialog>
    );
  }

  const activeVariant =
    quickViewProduct.variants.find((v) => v.id === selectedVariantId) ??
    quickViewProduct.variants[0];
  const pricePaise = activeVariant?.pricePaise ?? quickViewProduct.pricePaise;
  const activeImage =
    quickViewProduct.images[activeImageIdx] ?? quickViewProduct.images[0];

  const handleAdd = () => {
    addToCart({
      productId: quickViewProduct.id,
      slug: quickViewProduct.slug,
      title: quickViewProduct.title,
      image: quickViewProduct.images[0].url,
      variantId: activeVariant?.id ?? "default",
      variantName: activeVariant?.name ?? "Standard",
      pricePaise,
      quantity: 1,
      availability: quickViewProduct.availability,
      leadTimeDays: quickViewProduct.leadTimeDays,
      customizationNote: note.trim() || undefined,
    });
    closeQuickView();
    openCart();
  };

  return (
    <Dialog
      open={Boolean(quickViewProduct)}
      onClose={closeQuickView}
      title={quickViewProduct.title}
    >
      <div className="grid md:grid-cols-12">
        {/* Image Side */}
        <div className="bg-[var(--bg-cream)] p-5 md:col-span-6">
          <div className="relative aspect-[4/5] w-full overflow-hidden border border-[var(--border-hairline)]">
            <Image
              src={activeImage.url}
              alt={activeImage.alt}
              fill
              sizes="(max-width: 768px) 90vw, 400px"
              className="object-cover"
            />
          </div>
          {quickViewProduct.images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {quickViewProduct.images.map((img, i) => (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => setActiveImageIdx(i)}
                  className={cn(
                    "relative h-14 w-12 overflow-hidden border transition-opacity",
                    i === activeImageIdx
                      ? "border-[var(--text-mocha)] opacity-100"
                      : "border-[var(--border-hairline)] opacity-60 hover:opacity-100"
                  )}
                >
                  <Image src={img.url} alt={img.alt} fill sizes="48px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details Side */}
        <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--text-cocoa)]">
              {quickViewProduct.categoryName} ·{" "}
              {formatAvailabilityLabel(
                quickViewProduct.availability,
                quickViewProduct.leadTimeDays
              )}
            </p>
            <h3 className="mt-2 font-editorial text-3xl text-[var(--text-mocha)]">
              {quickViewProduct.title}
            </h3>
            <p className="mt-2 text-lg font-medium tabular-nums text-[var(--text-mocha)]">
              {formatPrice(pricePaise)}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-cocoa)]">
              {quickViewProduct.description}
            </p>

            {/* Variants */}
            {quickViewProduct.variants.length > 0 && (
              <div className="mt-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-mocha)]">
                  Select Option
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {quickViewProduct.variants.map((variant) => (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={cn(
                        "border px-3.5 py-2 text-xs transition-colors",
                        variant.id === activeVariant?.id
                          ? "border-[var(--text-mocha)] bg-[var(--text-mocha)] text-[var(--bg-ivory)]"
                          : "border-[var(--border-strong)] bg-transparent text-[var(--text-mocha)] hover:bg-[var(--bg-cream)]"
                      )}
                    >
                      {variant.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Customization Note */}
            {quickViewProduct.isCustomizable && (
              <div className="mt-5">
                <label
                  htmlFor="quick-view-note"
                  className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-mocha)]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[var(--accent-blush-deep)]" />
                  <span>Personalization / Gift Note</span>
                </label>
                <input
                  id="quick-view-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={quickViewProduct.customizationSummary ?? "Optional color or gift note"}
                  className="mt-2 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm text-[var(--text-mocha)] placeholder:text-[var(--text-muted)] focus:border-[var(--text-mocha)] focus:outline-none"
                />
              </div>
            )}
          </div>

          <div className="mt-6 space-y-3 border-t border-[var(--border-hairline)] pt-5">
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={handleAdd}
                className="flex flex-1 items-center justify-center gap-2 bg-[var(--text-mocha)] px-5 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)] transition-colors hover:bg-[#3A2B26]"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Add to Bag</span>
              </button>
              <WishlistButton
                productId={quickViewProduct.id}
                productTitle={quickViewProduct.title}
                className="h-[46px] w-[46px]"
              />
            </div>
            {(() => {
              const waHref = buildWhatsAppUrl(
                buildStructuredEnquiryMessage({
                  enquiryRef: generateEnquiryRef(),
                  items: [
                    {
                      productId: quickViewProduct.id,
                      slug: quickViewProduct.slug,
                      title: quickViewProduct.title,
                      variantName: activeVariant?.name ?? "Standard",
                      customizationNote: note.trim() || undefined,
                      quantity: 1,
                      unitPricePaise: pricePaise,
                    },
                  ],
                }),
                config.whatsappNumber
              );
              if (waHref) {
                return (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-cream)] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-mocha)] transition-colors hover:bg-[var(--bg-linen)]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Order on WhatsApp</span>
                  </a>
                );
              }
              return (
                <Link
                  href={`/products/${quickViewProduct.slug}`}
                  onClick={closeQuickView}
                  className="flex w-full items-center justify-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-cream)] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-mocha)] transition-colors hover:bg-[var(--bg-linen)]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Order via WhatsApp / Instagram</span>
                </Link>
              );
            })()}
            <Link
              href={`/products/${quickViewProduct.slug}`}
              onClick={closeQuickView}
              className="block text-center text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-cocoa)] underline underline-offset-4 hover:text-[var(--text-mocha)]"
            >
              View Full Product Details
            </Link>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
