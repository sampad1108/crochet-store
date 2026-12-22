"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { useStoreConfig } from "@/components/providers/StoreConfigProvider";
import { formatPrice } from "@/lib/utils";

export function SearchDrawer() {
  const { isSearchOpen, closeSearch } = useStore();
  const { liveProducts, liveCategories } = useStoreConfig();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSearch();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isSearchOpen, closeSearch]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return liveProducts.slice(0, 4);
    return liveProducts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [query, liveProducts]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <div
          className="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Search Storefront"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeSearch}
            className="fixed inset-0 bg-[#4B3933]/35 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ y: "-100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 border-b border-[var(--border-hairline)] bg-[var(--bg-ivory)] shadow-[var(--shadow-editorial)]"
          >
            <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-10">
              <div className="flex items-center gap-3 border-b border-[var(--border-strong)] pb-3">
                <Search className="h-5 w-5 text-[var(--text-cocoa)]" />
                <label htmlFor="store-search-input" className="sr-only">
                  Search crochet products
                </label>
                <input
                  id="store-search-input"
                  autoFocus
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search bouquets, tulips, bunnies, keychains..."
                  className="w-full bg-transparent font-editorial text-xl text-[var(--text-mocha)] placeholder:text-[var(--text-muted)] focus:outline-none sm:text-2xl"
                />
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search"
                  className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border-hairline)] text-[var(--text-mocha)] hover:bg-[var(--bg-cream)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-cocoa)]">
                    Collections
                  </p>
                  {liveCategories.length === 0 ? (
                    <p className="mt-3 text-xs text-[var(--text-muted)]">
                      No collections published yet.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2 text-sm">
                      {liveCategories.map((cat) => (
                        <li key={cat.id}>
                          <Link
                            href={`/collections/${cat.slug}`}
                            onClick={closeSearch}
                            className="text-[var(--text-mocha)] hover:text-[var(--accent-blush-deep)]"
                          >
                            {cat.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="lg:col-span-9">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-cocoa)]">
                    {query.trim()
                      ? `Matches (${results.length})`
                      : "Published Pieces"}
                  </p>
                  {results.length === 0 ? (
                    <p className="mt-4 text-sm text-[var(--text-cocoa)]">
                      {liveProducts.length === 0
                        ? "Our catalogue is currently being curated. Check back soon."
                        : `No pieces matched "${query}".`}
                    </p>
                  ) : (
                    <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
                      {results.slice(0, 4).map((product) => (
                        <Link
                          key={product.id}
                          href={`/products/${product.slug}`}
                          onClick={closeSearch}
                          className="group block"
                        >
                          <div className="relative aspect-[4/5] overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-cream)]">
                            {product.images[0] ? (
                              <Image
                                src={product.images[0].url}
                                alt={product.title}
                                fill
                                sizes="200px"
                                className="object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-xs text-[var(--text-muted)]">
                                No image
                              </div>
                            )}
                          </div>
                          <p className="mt-2 font-editorial text-base leading-snug text-[var(--text-mocha)]">
                            {product.title}
                          </p>
                          <p className="text-xs text-[var(--text-cocoa)]">
                            {formatPrice(product.pricePaise)}
                          </p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
