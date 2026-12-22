"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Archive, Eye, EyeOff, Pencil, Plus } from "lucide-react";
import type { DbCategory } from "@/types/database";
import {
  archiveCategoryAction,
  saveCategoryAction,
  toggleCategoryVisibilityAction,
} from "@/app/admin/categories/actions";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Dialog } from "@/components/ui/Dialog";
import { useStore } from "@/components/providers/StoreProvider";

interface CategoryWithCount extends DbCategory {
  productCount: number;
}

export function CategoriesClient({
  categories,
}: {
  categories: CategoryWithCount[];
}) {
  const router = useRouter();
  const { pushToast } = useStore();
  const [editing, setEditing] = useState<CategoryWithCount | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [archiveTarget, setArchiveTarget] = useState<CategoryWithCount | null>(
    null
  );
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [eyebrow, setEyebrow] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  const openNew = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setEyebrow("");
    setDescription("");
    setImageUrl("");
    setSortOrder(categories.length + 1);
    setIsVisible(true);
    setModalOpen(true);
  };

  const openEdit = (cat: CategoryWithCount) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setEyebrow(cat.eyebrow ?? "");
    setDescription(cat.description ?? "");
    setImageUrl(cat.image_url ?? "");
    setSortOrder(cat.sort_order);
    setIsVisible(cat.is_visible);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveCategoryAction({
      id: editing?.id,
      name,
      slug,
      eyebrow,
      description,
      image_url: imageUrl,
      sort_order: sortOrder,
      is_visible: isVisible,
    });
    setSaving(false);

    if (res.error) {
      pushToast({ title: "Could not save category", description: res.error, tone: "blush" });
      return;
    }

    pushToast({
      title: editing ? "Category updated" : "Category created",
      description: name,
      tone: "sage",
    });
    setModalOpen(false);
    router.refresh();
  };

  const handleToggleVisible = async (cat: CategoryWithCount) => {
    const res = await toggleCategoryVisibilityAction(cat.id, !cat.is_visible);
    if (res.error) {
      pushToast({ title: "Update failed", description: res.error, tone: "blush" });
      return;
    }
    pushToast({
      title: !cat.is_visible ? "Category published" : "Category hidden",
      description: cat.name,
      tone: "sage",
    });
    router.refresh();
  };

  const handleArchive = async () => {
    if (!archiveTarget) return;
    setSaving(true);
    const res = await archiveCategoryAction(archiveTarget.id);
    setSaving(false);
    setArchiveTarget(null);

    if (res.error) {
      pushToast({ title: "Archive failed", description: res.error, tone: "blush" });
      return;
    }

    pushToast({
      title: "Category archived",
      description:
        res.linkedProductsCount && res.linkedProductsCount > 0
          ? `${archiveTarget.name} archived (${res.linkedProductsCount} products remain intact).`
          : archiveTarget.name,
      tone: "sage",
    });
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-editorial text-3xl text-[var(--text-mocha)] sm:text-4xl">
            Categories
          </h1>
          <p className="mt-1 text-sm text-[var(--text-cocoa)]">
            Organize your collections, cover imagery, and storefront display order.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center justify-center gap-2 bg-[var(--text-mocha)] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)] hover:bg-[#3A2B26]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Category</span>
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-10 text-center">
          <p className="font-editorial text-2xl text-[var(--text-mocha)]">
            No categories yet
          </p>
          <p className="mt-2 text-sm text-[var(--text-cocoa)]">
            Create your first collection (e.g., Crochet Bouquets, Plushies, Keychains).
          </p>
          <button
            type="button"
            onClick={openNew}
            className="mt-5 bg-[var(--text-mocha)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)]"
          >
            Create Category
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-ivory)]"
            >
              <div>
                <div className="relative aspect-[16/10] w-full bg-[var(--bg-cream)]">
                  {cat.image_url ? (
                    <Image
                      src={cat.image_url}
                      alt={cat.name}
                      fill
                      sizes="360px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-[var(--text-muted)]">
                      No cover image
                    </div>
                  )}
                  <span className="absolute left-2.5 top-2.5 border border-[var(--border-hairline)] bg-[var(--bg-ivory)]/95 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em]">
                    Order #{cat.sort_order}
                  </span>
                </div>

                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
                      {cat.name}
                    </h2>
                    <span
                      className={
                        cat.is_visible
                          ? "bg-[var(--accent-sage)]/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-sage-deep)]"
                          : "bg-[var(--bg-linen)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--text-cocoa)]"
                      }
                    >
                      {cat.is_visible ? "Visible" : "Hidden"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-cocoa)]">
                    /{cat.slug} · {cat.productCount} product(s)
                  </p>
                  {cat.description && (
                    <p className="mt-2 line-clamp-2 text-xs text-[var(--text-cocoa)]">
                      {cat.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 border-t border-[var(--border-hairline)] p-3">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 border border-[var(--border-strong)] py-2 text-xs font-medium hover:bg-[var(--bg-cream)]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleVisible(cat)}
                  aria-label={cat.is_visible ? "Hide category" : "Publish category"}
                  className="inline-flex h-8 w-8 items-center justify-center border border-[var(--border-strong)] hover:bg-[var(--bg-cream)]"
                >
                  {cat.is_visible ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setArchiveTarget(cat)}
                  aria-label="Archive category"
                  className="inline-flex h-8 w-8 items-center justify-center border border-[var(--border-strong)] text-[#9E4A4A] hover:bg-[#9E4A4A]/10"
                >
                  <Archive className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Category" : "New Category"}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4 p-6">
          <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
            {editing ? `Edit "${editing.name}"` : "Create New Category"}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
                Category Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editing) {
                    setSlug(
                      e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9\s-]/g, "")
                        .replace(/\s+/g, "-")
                    );
                  }
                }}
                placeholder="Crochet Bouquets"
                className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
                URL Slug *
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="crochet-bouquets"
                className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
                Eyebrow Label
              </label>
              <input
                type="text"
                value={eyebrow}
                onChange={(e) => setEyebrow(e.target.value)}
                placeholder="Signature Florals"
                className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
                Display Order
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em] mb-1.5">
              Cover Image
            </label>
            {imageUrl && (
              <div className="relative mb-2 h-32 w-full overflow-hidden border border-[var(--border-hairline)]">
                <Image
                  src={imageUrl}
                  alt="Category cover"
                  fill
                  sizes="400px"
                  className="object-cover"
                />
              </div>
            )}
            <MediaUploader
              folder="categories"
              accept="image"
              label="Upload category cover photo"
              onUploaded={(files) => {
                if (files[0]) setImageUrl(files[0].publicUrl);
              }}
            />
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
            />
            <span>Visible on public storefront</span>
          </label>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="border border-[var(--border-strong)] px-4 py-2.5 text-xs uppercase tracking-[0.12em]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-[var(--text-mocha)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Category"}
            </button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={handleArchive}
        loading={saving}
        title="Archive Category?"
        description={
          archiveTarget && archiveTarget.productCount > 0
            ? `"${archiveTarget.name}" currently has ${archiveTarget.productCount} product(s). Archiving hides the category from the storefront while keeping your products safe.`
            : `Archive "${archiveTarget?.name}"? It will be hidden from the public storefront.`
        }
        confirmLabel="Archive"
      />
    </div>
  );
}
