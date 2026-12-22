"use client";

import { Instagram, Mail, MessageCircle } from "lucide-react";
import { useStoreConfig } from "@/components/providers/StoreConfigProvider";
import { buildInstagramDmUrl, buildWhatsAppUrl } from "@/lib/enquiry";

export default function ContactPage() {
  const { config } = useStoreConfig();
  const whatsAppUrl = buildWhatsAppUrl(
    config.defaultEnquiryGreeting,
    config.whatsappNumber
  );
  const instagramDmUrl = config.instagramUsername
    ? buildInstagramDmUrl(config.instagramUsername)
    : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
      <div className="border-b border-[var(--border-hairline)] pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
          Studio Correspondence
        </p>
        <h1 className="mt-2 font-editorial text-4xl text-[var(--text-mocha)] sm:text-5xl">
          Contact Us
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-cocoa)] sm:text-base">
          {config.contactSectionText}
        </p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-cream)]/60 p-6 space-y-4">
          <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
            Direct Messaging
          </h2>
          <p className="text-sm text-[var(--text-cocoa)]">
            For the fastest response on custom bouquets, color palettes, or
            delivery timelines, reach out on WhatsApp or Instagram.
          </p>
          <div className="flex flex-col gap-3 pt-2">
            {whatsAppUrl && (
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[var(--text-mocha)] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Message on WhatsApp</span>
              </a>
            )}
            {instagramDmUrl && (
              <a
                href={instagramDmUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-mocha)]"
              >
                <Instagram className="h-4 w-4" />
                <span>Instagram {config.instagramHandle}</span>
              </a>
            )}
          </div>
        </div>

        <div className="border border-[var(--border-hairline)] bg-[var(--bg-white-soft)] p-6 space-y-4">
          <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
            Studio Details
          </h2>
          <div className="space-y-3 text-sm text-[var(--text-cocoa)]">
            {config.contactEmail && (
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[var(--text-mocha)]" />
                <a
                  href={`mailto:${config.contactEmail}`}
                  className="hover:underline"
                >
                  {config.contactEmail}
                </a>
              </p>
            )}
            {config.instagramHandle && (
              <p className="flex items-center gap-2.5">
                <Instagram className="h-4 w-4 text-[var(--text-mocha)]" />
                <span>{config.instagramHandle}</span>
              </p>
            )}
            <p className="text-xs text-[var(--text-muted)]">
              {config.studioLocation}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
