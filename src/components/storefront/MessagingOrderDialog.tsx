"use client";

import { useMemo, useState } from "react";
import { Check, Copy, ExternalLink, Info, Instagram, MessageCircle } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { useStore } from "@/components/providers/StoreProvider";
import { useStoreConfig } from "@/components/providers/StoreConfigProvider";
import {
  buildInstagramDmUrl,
  buildInstagramProfileUrl,
  buildStructuredEnquiryMessage,
  buildWhatsAppUrl,
  type EnquiryLineItem,
} from "@/lib/enquiry";
import { formatPrice } from "@/lib/utils";

interface MessagingOrderDialogProps {
  open: boolean;
  onClose: () => void;
  enquiryRef: string;
  items: EnquiryLineItem[];
  initialGiftMessage?: string;
  initialOccasion?: string;
  initialDeliveryDate?: string;
  initialNotes?: string;
  hideGiftMessageInput?: boolean;
}

export function MessagingOrderDialog({
  open,
  onClose,
  enquiryRef,
  items,
  initialGiftMessage = "",
  initialOccasion = "",
  initialDeliveryDate = "",
  initialNotes = "",
  hideGiftMessageInput = false,
}: MessagingOrderDialogProps) {
  const { pushToast } = useStore();
  const { config } = useStoreConfig();
  const [giftMessage, setGiftMessage] = useState(initialGiftMessage);
  const [customerNotes, setCustomerNotes] = useState(initialNotes);
  const [copied, setCopied] = useState(false);

  const effectiveGiftMessage = hideGiftMessageInput
    ? initialGiftMessage
    : giftMessage;

  const message = useMemo(
    () =>
      buildStructuredEnquiryMessage({
        enquiryRef,
        items,
        giftMessage: effectiveGiftMessage,
        occasion: initialOccasion,
        preferredDeliveryDate: initialDeliveryDate,
        customerNotes,
      }),
    [
      enquiryRef,
      items,
      effectiveGiftMessage,
      initialOccasion,
      initialDeliveryDate,
      customerNotes,
    ]
  );

  const whatsAppUrl = useMemo(
    () => buildWhatsAppUrl(message, config.whatsappNumber),
    [message, config.whatsappNumber]
  );
  const instagramDmUrl = useMemo(
    () =>
      config.instagramUsername
        ? buildInstagramDmUrl(config.instagramUsername)
        : null,
    [config.instagramUsername]
  );
  const instagramProfileUrl = useMemo(
    () =>
      config.instagramUsername
        ? buildInstagramProfileUrl(config.instagramUsername)
        : null,
    [config.instagramUsername]
  );

  const recordEnquiry = (channel: "whatsapp" | "instagram") => {
    void fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        enquiryRef,
        channel,
        items,
        giftMessage,
        customerNotes,
      }),
    }).catch(() => {
      // Non-blocking
    });
  };

  const estimatedTotalPaise = useMemo(
    () => items.reduce((sum, i) => sum + i.unitPricePaise * i.quantity, 0),
    [items]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      pushToast({
        title: "Enquiry Copied",
        description: "Paste your structured enquiry into WhatsApp or Instagram DM.",
        tone: "sage",
      });
      setTimeout(() => setCopied(false), 2600);
    } catch {
      pushToast({
        title: "Copy manually",
        description: "Please select and copy the enquiry text below.",
        tone: "default",
      });
    }
  };

  const handleInstagramOrder = async () => {
    recordEnquiry("instagram");
    await handleCopy();
    if (instagramDmUrl) {
      window.open(instagramDmUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Complete Your Order Enquiry"
      maxWidthClass="max-w-2xl"
    >
      <div className="p-6 sm:p-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
          Enquiry Reference · {enquiryRef}
        </p>
        <h2 className="mt-2 font-editorial text-3xl text-[var(--text-mocha)]">
          Send Your Order Enquiry
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-cocoa)]">
          Estimated items total:{" "}
          <strong className="font-semibold text-[var(--text-mocha)]">
            {formatPrice(estimatedTotalPaise)}
          </strong>
          . Availability, delivery charges, and payment are confirmed directly
          with the artist.
        </p>

        {/* Optional Gift Message & Notes */}
        <div className={hideGiftMessageInput ? "mt-5" : "mt-5 grid gap-4 sm:grid-cols-2"}>
          {!hideGiftMessageInput && (
            <div>
              <label
                htmlFor="enquiry-gift-msg"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-mocha)]"
              >
                Gift Message (Optional)
              </label>
              <input
                id="enquiry-gift-msg"
                type="text"
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
                placeholder="Handwritten card note..."
                className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm text-[var(--text-mocha)] focus:border-[var(--text-mocha)] focus:outline-none"
              />
            </div>
          )}
          <div>
            <label
              htmlFor="enquiry-extra-notes"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-mocha)]"
            >
              Delivery City / Notes (Optional)
            </label>
            <input
              id="enquiry-extra-notes"
              type="text"
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              placeholder="Target date, city, or preference..."
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm text-[var(--text-mocha)] focus:border-[var(--text-mocha)] focus:outline-none"
            />
          </div>
        </div>

        {/* Structured Enquiry Preview */}
        <div className="mt-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-cocoa)]">
              Structured Enquiry Message
            </p>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-mocha)] underline underline-offset-4 hover:text-[var(--accent-blush-deep)]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--accent-sage-deep)]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Message</span>
                </>
              )}
            </button>
          </div>
          <pre className="mt-2 max-h-48 overflow-y-auto whitespace-pre-wrap border border-[var(--border-hairline)] bg-[var(--bg-cream)]/65 p-3.5 font-sans text-xs leading-relaxed text-[var(--text-mocha)]">
            {message}
          </pre>
        </div>

        {/* Unconfigured WhatsApp Notice */}
        {!whatsAppUrl && (
          <div className="mt-4 flex items-start gap-2.5 border border-[var(--border-hairline)] bg-[var(--bg-cream)] p-3 text-xs text-[var(--text-cocoa)]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-mocha)]" />
            <p>
              Direct WhatsApp ordering is currently unavailable. Please copy
              your enquiry message below or reach out via Instagram.
            </p>
          </div>
        )}

        {/* Primary Messaging CTAs */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {whatsAppUrl ? (
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => recordEnquiry("whatsapp")}
              className="inline-flex items-center justify-center gap-2 bg-[var(--text-mocha)] px-5 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)] transition-colors hover:bg-[#3A2B26]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Order on WhatsApp</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-75" />
            </a>
          ) : (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-2 bg-[var(--text-mocha)] px-5 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)] transition-colors hover:bg-[#3A2B26]"
            >
              <Copy className="h-4 w-4" />
              <span>{copied ? "Enquiry Copied" : "Copy Enquiry Message"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleInstagramOrder}
            className="inline-flex items-center justify-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-cream)] px-5 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-mocha)] transition-colors hover:bg-[var(--bg-linen)]"
          >
            <Instagram className="h-4 w-4" />
            <span>Copy &amp; Open Instagram DM</span>
          </button>
        </div>

        {/* Honest Disclaimer + Instagram Profile Fallback */}
        <div className="mt-5 space-y-2 border-t border-[var(--border-hairline)] pt-4 text-xs leading-relaxed text-[var(--text-cocoa)]">
          <p>
            <strong>Please note:</strong> Opening WhatsApp or Instagram does not
            automatically send your enquiry or confirm an order. Please tap{" "}
            <strong>Send</strong> in WhatsApp (or paste and send in Instagram
            DM) to complete your enquiry.
          </p>
          {instagramProfileUrl && (
            <p>
              Instagram fallback:{" "}
              <a
                href={instagramProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[var(--text-mocha)] underline underline-offset-4"
              >
                {config.instagramHandle}
              </a>
            </p>
          )}
        </div>
      </div>
    </Dialog>
  );
}
