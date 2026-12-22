"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/utils";

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotalPaise,
    isCartOpen,
    closeCart,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", onKeyDown);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prev;
    };
  }, [isCartOpen, closeCart]);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div
          className="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={closeCart}
            className="fixed inset-0 bg-[#4B3933]/35 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-[var(--border-hairline)] bg-[var(--bg-ivory)] shadow-[var(--shadow-drawer)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-6 py-5">
              <div>
                <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
                  Your Shopping Bag
                </h2>
                <p className="text-xs text-[var(--text-cocoa)]">
                  {cartCount} {cartCount === 1 ? "handmade piece" : "handmade pieces"}
                </p>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close shopping bag"
                className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border-hairline)] text-[var(--text-mocha)] hover:bg-[var(--bg-cream)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Studio Craftsmanship Note */}
            <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-cream)]/60 px-6 py-3">
              <p className="text-xs text-[var(--text-cocoa)]">
                Availability, delivery charges, and payment details are
                confirmed directly with the artist.
              </p>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="flex h-12 w-12 items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-cream)] text-[var(--text-cocoa)]">
                    <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
                  </div>
                  <h3 className="mt-4 font-editorial text-2xl text-[var(--text-mocha)]">
                    Your bag is empty
                  </h3>
                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-[var(--text-cocoa)]">
                    Explore our hand-stitched bouquets, single stems, and
                    heirloom keepsakes.
                  </p>
                  <Link
                    href="/shop"
                    onClick={closeCart}
                    className="mt-6 inline-flex items-center justify-center bg-[var(--text-mocha)] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)]"
                  >
                    Explore Collection
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-[var(--border-hairline)]">
                  {cart.map((item) => (
                    <li key={item.cartItemId} className="flex gap-4 py-4 first:pt-0">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeCart}
                        className="relative h-24 w-20 shrink-0 overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-cream)]"
                      >
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              href={`/products/${item.slug}`}
                              onClick={closeCart}
                              className="font-editorial text-lg leading-snug text-[var(--text-mocha)] hover:underline"
                            >
                              {item.title}
                            </Link>
                            <p className="text-xs text-[var(--text-cocoa)]">
                              {item.variantName}
                            </p>
                            {item.customizationNote && (
                              <p className="mt-1 text-[11px] italic text-[var(--text-cocoa)]">
                                Note: {item.customizationNote}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.cartItemId)}
                            aria-label={`Remove ${item.title}`}
                            className="text-[var(--text-muted)] hover:text-[var(--text-mocha)]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[var(--border-hairline)]">
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQuantity(item.cartItemId, item.quantity - 1)
                              }
                              aria-label="Decrease quantity"
                              className="inline-flex h-7 w-7 items-center justify-center text-[var(--text-mocha)] hover:bg-[var(--bg-cream)]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-8 text-center text-xs tabular-nums text-[var(--text-mocha)]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQuantity(item.cartItemId, item.quantity + 1)
                              }
                              aria-label="Increase quantity"
                              className="inline-flex h-7 w-7 items-center justify-center text-[var(--text-mocha)] hover:bg-[var(--bg-cream)]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="text-sm font-medium tabular-nums text-[var(--text-mocha)]">
                            {formatPrice(item.pricePaise * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-cream)]/60 px-6 py-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.14em] text-[var(--text-cocoa)]">
                    Subtotal
                  </span>
                  <span className="font-editorial text-2xl tabular-nums text-[var(--text-mocha)]">
                    {formatPrice(cartSubtotalPaise)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  Complete your enquiry via WhatsApp or Instagram DM—availability
                  and delivery are confirmed directly with the studio.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <Link
                    href="/cart"
                    onClick={closeCart}
                    className="inline-flex items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-mocha)] transition-colors hover:bg-[var(--bg-cream)]"
                  >
                    View Bag
                  </Link>
                  <Link
                    href="/cart"
                    onClick={closeCart}
                    className="inline-flex items-center justify-center bg-[var(--text-mocha)] px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)] transition-colors hover:bg-[#3A2B26]"
                  >
                    Order via Message
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
