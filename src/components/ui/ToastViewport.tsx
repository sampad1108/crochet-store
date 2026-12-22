"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, Heart, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

export function ToastViewport() {
  const { toasts, dismissToast } = useStore();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:bottom-6 sm:right-6"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex items-start gap-3 border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-4 py-3 shadow-[var(--shadow-editorial)]"
          >
            <span
              className={
                toast.tone === "blush"
                  ? "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center bg-[var(--accent-blush)]/45 text-[var(--text-mocha)]"
                  : "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center bg-[var(--accent-sage)]/35 text-[var(--text-mocha)]"
              }
            >
              {toast.tone === "blush" ? (
                <Heart className="h-3.5 w-3.5" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-mocha)]">
                {toast.title}
              </p>
              {toast.description && (
                <p className="mt-0.5 truncate text-xs text-[var(--text-cocoa)]">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[var(--text-cocoa)] hover:text-[var(--text-mocha)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
