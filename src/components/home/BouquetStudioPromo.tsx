"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Flower2 } from "lucide-react";

export function BouquetStudioPromo() {
  return (
    <section className="border-y border-[var(--border-hairline)] bg-[var(--bg-cream)]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Visual */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative lg:col-span-6"
          >
            <div className="relative aspect-[5/4] w-full overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-ivory)]">
              <Image
                src="/images/bouquet-studio-promo.jpg"
                alt="Loose handmade crochet roses, daisies, lavender sprigs, sage eucalyptus, and silk ribbons"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-ivory)] px-3 py-2.5">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  Step 01
                </p>
                <p className="mt-0.5 font-editorial text-base text-[var(--text-mocha)]">
                  Choose Wrap
                </p>
              </div>
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-ivory)] px-3 py-2.5">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  Step 02
                </p>
                <p className="mt-0.5 font-editorial text-base text-[var(--text-mocha)]">
                  Pick Stems
                </p>
              </div>
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-ivory)] px-3 py-2.5">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  Step 03
                </p>
                <p className="mt-0.5 font-editorial text-base text-[var(--text-mocha)]">
                  Add Gift Note
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 lg:pl-4"
          >
            <span className="inline-flex items-center gap-2 border border-[var(--accent-lavender-deep)]/40 bg-[var(--accent-lavender)]/20 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--text-mocha)]">
              <Flower2 className="h-3.5 w-3.5 text-[var(--accent-lavender-deep)]" />
              <span>Bespoke Bouquets</span>
            </span>

            <h2 className="mt-5 font-editorial text-4xl leading-[1.1] text-[var(--text-mocha)] sm:text-5xl">
              Build a bouquet as{" "}
              <span className="italic">personal</span> as your story.
            </h2>

            <p className="mt-5 text-sm leading-[1.75] text-[var(--text-cocoa)] sm:text-base">
              Tell us your favorite stems—dusty blush roses, muted lavender
              sprigs, sage eucalyptus, and linen wrapping paper—and we&apos;ll
              handcraft your custom arrangement to order.
            </p>

            <ul className="mt-6 space-y-2.5 border-y border-[var(--border-hairline)] py-5 text-sm text-[var(--text-mocha)]">
              <li className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 bg-[var(--accent-blush-deep)]" />
                <span>Curated 3-stem, 6-stem, and 12-stem bouquet tiers</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 bg-[var(--accent-sage-deep)]" />
                <span>Linen, kraft, and pastel tissue wrapping palettes</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 bg-[var(--accent-lavender-deep)]" />
                <span>Need a custom bouquet today? Request one via Custom Orders</span>
              </li>
            </ul>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/bouquet-studio"
                className="inline-flex items-center justify-center gap-2 bg-[var(--text-mocha)] px-7 py-4 text-xs font-medium uppercase tracking-[0.16em] text-[var(--bg-ivory)] transition-colors hover:bg-[#3A2B26]"
              >
                <span>Preview Bouquet Studio</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/custom-orders"
                className="inline-flex items-center justify-center border border-[var(--border-strong)] px-6 py-4 text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-mocha)] transition-colors hover:bg-[var(--bg-ivory)]"
              >
                Request Custom Bouquet
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
