import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";

const ACCENT_CLASSES = {
  blush: "border-t-[var(--accent-blush-deep)] bg-[var(--accent-blush)]/14 hover:bg-[var(--accent-blush)]/25",
  sage: "border-t-[var(--accent-sage-deep)] bg-[var(--accent-sage)]/14 hover:bg-[var(--accent-sage)]/25",
  lavender: "border-t-[var(--accent-lavender-deep)] bg-[var(--accent-lavender)]/14 hover:bg-[var(--accent-lavender)]/25",
} as const;

export function OccasionStrip() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24">
      <SectionHeading
        eyebrow="Thoughtful Gifting"
        title="Shop by Occasion"
        description="Find a lasting keepsake tailored to the moment you're celebrating."
        actionLabel="Browse All Gifts"
        actionHref="/shop"
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {STORE_CONFIG.occasions.map((occasion, idx) => (
          <Link
            key={occasion.slug}
            href={`/shop?occasion=${occasion.slug}`}
            className={cn(
              "group flex flex-col justify-between border border-[var(--border-hairline)] border-t-2 p-4 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-mocha)]",
              ACCENT_CLASSES[occasion.accent]
            )}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
                  0{idx + 1}
                </span>
                <ArrowUpRight className="h-4 w-4 text-[var(--text-cocoa)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-mocha)]" />
              </div>

              <div className="relative mt-3 aspect-[16/10] w-full overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-cream)]">
                <Image
                  src={occasion.image}
                  alt={occasion.title}
                  fill
                  sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 220px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              <h3 className="mt-3.5 font-editorial text-2xl text-[var(--text-mocha)]">
                {occasion.title}
              </h3>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-cocoa)]">
              {occasion.subtitle}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
