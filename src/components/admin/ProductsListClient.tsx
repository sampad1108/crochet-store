"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  Copy,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
} from "lucide-react";
import type { DbCategory, DbProduct } from "@/types/database";
import {
  duplicateProductAction,
  updateProductStatusAction,
} from "@/app/admin/products/actions";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useStore } from "@/components/providers/StoreProvider";
import { formatPrice } from "@/lib/utils";

export function ProductsListClient({
  products,
  categories,
}: {
  products: DbProduct[];
  categories: DbCategory[];
}) {
  const router = useRouter();
  const { pushToast } = useStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [availabilityFilter, setAvailabilityFilter] = useState<string>("all");
  const [archiveTarget, setArchiveTarget] = useState<DbProduct | null>(null);
  const [working, setWorking] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (categoryFilter !== "all" && p.category_id !== categoryFilter) {
        return false;
      }
      if (
        availabilityFilter !== "all" &&
        p.availability_type !== availabilityFilter
      ) {
        return false;
      }
      if (q) {
        const match =
          p.title.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [products, search, statusFilter, categoryFilter, availabilityFilter]);

  const handleTogglePublish = async (p: DbProduct) => {
    const nextStatus = p.status === "published" ? "draft" : "published";
    const res = await updateProductStatusAction(p.id, nextStatus);
    if (res.error) {
      pushToast({ title: "Status update failed", description: res.error, tone: "blush" });
      return;
    }
    pushToast({
      title: nextStatus === "published" ? "Product published" : "Moved to draft",
      description: p.title,
      tone: "sage",
    });
    router.refresh();
  };

  const handleDuplicate = async (p: DbProduct) => {
    const res = await duplicateProductAction(p.id);
    if (res.error) {
      pushToast({ title: "Duplicate failed", description: res.error, tone: "blush" });
      return;
    }
    pushToast({
      title: "Product duplicated",
      description: `Created draft copy of ${p.title}`,
      tone: "sage",
    });
    router.refresh();
  };

  const handleArchive = async () => {
    if (!archiveTarget) return;
    setWorking(true);
    const res = await updateProductStatusAction(archiveTarget.id, "archived");
    setWorking(false);
    setArchiveTarget(null);
    if (res.error) {
      pushToast({ title: "Archive failed", description: res.error, tone: "blush" });
      return;
    }
    pushToast({
      title: "Product archived",
      description: archiveTarget.title,
      tone: "sage",
    });
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-editorial text-3xl text-[var(--text-mocha)] sm:text-4xl">
            Products
          </h1>
          <p className="mt-1 text-sm text-[var(--text-cocoa)]">
            Create, edit, preview, publish, or archive handmade crochet pieces.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center justify-center gap-2 bg-[var(--text-mocha)] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)] hover:bg-[#3A2B26]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Product</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="grid gap-3 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={availabilityFilter}
          onChange={(e) => setAvailabilityFilter(e.target.value)}
          className="border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
        >
          <option value="all">All Availability</option>
          <option value="ready_to_ship">Ready to Ship</option>
          <option value="made_to_order">Made to Order</option>
          <option value="out_of_stock">Out of Stock</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-10 text-center">
          <p className="font-editorial text-2xl text-[var(--text-mocha)]">
            No products found
          </p>
          <p className="mt-2 text-sm text-[var(--text-cocoa)]">
            {products.length === 0
              ? "Add your first handmade crochet product to begin populating your storefront."
              : "Try adjusting your search or filter selections."}
          </p>
          {products.length === 0 && (
            <Link
              href="/admin/products/new"
              className="mt-5 inline-flex bg-[var(--text-mocha)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)]"
            >
              Add First Product
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => {
            const primaryImg =
              p.product_media?.find((m) => m.is_primary && m.media_type === "image") ??
              p.product_media?.find((m) => m.media_type === "image");

            return (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-4 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-cream)]">
                    {primaryImg ? (
                      <Image
                        src={primaryImg.public_url}
                        alt={p.title}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[10px] text-[var(--text-muted)]">
                        No img
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/products/${p.id}`}
                        className="font-editorial text-xl text-[var(--text-mocha)] hover:underline"
                      >
                        {p.title}
                      </Link>
                      <span
                        className={
                          p.status === "published"
                            ? "bg-[var(--accent-sage)]/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-sage-deep)]"
                            : p.status === "draft"
                            ? "bg-[var(--accent-blush)]/35 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--text-mocha)]"
                            : "bg-[var(--bg-linen)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--text-cocoa)]"
                        }
                      >
                        {p.status}
                      </span>
                      {p.is_featured && (
                        <span className="border border-[var(--border-hairline)] px-1.5 py-0.5 text-[10px] uppercase tracking-[0.1em] text-[var(--text-cocoa)]">
                          Featured
                        </span>
                      )}
                      {p.is_best_seller && (
                        <span className="border border-[var(--border-hairline)] px-1.5 py-0.5 text-[10px] uppercase tracking-[0.1em] text-[var(--accent-blush-deep)]">
                          Bestseller
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-cocoa)]">
                      {formatPrice(p.price_paise)} ·{" "}
                      {p.categories?.name || "Uncategorized"} ·{" "}
                      {p.availability_type.replaceAll("_", " ")}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/products/${p.id}`}
                    className="inline-flex items-center gap-1.5 border border-[var(--border-strong)] px-3 py-2 text-xs font-medium hover:bg-[var(--bg-cream)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </Link>
                  <Link
                    href={`/products/${p.slug}?preview=1`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 border border-[var(--border-strong)] px-3 py-2 text-xs font-medium hover:bg-[var(--bg-cream)]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Preview</span>
                  </Link>
                  {p.status !== "archived" && (
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(p)}
                      className="inline-flex items-center gap-1.5 border border-[var(--border-strong)] px-3 py-2 text-xs font-medium hover:bg-[var(--bg-cream)]"
                    >
                      {p.status === "published" ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>Unpublish</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>Publish</span>
                        </>
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDuplicate(p)}
                    aria-label={`Duplicate ${p.title}`}
                    className="inline-flex h-8 w-8 items-center justify-center border border-[var(--border-strong)] hover:bg-[var(--bg-cream)]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  {p.status !== "archived" && (
                    <button
                      type="button"
                      onClick={() => setArchiveTarget(p)}
                      aria-label={`Archive ${p.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center border border-[var(--border-strong)] text-[#9E4A4A] hover:bg-[#9E4A4A]/10"
                    >
                      <Archive className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={handleArchive}
        loading={working}
        title="Archive Product?"
        description={`Archive "${archiveTarget?.title}"? It will be removed from the public storefront immediately.`}
        confirmLabel="Archive"
      />
    </div>
  );
}
