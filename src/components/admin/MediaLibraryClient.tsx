"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Copy, Trash2 } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

export interface StorageMediaItem {
  name: string;
  storagePath: string;
  publicUrl: string;
  isReferenced: boolean;
}

export function MediaLibraryClient({
  items,
  onDeletePath,
}: {
  items: StorageMediaItem[];
  onDeletePath: (
    storagePath: string,
    publicUrl: string
  ) => Promise<{ deleted: boolean; error?: string }>;
}) {
  const router = useRouter();
  const { pushToast } = useStore();
  const [deleteTarget, setDeleteTarget] = useState<StorageMediaItem | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const handleCopy = async (url: string) => {
    await navigator.clipboard.writeText(url);
    pushToast({ title: "URL copied", tone: "sage" });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await onDeletePath(
      deleteTarget.storagePath,
      deleteTarget.publicUrl
    );
    setDeleting(false);
    setDeleteTarget(null);

    if (!res.deleted) {
      pushToast({
        title: "Cannot delete file",
        description: res.error || "File is still referenced in the store.",
        tone: "blush",
      });
      return;
    }

    pushToast({ title: "Media deleted", tone: "sage" });
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-6">
        <h1 className="font-editorial text-3xl text-[var(--text-mocha)] sm:text-4xl">
          Media Library
        </h1>
        <p className="mt-1 text-sm text-[var(--text-cocoa)]">
          Upload studio photos and videos to Supabase Storage. Files actively
          used by products or settings are protected from accidental deletion.
        </p>
      </div>

      <MediaUploader
        folder="library"
        accept="both"
        multiple
        label="Upload images or videos to studio library"
        onUploaded={() => router.refresh()}
      />

      {items.length === 0 ? (
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-10 text-center text-sm text-[var(--text-cocoa)]">
          No uploaded media files in <code>public-media</code> yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => {
            const isVideo = /\.(mp4|webm)$/i.test(item.name);
            return (
              <div
                key={item.storagePath}
                className="flex flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-ivory)]"
              >
                <div className="relative aspect-square w-full bg-[var(--bg-cream)]">
                  {isVideo ? (
                    <video
                      src={item.publicUrl}
                      controls
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Image
                      src={item.publicUrl}
                      alt={item.name}
                      fill
                      sizes="240px"
                      className="object-cover"
                    />
                  )}
                  {item.isReferenced && (
                    <span className="absolute left-2 top-2 bg-[var(--bg-ivory)]/95 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-sage-deep)]">
                      In Use
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] p-2.5">
                  <span className="truncate text-[11px] text-[var(--text-cocoa)]">
                    {item.name}
                  </span>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopy(item.publicUrl)}
                      aria-label="Copy URL"
                      className="inline-flex h-7 w-7 items-center justify-center border border-[var(--border-hairline)] hover:bg-[var(--bg-cream)]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={item.isReferenced}
                      onClick={() => setDeleteTarget(item)}
                      aria-label="Delete media"
                      className="inline-flex h-7 w-7 items-center justify-center border border-[var(--border-hairline)] text-[#9E4A4A] hover:bg-[#9E4A4A]/10 disabled:opacity-35"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Media File?"
        description={`Permanently delete "${deleteTarget?.name}" from Supabase Storage?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
