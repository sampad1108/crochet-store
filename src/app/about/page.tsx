import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getPublicStorefrontConfig } from "@/lib/data/storefront";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "Discover the slow-craft philosophy, yarn selection, and handmade process behind our crochet studio.",
};

export default async function AboutPage() {
  const config = await getPublicStorefrontConfig();
  const paragraphs = config.artistStoryBody
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
            {config.artistStoryEyebrow}
          </p>
          <h1 className="mt-3 font-editorial text-4xl leading-[1.1] text-[var(--text-mocha)] sm:text-5xl">
            {config.artistStoryTitle}
          </h1>
          <div className="mt-6 space-y-4 text-sm leading-[1.8] text-[var(--text-cocoa)] sm:text-base">
            {paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="bg-[var(--text-mocha)] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--bg-ivory)]"
            >
              Explore the Studio
            </Link>
            <Link
              href="/contact"
              className="border border-[var(--border-strong)] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-mocha)]"
            >
              Get in Touch
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-cream)]">
            <Image
              src={config.artistStoryImageUrl}
              alt={config.artistStoryTitle}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
