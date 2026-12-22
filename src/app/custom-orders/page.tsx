"use client";

import React, { useState } from "react";
import { Sparkles, MessageCircle } from "lucide-react";
import { MessagingOrderDialog } from "@/components/storefront/MessagingOrderDialog";
import { generateEnquiryRef } from "@/lib/enquiry";

export default function CustomOrdersPage() {
  const [name, setName] = useState("");
  const [pieceType, setPieceType] = useState("Custom Bouquet");
  const [palette, setPalette] = useState("");
  const [vision, setVision] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [enquiryRef, setEnquiryRef] = useState(() => generateEnquiryRef());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setEnquiryRef(generateEnquiryRef());
    setDialogOpen(true);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
      <div className="border-b border-[var(--border-hairline)] pb-8">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent-blush-deep)]" />
          <span>Bespoke Commissions</span>
        </p>
        <h1 className="mt-2 font-editorial text-4xl text-[var(--text-mocha)] sm:text-5xl">
          Custom Design Requests
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-cocoa)] sm:text-base">
          Dreaming of a custom-palette wedding bouquet, a portrait plushie, or
          themed keepsakes? Share your vision below and send your enquiry
          directly on WhatsApp or Instagram.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="custom-name"
              className="block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-mocha)]"
            >
              Your Name
            </label>
            <input
              id="custom-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Meera / Aarav"
              className="mt-2 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-4 py-3 text-sm text-[var(--text-mocha)] focus:border-[var(--text-mocha)] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="custom-type"
              className="block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-mocha)]"
            >
              Piece Type
            </label>
            <select
              id="custom-type"
              value={pieceType}
              onChange={(e) => setPieceType(e.target.value)}
              className="mt-2 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-4 py-3 text-sm text-[var(--text-mocha)] focus:border-[var(--text-mocha)] focus:outline-none"
            >
              <option>Custom Bouquet</option>
              <option>Custom Plushie</option>
              <option>Personalized Gift Box</option>
              <option>Event / Wedding Favors</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="custom-palette"
            className="block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-mocha)]"
          >
            Preferred Color Palette
          </label>
          <input
            id="custom-palette"
            type="text"
            value={palette}
            onChange={(e) => setPalette(e.target.value)}
            placeholder="e.g., Warm ivory, sage green, muted lavender"
            className="mt-2 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-4 py-3 text-sm text-[var(--text-mocha)] focus:border-[var(--text-mocha)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="custom-vision"
            className="block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-mocha)]"
          >
            Design Vision &amp; Notes
          </label>
          <textarea
            id="custom-vision"
            rows={4}
            required
            value={vision}
            onChange={(e) => setVision(e.target.value)}
            placeholder="Tell us about the occasion, flower varieties, or personal details you'd love included..."
            className="mt-2 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-4 py-3 text-sm text-[var(--text-mocha)] focus:border-[var(--text-mocha)] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 bg-[var(--text-mocha)] px-8 py-4 text-xs font-medium uppercase tracking-[0.16em] text-[var(--bg-ivory)] transition-colors hover:bg-[#3A2B26]"
        >
          <MessageCircle className="h-4 w-4" />
          <span>Continue to WhatsApp / Instagram Enquiry</span>
        </button>
      </form>

      <MessagingOrderDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        enquiryRef={enquiryRef}
        initialNotes={`Name: ${name || "Guest"} · Palette: ${palette || "Open"} · Vision: ${vision}`}
        items={[
          {
            productId: "custom-commission",
            slug: "custom-orders",
            title: `Custom Commission — ${pieceType}`,
            variantName: palette || "Custom Palette",
            customizationNote: vision,
            quantity: 1,
            unitPricePaise: 0,
          },
        ]}
      />
    </div>
  );
}
