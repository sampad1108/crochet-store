"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  Copy,
  Instagram,
  MessageCircle,
  Minus,
  Plus,
  Trash2,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { useStoreConfig } from "@/components/providers/StoreConfigProvider";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  buildInstagramDmUrl,
  buildInstagramProfileUrl,
  buildStructuredEnquiryMessage,
  buildWhatsAppUrl,
  generateEnquiryRef,
} from "@/lib/enquiry";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const {
    cart,
    cartSubtotalPaise,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    pushToast,
  } = useStore();
  const { config, liveProducts } = useStoreConfig();

  const [giftMessage, setGiftMessage] = useState("");
  const [customerNotes, setCustomerNotes] = useState("");
  const [enquiryRef] = useState(() => generateEnquiryRef());
  const [copied, setCopied] = useState(false);

  const liveIdSet = new Set(liveProducts.map((p) => p.id));
  const staleItems =
    liveProducts.length > 0
      ? cart.filter((item) => !liveIdSet.has(item.productId))
      : [];

  const itemsForEnquiry = cart.map((item) => ({
    productId: item.productId,
    slug: item.slug,
    title: item.title,
    variantName: item.variantName,
    customizationNote: item.customizationNote,
    quantity: item.quantity,
    unitPricePaise: item.pricePaise,
  }));

  const structuredMessage =
    cart.length > 0
      ? buildStructuredEnquiryMessage({
          enquiryRef,
          items: itemsForEnquiry,
          giftMessage,
          customerNotes,
        })
      : "";

  const whatsAppUrl = structuredMessage
    ? buildWhatsAppUrl(structuredMessage, config.whatsappNumber)
    : null;
  const instagramDmUrl = config.instagramUsername
    ? buildInstagramDmUrl(config.instagramUsername)
    : null;
  const instagramProfileUrl = config.instagramUsername
    ? buildInstagramProfileUrl(config.instagramUsername)
    : null;

  const persistEnquiry = (channel: "whatsapp" | "instagram") => {
    void fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        enquiryRef,
        channel,
        items: itemsForEnquiry,
        giftMessage,
        customerNotes,
      }),
    }).catch(() => {});
  };

  const handleCopy = async () => {
    if (!structuredMessage) return;
    try {
      await navigator.clipboard.writeText(structuredMessage);
      setCopied(true);
      pushToast({
        title: "Enquiry Copied",
        description: "Paste your bag enquiry into WhatsApp or Instagram DM.",
        tone: "sage",
      });
      setTimeout(() => setCopied(false), 2600);
    } catch {
      pushToast({
        title: "Copy manually",
        description: "Please copy your enquiry message from the preview.",
        tone: "default",
      });
    }
  };

  const handleInstagramOrder = async () => {
    persistEnquiry("instagram");
    await handleCopy();
    if (instagramDmUrl) {
      window.open(instagramDmUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
            Persistent Local Bag · Enquiry Ref {enquiryRef}
          </p>
          <h1 className="mt-2 font-editorial text-4xl text-[var(--text-mocha)] sm:text-5xl">
            Shopping Bag
          </h1>
        </div>
        {cart.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="self-start text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-cocoa)] underline underline-offset-4 hover:text-[var(--text-mocha)]"
          >
            Clear Bag
          </button>
        )}
      </div>

      <div className="mt-10">
        {cart.length === 0 ? (
          <EmptyState
            eyebrow="Your Bag is Empty"
            title="Nothing tucked into your bag yet"
            description="Discover hand-crocheted flowers, plushies, and keepsakes crafted to last."
            actionLabel="Explore Collection"
            actionHref="/shop"
          />
        ) : (
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Items */}
            <div className="lg:col-span-7">
              {staleItems.length > 0 && (
                <div className="mb-4 border border-[var(--accent-blush-deep)] bg-[var(--accent-blush)]/25 p-3.5 text-xs text-[var(--text-mocha)]">
                  Some item(s) in your saved bag are no longer published. Please
                  remove unavailable items or confirm availability with the studio.
                </div>
              )}
              <ul className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
                {cart.map((item) => (
                  <li key={item.cartItemId} className="flex gap-4 py-6 sm:gap-6">
                    <Link
                      href={`/products/${item.slug}`}
                      className="relative h-28 w-24 shrink-0 overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-cream)] sm:h-32 sm:w-28"
                    >
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <Link
                            href={`/products/${item.slug}`}
                            className="font-editorial text-2xl text-[var(--text-mocha)] hover:underline"
                          >
                            {item.title}
                          </Link>
                          <p className="mt-0.5 text-xs text-[var(--text-cocoa)]">
                            Option: {item.variantName}
                          </p>
                          {item.customizationNote && (
                            <p className="mt-1 text-xs italic text-[var(--text-cocoa)]">
                              Personalization: {item.customizationNote}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartItemId)}
                          aria-label={`Remove ${item.title}`}
                          className="text-[var(--text-muted)] hover:text-[var(--text-mocha)]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[var(--border-strong)]">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.cartItemId, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="inline-flex h-8 w-8 items-center justify-center hover:bg-[var(--bg-cream)]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-9 text-center text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.cartItemId, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="inline-flex h-8 w-8 items-center justify-center hover:bg-[var(--bg-cream)]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <p className="text-base font-medium tabular-nums text-[var(--text-mocha)]">
                          {formatPrice(item.pricePaise * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Gift Message & Customer Notes */}
              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cart-gift-message"
                    className="block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-mocha)]"
                  >
                    Gift Message (Optional)
                  </label>
                  <textarea
                    id="cart-gift-message"
                    rows={3}
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="Write a note to be handwritten on our cotton card..."
                    className="mt-2 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm text-[var(--text-mocha)] placeholder:text-[var(--text-muted)] focus:border-[var(--text-mocha)] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cart-customer-notes"
                    className="block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-mocha)]"
                  >
                    Additional Notes / Delivery City
                  </label>
                  <textarea
                    id="cart-customer-notes"
                    rows={3}
                    value={customerNotes}
                    onChange={(e) => setCustomerNotes(e.target.value)}
                    placeholder="Target delivery date, city, or special requests..."
                    className="mt-2 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm text-[var(--text-mocha)] placeholder:text-[var(--text-muted)] focus:border-[var(--text-mocha)] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Messaging Order Summary */}
            <div className="lg:col-span-5">
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-cream)]/60 p-6">
                <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
                  Order Enquiry Summary
                </h2>

                <div className="mt-5 space-y-2.5 border-b border-[var(--border-hairline)] pb-5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-cocoa)]">Enquiry Ref</span>
                    <span className="font-mono text-xs text-[var(--text-mocha)]">
                      {enquiryRef}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-cocoa)]">
                      Estimated Items Total
                    </span>
                    <span className="font-editorial text-2xl tabular-nums text-[var(--text-mocha)]">
                      {formatPrice(cartSubtotalPaise)}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">
                    Availability, delivery charges, and payment are confirmed
                    directly with the owner after you send your enquiry.
                  </p>
                </div>

                {/* Primary WhatsApp & Instagram Actions */}
                <div className="mt-5 space-y-3">
                  {whatsAppUrl ? (
                    <a
                      href={whatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => persistEnquiry("whatsapp")}
                      className="flex w-full items-center justify-center gap-2 bg-[var(--text-mocha)] px-6 py-4 text-xs font-medium uppercase tracking-[0.16em] text-[var(--bg-ivory)] transition-colors hover:bg-[#3A2B26]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Continue on WhatsApp</span>
                    </a>
                  ) : (
                    <div className="space-y-2">
                      <p className="border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-3 text-xs text-[var(--text-cocoa)]">
                        Direct WhatsApp ordering is currently unavailable. Please
                        copy your enquiry message below or message us on
                        Instagram.
                      </p>
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="flex w-full items-center justify-center gap-2 bg-[var(--text-mocha)] px-6 py-4 text-xs font-medium uppercase tracking-[0.16em] text-[var(--bg-ivory)] transition-colors hover:bg-[#3A2B26]"
                      >
                        <Copy className="h-4 w-4" />
                        <span>
                          {copied ? "Enquiry Copied" : "Copy Enquiry Message"}
                        </span>
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleInstagramOrder}
                    className="flex w-full items-center justify-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-mocha)] transition-colors hover:bg-[var(--bg-linen)]"
                  >
                    <Instagram className="h-4 w-4" />
                    <span>Copy &amp; Order via Instagram DM</span>
                  </button>

                  {whatsAppUrl && (
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="flex w-full items-center justify-center gap-2 border border-[var(--border-hairline)] px-4 py-2.5 text-xs font-medium text-[var(--text-cocoa)] transition-colors hover:border-[var(--text-mocha)] hover:text-[var(--text-mocha)]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[var(--accent-sage-deep)]" />
                          <span>Enquiry Copied to Clipboard</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Complete Enquiry Message</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div className="mt-5 space-y-2 border-t border-[var(--border-hairline)] pt-4 text-xs leading-relaxed text-[var(--text-cocoa)]">
                  <p>
                    <strong>Please note:</strong> You must tap{" "}
                    <strong>Send</strong> in WhatsApp (or paste and send in
                    Instagram DM) to complete your enquiry. Opening the app does
                    not automatically send a message or confirm your order.
                  </p>
                  {instagramProfileUrl && (
                    <p>
                      Instagram fallback:{" "}
                      <a
                        href={instagramProfileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[var(--text-mocha)] underline underline-offset-4"
                      >
                        {config.instagramHandle}
                      </a>
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
