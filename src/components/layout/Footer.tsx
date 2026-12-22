"use client";

import Link from "next/link";
import { Instagram, Mail, MessageCircle, ArrowUpRight } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";
import { buildInstagramDmUrl, buildWhatsAppUrl } from "@/lib/enquiry";
import { useStore } from "@/components/providers/StoreProvider";
import { useStoreConfig } from "@/components/providers/StoreConfigProvider";

export function Footer() {
  const { pushToast } = useStore();
  const { config } = useStoreConfig();

  const whatsAppUrl = buildWhatsAppUrl(
    `${config.defaultEnquiryGreeting}`,
    config.whatsappNumber
  );
  const instagramDmUrl = config.instagramUsername
    ? buildInstagramDmUrl(config.instagramUsername)
    : null;

  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-cream)] text-[var(--text-mocha)]">
      <div className="mx-auto max-w-7xl px-4 py-14 pb-20 sm:px-6 lg:px-10 lg:py-18">
        <div className="grid gap-10 border-b border-[var(--border-hairline)] pb-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <Link href="/" className="inline-block">
              <span className="font-editorial text-3xl font-medium text-[var(--text-mocha)]">
                {config.brandName}
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--text-cocoa)]">
              {config.tagline}. Every bloom, plushie, and keepsake is crocheted
              by hand to hold memories that never wilt.
            </p>
            <p className="mt-4 text-xs text-[var(--text-cocoa)]">
              {config.studioLocation}
            </p>
          </div>

          <div className="lg:col-span-7 lg:pl-12">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
              Order &amp; Connect Directly
            </p>
            <h3 className="mt-2 font-editorial text-2xl text-[var(--text-mocha)] sm:text-3xl">
              {config.contactSectionText}
            </h3>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-[var(--text-cocoa)]">
              Have a special date in mind or want to customize a piece? Message
              our studio directly on WhatsApp or Instagram.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              {whatsAppUrl ? (
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[var(--text-mocha)] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)] transition-colors hover:bg-[#3A2B26]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Message on WhatsApp</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    pushToast({
                      title: "WhatsApp Not Configured",
                      description:
                        "Owner can add the WhatsApp number in Store Settings.",
                      tone: "default",
                    })
                  }
                  className="inline-flex items-center gap-2 bg-[var(--text-mocha)] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp Not Configured</span>
                </button>
              )}

              {instagramDmUrl && (
                <a
                  href={instagramDmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-mocha)] transition-colors hover:bg-[var(--bg-linen)]"
                >
                  <Instagram className="h-4 w-4" />
                  <span>Instagram {config.instagramHandle}</span>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-10 py-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-mocha)]">
              Shop
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--text-cocoa)]">
              {STORE_CONFIG.footer.shopLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-[var(--text-mocha)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-mocha)]">
              Customer Support
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--text-cocoa)]">
              {STORE_CONFIG.footer.supportLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-[var(--text-mocha)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-mocha)]">
              Policies
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--text-cocoa)]">
              {STORE_CONFIG.footer.policyLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-[var(--text-mocha)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-mocha)]">
              Studio Contact
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--text-cocoa)]">
              {config.contactEmail && (
                <li>
                  <a
                    href={`mailto:${config.contactEmail}`}
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--text-mocha)]"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>{config.contactEmail}</span>
                  </a>
                </li>
              )}
              {config.instagramUrl && (
                <li>
                  <a
                    href={config.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--text-mocha)]"
                  >
                    <Instagram className="h-3.5 w-3.5" />
                    <span>{config.instagramHandle}</span>
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-7 text-xs text-[var(--text-cocoa)] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {config.brandName}. Handcrafted with
            care.
          </p>
          <p>
            Availability, delivery &amp; payment confirmed directly with the
            artist.
          </p>
        </div>
      </div>
    </footer>
  );
}
