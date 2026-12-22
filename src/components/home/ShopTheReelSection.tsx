"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ExternalLink, Instagram } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatPrice } from "@/lib/utils";

interface LiveReelItem {
  id: string;
  title: string;
  caption: string;
  instagramUrl: string | null;
  posterImage: string;
  linkedProduct: {
    id: string;
    slug: string;
    title: string;
    pricePaise: number;
  } | null;
}

export function ShopTheReelSection({ reels }: { reels: LiveReelItem[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (reels.length === 0) {
    return null;
  }

  const scrollByAmount = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    const distance = dir === "left" ? -300 : 300;
    scrollRef.current.scrollBy({ left: distance, behavior: "smooth" });
  };

  return (
    <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-ivory)]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Studio Journal & Reels"
            title="Shop the Reel"
            description="Behind-the-scenes studio moments paired directly with the handmade pieces featured in each look."
          />
          <div className="flex items-center gap-2 self-start lg:hidden">
            <button
              type="button"
              onClick={() => scrollByAmount("left")}
              aria-label="Scroll reels left"
              className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-ivory)] text-[var(--text-mocha)] hover:bg-[var(--bg-cream)]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount("right")}
              aria-label="Scroll reels right"
              className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-ivory)] text-[var(--text-mocha)] hover:bg-[var(--bg-cream)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="no-scrollbar mt-10 flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory lg:grid lg:grid-cols-4 lg:overflow-visible"
        >
          {reels.map((reel) => (
            <div
              key={reel.id}
              className="group w-[74vw] max-w-[290px] shrink-0 snap-start border border-[var(--border-hairline)] bg-[var(--bg-cream)]/50 lg:w-auto lg:max-w-none"
            >
              <div className="relative aspect-[9/14] w-full overflow-hidden bg-[var(--bg-linen)]">
                <Image
                  src={reel.posterImage}
                  alt={reel.title}
                  fill
                  sizes="(max-width: 1024px) 280px, 25vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2C1F1B]/85 via-[#2C1F1B]/15 to-transparent" />

                {reel.instagramUrl ? (
                  <a
                    href={reel.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute left-3 top-3 inline-flex items-center gap-1.5 border border-[var(--bg-ivory)]/40 bg-[#2C1F1B]/60 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--bg-ivory)] hover:bg-[#2C1F1B]"
                  >
                    <Instagram className="h-3 w-3" />
                    <span>Watch Reel</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                ) : (
                  <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 border border-[var(--bg-ivory)]/40 bg-[#2C1F1B]/55 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--bg-ivory)]">
                    <Instagram className="h-3 w-3" />
                    <span>Studio Reel</span>
                  </div>
                )}

                <div className="absolute inset-x-3.5 bottom-3.5 text-[var(--bg-ivory)]">
                  <p className="font-editorial text-xl leading-snug">
                    {reel.title}
                  </p>
                  {reel.caption && (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--bg-ivory)]/90">
                      {reel.caption}
                    </p>
                  )}
                </div>
              </div>

              {reel.linkedProduct && (
                <div className="flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-[var(--bg-ivory)] px-3.5 py-3">
                  <Link
                    href={`/products/${reel.linkedProduct.slug}`}
                    className="min-w-0 flex-1 focus-visible:outline-2 focus-visible:outline-[var(--text-mocha)]"
                  >
                    <p className="truncate text-xs font-medium text-[var(--text-mocha)] hover:underline">
                      {reel.linkedProduct.title}
                    </p>
                    <p className="text-[11px] text-[var(--text-cocoa)]">
                      {formatPrice(reel.linkedProduct.pricePaise)}
                    </p>
                  </Link>
                  <Link
                    href={`/products/${reel.linkedProduct.slug}`}
                    className="border border-[var(--border-hairline)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-mocha)] hover:bg-[var(--bg-cream)]"
                  >
                    View
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
