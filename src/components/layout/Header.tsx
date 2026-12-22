"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";
import { useStore } from "@/components/providers/StoreProvider";
import { useStoreConfig } from "@/components/providers/StoreConfigProvider";
import { MobileNav } from "@/components/layout/MobileNav";
import { cn } from "@/lib/utils";
import Image from "next/image";

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { cartCount, wishlistIds, openCart, openSearch } = useStore();
  const { config } = useStoreConfig();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-ivory)]/96 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-[72px] lg:px-10">
          {/* Left: Mobile Menu Button + Desktop Primary Links */}
          <div className="flex items-center gap-4 lg:gap-7">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center border border-[var(--border-hairline)] text-[var(--text-mocha)] transition-colors hover:bg-[var(--bg-cream)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-mocha)] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <nav aria-label="Primary Navigation" className="hidden lg:flex lg:items-center lg:gap-6">
              {STORE_CONFIG.navigation.slice(0, 3).map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative py-1 text-xs font-medium uppercase tracking-[0.14em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--text-mocha)]",
                      active
                        ? "text-[var(--text-mocha)] after:absolute after:inset-x-0 after:-bottom-1 after:h-[1.5px] after:bg-[var(--accent-blush-deep)]"
                        : "text-[var(--text-cocoa)] hover:text-[var(--text-mocha)]"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Center: Editorial Brand Wordmark / Logo */}
          <Link
            href="/"
            className="flex flex-col items-center text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--text-mocha)]"
          >
            {config.logoUrl ? (
              <div className="relative h-9 w-36 sm:h-10 sm:w-44">
                <Image
                  src={config.logoUrl}
                  alt={config.brandName}
                  fill
                  sizes="176px"
                  className="object-contain"
                />
              </div>
            ) : (
              <>
                <span className="font-editorial text-2xl font-medium tracking-tight text-[var(--text-mocha)] sm:text-[1.7rem]">
                  {config.brandName}
                </span>
                <span className="hidden text-[9px] uppercase tracking-[0.26em] text-[var(--text-cocoa)] sm:block">
                  {config.wordmarkSubtitle}
                </span>
              </>
            )}
          </Link>

          {/* Right: Remaining Desktop Links + Search / Wishlist / Bag */}
          <div className="flex items-center gap-1.5 sm:gap-3 lg:gap-6">
            <nav aria-label="Studio Navigation" className="hidden lg:flex lg:items-center lg:gap-6">
              {STORE_CONFIG.navigation.slice(3).map((item) => {
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative py-1 text-xs font-medium uppercase tracking-[0.14em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--text-mocha)]",
                      active
                        ? "text-[var(--text-mocha)] after:absolute after:inset-x-0 after:-bottom-1 after:h-[1.5px] after:bg-[var(--accent-blush-deep)]"
                        : "text-[var(--text-cocoa)] hover:text-[var(--text-mocha)]"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-1 sm:gap-1.5">
              <button
                type="button"
                onClick={openSearch}
                aria-label="Search products"
                className="inline-flex h-10 w-10 items-center justify-center text-[var(--text-mocha)] transition-colors hover:bg-[var(--bg-cream)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-mocha)]"
              >
                <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
              </button>

              <Link
                href="/wishlist"
                aria-label={`Wishlist (${wishlistIds.length} items)`}
                className="relative hidden h-10 w-10 items-center justify-center text-[var(--text-mocha)] transition-colors hover:bg-[var(--bg-cream)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-mocha)] sm:inline-flex"
              >
                <Heart className="h-[18px] w-[18px]" strokeWidth={1.6} />
                {wishlistIds.length > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center bg-[var(--accent-blush)] px-1 text-[10px] font-semibold text-[var(--text-mocha)]">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={openCart}
                aria-label={`Shopping bag (${cartCount} items)`}
                className="relative inline-flex h-10 items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-cream)]/70 px-3 text-[var(--text-mocha)] transition-colors hover:border-[var(--text-mocha)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-mocha)]"
              >
                <ShoppingBag className="h-[17px] w-[17px]" strokeWidth={1.6} />
                <span className="text-xs font-medium tabular-nums">
                  {cartCount}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <MobileNav
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onOpenSearch={openSearch}
        onOpenCart={openCart}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
      />
    </>
  );
}
