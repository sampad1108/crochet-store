"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Search, ShoppingBag, X } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  cartCount: number;
  wishlistCount: number;
}

export function MobileNav({
  open,
  onClose,
  onOpenSearch,
  onOpenCart,
  cartCount,
  wishlistCount,
}: MobileNavProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#4B3933]/35 backdrop-blur-[2px]"
          />
          <motion.nav
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-y-0 left-0 flex w-[86%] max-w-sm flex-col justify-between border-r border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-6 shadow-[var(--shadow-drawer)]"
          >
            <div>
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
                <div>
                  <p className="font-editorial text-2xl text-[var(--text-mocha)]">
                    {STORE_CONFIG.brand.name}
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
                    {STORE_CONFIG.brand.wordmarkSubtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close menu"
                  className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border-hairline)] text-[var(--text-mocha)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <ul className="mt-6 space-y-1">
                {STORE_CONFIG.navigation.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className="flex items-center justify-between border-b border-[var(--border-hairline)]/60 py-3.5 font-editorial text-2xl text-[var(--text-mocha)] transition-colors hover:text-[var(--accent-blush-deep)]"
                    >
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 border-t border-[var(--border-hairline)] pt-5">
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSearch();
                  }}
                  className="flex flex-col items-center justify-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-cream)]/60 py-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-mocha)]"
                >
                  <Search className="h-4 w-4" />
                  <span>Search</span>
                </button>
                <Link
                  href="/wishlist"
                  onClick={onClose}
                  className="flex flex-col items-center justify-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-cream)]/60 py-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-mocha)]"
                >
                  <Heart className="h-4 w-4" />
                  <span>Wishlist ({wishlistCount})</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCart();
                  }}
                  className="flex flex-col items-center justify-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-cream)]/60 py-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-mocha)]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Bag ({cartCount})</span>
                </button>
              </div>
              <p className="text-center text-[11px] text-[var(--text-cocoa)]">
                {STORE_CONFIG.contact.studioCity}
              </p>
            </div>
          </motion.nav>
        </div>
      )}
    </AnimatePresence>
  );
}
