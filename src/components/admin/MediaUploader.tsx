"use client";

import React, { useRef, useState } from "react";
import { UploadCloud, Loader2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useStore } from "@/components/providers/StoreProvider";
import { cn } from "@/lib/utils";

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];
const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm"];

export interface UploadedMediaResult {
  storagePath: string;
  publicUrl: string;
  mediaType: "image" | "video";
  originalName: string;
}

interface MediaUploaderProps {
  folder: string;
  accept?: "image" | "video" | "both";
  multiple?: boolean;
  checkTransparency?: boolean;
  label?: string;
  onUploaded: (files: UploadedMediaResult[]) => void;
  className?: string;
}

async function hasTransparentPixels(file: File): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new window.Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const w = Math.min(img.width, 128);
        const h = Math.min(img.height, 128);
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(url);
          resolve(true);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const { data } = ctx.getImageData(0, 0, w, h);
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] < 250) {
            URL.revokeObjectURL(url);
            resolve(true);
            return;
          }
        }
        URL.revokeObjectURL(url);
        resolve(false);
      } catch {
        URL.revokeObjectURL(url);
        resolve(true);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(true);
    };
    img.src = url;
  });
}

function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export function MediaUploader({
  folder,
  accept = "image",
  multiple = false,
  checkTransparency = false,
  label = "Upload photo",
  onUploaded,
  className,
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { pushToast } = useStore();
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progressText, setProgressText] = useState("");

  const acceptAttr =
    accept === "image"
      ? "image/jpeg,image/png,image/webp,image/avif"
      : accept === "video"
      ? "video/mp4,video/webm"
      : "image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm";

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    const validFiles: { file: File; mediaType: "image" | "video" }[] = [];

    for (const file of files) {
      const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
      const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type);

      if (accept === "image" && !isImage) {
        pushToast({
          title: "Unsupported image format",
          description: `${file.name}: Use JPG, PNG, WebP, or AVIF.`,
          tone: "blush",
        });
        continue;
      }
      if (accept === "video" && !isVideo) {
        pushToast({
          title: "Unsupported video format",
          description: `${file.name}: Use MP4 or WebM.`,
          tone: "blush",
        });
        continue;
      }
      if (!isImage && !isVideo) {
        pushToast({
          title: "Unsupported file type",
          description: `${file.name} cannot be uploaded.`,
          tone: "blush",
        });
        continue;
      }

      const maxBytes = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
      if (file.size > maxBytes) {
        pushToast({
          title: "File too large",
          description: `${file.name} exceeds ${isVideo ? "50 MB" : "10 MB"}.`,
          tone: "blush",
        });
        continue;
      }

      if (isImage && checkTransparency) {
        const transparent = await hasTransparentPixels(file);
        if (!transparent) {
          pushToast({
            title: "Opaque background detected",
            description: `${file.name} has no transparent pixels. A transparent PNG or WebP works best for layered bouquet previews.`,
            tone: "blush",
          });
        }
      }

      validFiles.push({ file, mediaType: isVideo ? "video" : "image" });
    }

    if (validFiles.length === 0) return;

    setUploading(true);
    const supabase = createSupabaseBrowserClient();
    const results: UploadedMediaResult[] = [];

    try {
      for (let i = 0; i < validFiles.length; i++) {
        const { file, mediaType } = validFiles[i];
        setProgressText(`Uploading ${i + 1} of ${validFiles.length}...`);

        const uniqueId = crypto.randomUUID().slice(0, 8);
        const safeName = sanitizeFilename(file.name);
        const storagePath = `${folder}/${Date.now()}-${uniqueId}-${safeName}`;

        const { error } = await supabase.storage
          .from("public-media")
          .upload(storagePath, file, {
            contentType: file.type,
            upsert: false,
          });

        if (error) {
          pushToast({
            title: "Upload failed",
            description: error.message,
            tone: "blush",
          });
          continue;
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("public-media").getPublicUrl(storagePath);

        results.push({
          storagePath,
          publicUrl,
          mediaType,
          originalName: file.name,
        });
      }

      if (results.length > 0) {
        onUploaded(results);
        pushToast({
          title: "Upload complete",
          description: `${results.length} file(s) saved to studio storage.`,
          tone: "sage",
        });
      }
    } finally {
      setUploading(false);
      setProgressText("");
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={cn(
        "border border-dashed p-5 text-center transition-colors",
        dragging
          ? "border-[var(--text-mocha)] bg-[var(--bg-cream)]"
          : "border-[var(--border-strong)] bg-[var(--bg-white-soft)]",
        className
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={acceptAttr}
        multiple={multiple}
        onChange={(e) => handleFiles(e.target.files)}
        className="sr-only"
      />
      <div className="flex flex-col items-center gap-2">
        {uploading ? (
          <Loader2 className="h-5 w-5 animate-spin text-[var(--text-mocha)]" />
        ) : (
          <UploadCloud className="h-5 w-5 text-[var(--text-cocoa)]" />
        )}
        <p className="text-xs font-medium text-[var(--text-mocha)]">
          {uploading ? progressText : label}
        </p>
        <p className="text-[11px] text-[var(--text-muted)]">
          Drag &amp; drop on desktop, or tap below from your phone
        </p>
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="mt-1 border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-4 py-1.5 text-xs font-medium text-[var(--text-mocha)] hover:bg-[var(--bg-cream)] disabled:opacity-50"
        >
          {uploading ? "Uploading..." : "Choose File"}
        </button>
      </div>
    </div>
  );
}
