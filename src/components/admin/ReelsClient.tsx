"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { DbInstagramReel } from "@/types/database";
import { deleteReelAction, saveReelAction } from "@/app/admin/reels/actions";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Dialog } from "@/components/ui/Dialog";
import { useStore } from "@/components/providers/StoreProvider";

export function ReelsClient({
  reels,
  products,
}: {
  reels: DbInstagramReel[];
  products: { id: string; title: string }[];
}) {
  const router = useRouter();
  const { pushToast } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DbInstagramReel | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DbInstagramReel | null>(
    null
  );
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [posterUrl, setPosterUrl] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [linkedProductId, setLinkedProductId] = useState("");

  const openNew = () => {
    setEditing(null);
    setTitle("");
    setCaption("");
    setInstagramUrl("");
    setPosterUrl("");
    setSortOrder(reels.length + 1);
    setIsVisible(true);
    setLinkedProductId("");
    setModalOpen(true);
  };

  const openEdit = (r: DbInstagramReel) => {
    setEditing(r);
    setTitle(r.title);
    setCaption(r.caption ?? "");
    setInstagramUrl(r.instagram_url ?? "");
    setPosterUrl(r.poster_url);
    setSortOrder(r.sort_order);
    setIsVisible(r.is_visible);
    setLinkedProductId(r.reel_product_links?.[0]?.product_id ?? "");
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveReelAction({
      id: editing?.id,
      title,
      caption,
      instagram_url: instagramUrl,
      poster_url: posterUrl,
      sort_order: sortOrder,
      is_visible: isVisible,
      linked_product_id: linkedProductId || null,
    });
    setSaving(false);

    if (res.error) {
      pushToast({ title: "Save failed", description: res.error, tone: "blush" });
      return;
    }

    pushToast({ title: "Reel saved", description: title, tone: "sage" });
    setModalOpen(false);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    const res = await deleteReelAction(deleteTarget.id);
    setSaving(false);
    setDeleteTarget(null);
    if (res.error) {
      pushToast({ title: "Delete failed", description: res.error, tone: "blush" });
      return;
    }
    pushToast({ title: "Reel removed", tone: "sage" });
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-editorial text-3xl text-[var(--text-mocha)] sm:text-4xl">
            Instagram Reels
          </h1>
          <p className="mt-1 text-sm text-[var(--text-cocoa)]">
            Pair Instagram reel links and cover photos with your published products.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 bg-[var(--text-mocha)] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Reel</span>
        </button>
      </div>

      {reels.length === 0 ? (
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-10 text-center text-sm text-[var(--text-cocoa)]">
          No Instagram reels added yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {reels.map((r) => (
            <div
              key={r.id}
              className="flex flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-ivory)]"
            >
              <div>
                <div className="relative aspect-[9/13] w-full bg-[var(--bg-cream)]">
                  <Image
                    src={r.poster_url}
                    alt={r.title}
                    fill
                    sizes="260px"
                    className="object-cover"
                  />
                </div>
                <div className="p-3.5">
                  <p className="font-editorial text-xl text-[var(--text-mocha)]">
                    {r.title}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-cocoa)]">
                    Order #{r.sort_order} · {r.is_visible ? "Visible" : "Hidden"}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 border-t border-[var(--border-hairline)] p-3">
                <button
                  type="button"
                  onClick={() => openEdit(r)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 border border-[var(--border-strong)] py-1.5 text-xs"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(r)}
                  className="inline-flex h-8 w-8 items-center justify-center border border-[var(--border-strong)] text-[#9E4A4A]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Reel" : "Add Reel"}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-4 p-6">
          <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
            {editing ? "Edit Reel" : "Add Instagram Reel"}
          </h2>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1.5 w-full border border-[var(--border-strong)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Caption
            </label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="mt-1.5 w-full border border-[var(--border-strong)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Instagram Reel URL
            </label>
            <input
              type="url"
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
              placeholder="https://www.instagram.com/reel/..."
              className="mt-1.5 w-full border border-[var(--border-strong)] px-3 py-2 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
                Linked Product
              </label>
              <select
                value={linkedProductId}
                onChange={(e) => setLinkedProductId(e.target.value)}
                className="mt-1.5 w-full border border-[var(--border-strong)] px-3 py-2 text-sm"
              >
                <option value="">None</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
                Display Order
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="mt-1.5 w-full border border-[var(--border-strong)] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em] mb-1.5">
              Cover Image *
            </label>
            <MediaUploader
              folder="reels"
              accept="image"
              label="Upload reel cover photo"
              onUploaded={(files) => {
                if (files[0]) setPosterUrl(files[0].publicUrl);
              }}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
            />
            <span>Show on storefront</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="border border-[var(--border-strong)] px-4 py-2 text-xs uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-[var(--text-mocha)] px-5 py-2 text-xs font-medium uppercase text-[var(--bg-ivory)]"
            >
              {saving ? "Saving..." : "Save Reel"}
            </button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete Reel?"
        description={`Remove "${deleteTarget?.title}" from Shop the Reel?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
