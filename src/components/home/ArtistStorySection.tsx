"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useStoreConfig } from "@/components/providers/StoreConfigProvider";

export function ArtistStorySection() {
  const { config } = useStoreConfig();
  const paragraphs = config.artistStoryBody
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-white-soft)]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="order-2 lg:order-1 lg:col-span-6 lg:pr-6"
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
              {config.artistStoryEyebrow}
            </p>
            <h2 className="mt-3 font-editorial text-4xl leading-[1.12] text-[var(--text-mocha)] sm:text-5xl">
              {config.artistStoryTitle}
            </h2>
            <div className="mt-6 space-y-4 text-sm leading-[1.8] text-[var(--text-cocoa)] sm:text-base">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <Link
              href="/about"
              className="editorial-link mt-8 text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-mocha)]"
            >
              <span>Read Our Story</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="order-1 lg:order-2 lg:col-span-6"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-cream)]">
              <Image
                src={config.artistStoryImageUrl}
                alt={config.artistStoryTitle}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
