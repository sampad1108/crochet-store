"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";
import { useStoreConfig } from "@/components/providers/StoreConfigProvider";
import type { AvailabilityType, SortOption } from "@/types/storefront";
import { ProductCard } from "@/components/storefront/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";

export function ShopCatalogClient() {
  const searchParams = useSearchParams();
  const initialOccasion = searchParams.get("occasion") ?? "all";
  const initialCategory = searchParams.get("category") ?? "all";

  const { liveProducts: allProducts, liveCategories: categories } =
    useStoreConfig();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedAvailability, setSelectedAvailability] = useState<
    "all" | AvailabilityType
  >("all");
  const [selectedOccasion, setSelectedOccasion] = useState(initialOccasion);
  const [customizableOnly, setCustomizableOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = allProducts.filter((product) => {
      if (selectedCategory !== "all" && product.categorySlug !== selectedCategory) {
        return false;
      }
      if (
        selectedAvailability !== "all" &&
        product.availability !== selectedAvailability
      ) {
        return false;
      }
      if (
        selectedOccasion !== "all" &&
        !product.occasions.includes(selectedOccasion as never)
      ) {
        return false;
      }
      if (customizableOnly && !product.isCustomizable) {
        return false;
      }
      if (q) {
        const match =
          product.title.toLowerCase().includes(q) ||
          product.subtitle.toLowerCase().includes(q) ||
          product.categoryName.toLowerCase().includes(q) ||
          product.tags.some((t) => t.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });

    switch (sortBy) {
      case "price-asc":
        return [...list].sort((a, b) => a.pricePaise - b.pricePaise);
      case "price-desc":
        return [...list].sort((a, b) => b.pricePaise - a.pricePaise);
      case "newest":
        return [...list];
      case "featured":
      default:
        return [...list].sort(
          (a, b) => Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller))
        );
    }
  }, [
    allProducts,
    search,
    selectedCategory,
    selectedAvailability,
    selectedOccasion,
    customizableOnly,
    sortBy,
  ]);

  const hasActiveFilters =
    search.trim() !== "" ||
    selectedCategory !== "all" ||
    selectedAvailability !== "all" ||
    selectedOccasion !== "all" ||
    customizableOnly;

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("all");
    setSelectedAvailability("all");
    setSelectedOccasion("all");
    setCustomizableOnly(false);
    setSortBy("featured");
  };

  if (allProducts.length === 0) {
    return (
      <EmptyState
        eyebrow="Catalogue"
        title="Our handmade collection is being prepared"
        description="No products are published yet. You can still send a custom crochet request directly via Custom Orders."
        actionLabel="Request Custom Design"
        actionHref="/custom-orders"
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Filter Toolbar */}
      <div className="border border-[var(--border-hairline)] bg-[var(--bg-cream)]/55 p-4 sm:p-6">
        <div className="grid gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <label
              htmlFor="shop-search"
              className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-cocoa)]"
            >
              Search Pieces
            </label>
            <input
              id="shop-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rose, bunny, tulip, gift box..."
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-3.5 py-2.5 text-sm text-[var(--text-mocha)] placeholder:text-[var(--text-muted)] focus:border-[var(--text-mocha)] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="shop-category"
              className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-cocoa)]"
            >
              Collection
            </label>
            <select
              id="shop-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-3 py-2.5 text-sm text-[var(--text-mocha)] focus:border-[var(--text-mocha)] focus:outline-none"
            >
              <option value="all">All Collections</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="shop-occasion"
              className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-cocoa)]"
            >
              Occasion
            </label>
            <select
              id="shop-occasion"
              value={selectedOccasion}
              onChange={(e) => setSelectedOccasion(e.target.value)}
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-3 py-2.5 text-sm text-[var(--text-mocha)] focus:border-[var(--text-mocha)] focus:outline-none"
            >
              <option value="all">All Occasions</option>
              {STORE_CONFIG.occasions.map((occ) => (
                <option key={occ.slug} value={occ.slug}>
                  {occ.title}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="shop-sort"
              className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--text-cocoa)]"
            >
              Sort
            </label>
            <select
              id="shop-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-3 py-2.5 text-sm text-[var(--text-mocha)] focus:border-[var(--text-mocha)] focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>

        {/* Secondary Chip Row */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[var(--text-cocoa)]">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Availability:</span>
            </span>
            {(
              [
                { value: "all", label: "All" },
                { value: "ready_to_ship", label: "Ready to Ship" },
                { value: "made_to_order", label: "Made to Order" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSelectedAvailability(opt.value)}
                className={cn(
                  "border px-3 py-1 text-xs transition-colors",
                  selectedAvailability === opt.value
                    ? "border-[var(--text-mocha)] bg-[var(--text-mocha)] text-[var(--bg-ivory)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-mocha)] hover:bg-[var(--bg-cream)]"
                )}
              >
                {opt.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setCustomizableOnly((v) => !v)}
              className={cn(
                "border px-3 py-1 text-xs transition-colors",
                customizableOnly
                  ? "border-[var(--accent-blush-deep)] bg-[var(--accent-blush)]/45 text-[var(--text-mocha)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-mocha)] hover:bg-[var(--bg-cream)]"
              )}
            >
              Customizable Only
            </button>
          </div>

          <div className="flex items-center gap-4 text-xs text-[var(--text-cocoa)]">
            <span>
              Showing {filteredProducts.length} of {allProducts.length} pieces
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-medium text-[var(--text-mocha)] underline underline-offset-4"
              >
                <X className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filteredProducts.length === 0 ? (
        <EmptyState
          eyebrow="No Matches"
          title="No handmade pieces match those filters"
          description="Try clearing a filter or explore our custom order studio to request a one-of-a-kind design."
          actionLabel="Reset All Filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
