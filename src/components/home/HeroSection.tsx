"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useStoreConfig } from "@/components/providers/StoreConfigProvider";

export function HeroSection() {
  const { config } = useStoreConfig();

  return (
    <section className="relative overflow-hidden border-b border-[var(--border-hairline)] bg-atelier-grain">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-10 lg:py-14">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="order-2 lg:order-1 lg:col-span-6 lg:pr-4"
          >
            <p className="inline-flex items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-cream)]/85 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
              <span className="h-1.5 w-1.5 bg-[var(--accent-blush-deep)]" />
              <span>Handmade Crochet Atelier</span>
            </p>

            <h1 className="mt-4 font-editorial text-4xl font-normal leading-[1.04] tracking-[-0.02em] text-[var(--text-mocha)] sm:mt-5 sm:text-5xl lg:text-[4rem]">
              {config.heroTitle}
            </h1>

            <p className="mt-4 max-w-md text-base leading-[1.68] text-[var(--text-cocoa)] sm:mt-5">
              {config.heroSubtitle}
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:items-center sm:gap-4">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-2.5 bg-[var(--text-mocha)] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--bg-ivory)] transition-colors hover:bg-[#3A2B26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-mocha)]"
              >
                <span>Explore Collection</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/bouquet-studio"
                className="inline-flex items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-mocha)] transition-colors hover:bg-[var(--bg-cream)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-mocha)]"
              >
                Create Your Own Bouquet
              </Link>
            </div>

            <div className="mt-7 hidden items-center gap-6 border-t border-[var(--border-hairline)] pt-5 text-xs text-[var(--text-cocoa)] sm:flex">
              <div>
                <p className="font-medium uppercase tracking-[0.14em] text-[var(--text-mocha)]">
                  Combed Cotton Yarn
                </p>
                <p className="mt-0.5 text-[var(--text-cocoa)]">
                  Soft, lasting pastel tones
                </p>
              </div>
              <div className="h-8 w-px bg-[var(--border-hairline)]" />
              <div>
                <p className="font-medium uppercase tracking-[0.14em] text-[var(--text-mocha)]">
                  Direct WhatsApp Ordering
                </p>
                <p className="mt-0.5 text-[var(--text-cocoa)]">
                  Personal confirmation &amp; gift notes
                </p>
              </div>
            </div>
          </motion.div>

          {/* Editorial Hero Photography */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="order-1 relative lg:order-2 lg:col-span-6"
          >
            <div className="relative mx-auto max-w-md lg:max-w-[500px] lg:ml-auto">
              <div className="relative aspect-[4/3] w-full overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-cream)] sm:aspect-[5/5]">
                <Image
                  src={config.heroImageUrl}
                  alt={config.heroTitle}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 500px"
                  className="object-cover"
                />
              </div>

              {config.heroFeaturedProduct && (
                <Link
                  href={`/products/${config.heroFeaturedProduct.slug}`}
                  className="group absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3 border border-[var(--border-hairline)] bg-[var(--bg-ivory)]/95 px-4 py-2.5 transition-colors hover:border-[var(--text-mocha)] sm:bottom-5 sm:left-5 sm:right-auto sm:min-w-[270px]"
                >
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--text-cocoa)]">
                      Featured Bouquet
                    </p>
                    <p className="mt-0.5 font-editorial text-lg text-[var(--text-mocha)]">
                      {config.heroFeaturedProduct.title}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-cocoa)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-mocha)]" />
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
