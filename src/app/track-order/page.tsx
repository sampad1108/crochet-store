"use client";

import Link from "next/link";
import { Instagram, MessageCircle, PackageSearch } from "lucide-react";
import { useStoreConfig } from "@/components/providers/StoreConfigProvider";
import { buildInstagramDmUrl, buildWhatsAppUrl } from "@/lib/enquiry";

export default function TrackOrderPage() {
  const { config } = useStoreConfig();
  const whatsAppUrl = buildWhatsAppUrl(
    `Hello ${config.brandName}! I would like to check the status of my order enquiry.`,
    config.whatsappNumber
  );
  const instagramDmUrl = config.instagramUsername
    ? buildInstagramDmUrl(config.instagramUsername)
    : null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
      <div className="border-b border-[var(--border-hairline)] pb-8 text-center">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
          <PackageSearch className="h-3.5 w-3.5" />
          <span>Order &amp; Enquiry Updates</span>
        </p>
        <h1 className="mt-2 font-editorial text-4xl text-[var(--text-mocha)] sm:text-5xl">
          Track Your Order
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-cocoa)]">
          All order confirmations, crafting progress updates, and courier
          tracking details are shared directly by our studio owner via WhatsApp
          or Instagram DM.
        </p>
      </div>

      <div className="mt-8 space-y-6 border border-[var(--border-hairline)] bg-[var(--bg-white-soft)] p-6 sm:p-8">
        <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
          Check In With Your Enquiry Reference
        </h2>
        <p className="text-sm leading-relaxed text-[var(--text-cocoa)]">
          Simply reply to your existing WhatsApp or Instagram conversation with
          your enquiry reference ID (e.g., <code>PT-ENQ-...</code>) and we will
          share your latest crafting or dispatch update.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          {whatsAppUrl ? (
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[var(--text-mocha)] px-5 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)] transition-colors hover:bg-[#3A2B26]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Message on WhatsApp</span>
            </a>
          ) : (
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 bg-[var(--text-mocha)] px-5 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)] transition-colors hover:bg-[#3A2B26]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Studio Contact</span>
            </Link>
          )}
          {instagramDmUrl && (
            <a
              href={instagramDmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-cream)] px-5 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-mocha)] transition-colors hover:bg-[var(--bg-linen)]"
            >
              <Instagram className="h-4 w-4" />
              <span>Message on Instagram</span>
            </a>
          )}
        </div>

        <p className="text-center text-xs text-[var(--text-muted)]">
          Looking to start a new enquiry?{" "}
          <Link
            href="/shop"
            className="text-[var(--text-mocha)] underline underline-offset-4"
          >
            Browse the catalogue
          </Link>
        </p>
      </div>
    </div>
  );
}
