"use client";

import { Dialog } from "@/components/ui/Dialog";

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  loading?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  loading = false,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={title} maxWidthClass="max-w-md">
      <div className="p-6">
        <h3 className="font-editorial text-2xl text-[var(--text-mocha)]">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-cocoa)]">
          {description}
        </p>
        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="border border-[var(--border-strong)] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[var(--text-mocha)] hover:bg-[var(--bg-cream)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="bg-[#9E4A4A] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-[#823A3A] disabled:opacity-60"
          >
            {loading ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
