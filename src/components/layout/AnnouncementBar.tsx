"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useStoreConfig } from "@/components/providers/StoreConfigProvider";

export function AnnouncementBar() {
  const { config } = useStoreConfig();
  const messages = config.announcements;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (messages.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 4800);
    return () => clearInterval(timer);
  }, [messages.length]);

  if (!config.announcementEnabled || messages.length === 0) {
    return null;
  }

  return (
    <div className="border-b border-[var(--border-hairline)] bg-[var(--text-mocha)] px-4 py-2 text-center text-[var(--bg-ivory)]">
      <div className="relative mx-auto flex h-5 max-w-5xl items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.p
            key={index}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="truncate text-[11px] font-medium tracking-[0.1em] sm:text-xs"
          >
            {messages[index]}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
