"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/enquiry";
import { useStore } from "@/components/providers/StoreProvider";
import { useStoreConfig } from "@/components/providers/StoreConfigProvider";
import { cn } from "@/lib/utils";

export function FloatingWhatsAppButton() {
  const pathname = usePathname();
  const { pushToast } = useStore();
  const { config } = useStoreConfig();

  // Hide on mobile pages that have a dedicated bottom sticky ordering bar
  const hideOnMobileProduct =
    pathname.startsWith("/products/") || pathname.startsWith("/bouquet-studio");

  const whatsAppUrl = buildWhatsAppUrl(
    `${config.defaultEnquiryGreeting} (${config.brandName})`,
    config.whatsappNumber
  );

  const sharedClasses = cn(
    "fixed bottom-5 right-4 z-30 items-center gap-2 border border-[var(--border-strong)] bg-[var(--text-mocha)] px-4 py-3 text-xs font-medium tracking-[0.08em] text-[var(--bg-ivory)] shadow-[var(--shadow-editorial)] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-mocha)] sm:bottom-6 sm:right-6",
    hideOnMobileProduct ? "hidden lg:inline-flex" : "inline-flex"
  );

  if (whatsAppUrl) {
    return (
      <a
        href={whatsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className={sharedClasses}
      >
        <span className="h-2 w-2 rounded-full bg-[var(--accent-sage)]" />
        <MessageCircle className="h-4 w-4" strokeWidth={1.7} />
        <span className="hidden sm:inline">WhatsApp Studio</span>
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={() =>
        pushToast({
          title: "WhatsApp Unavailable",
          description:
            "Please visit our Contact page or reach out via Instagram.",
          tone: "default",
        })
      }
      aria-label="WhatsApp Studio contact (requires configuration)"
      className={sharedClasses}
    >
      <MessageCircle className="h-4 w-4" strokeWidth={1.7} />
      <span className="hidden sm:inline">WhatsApp Studio</span>
    </button>
  );
}
