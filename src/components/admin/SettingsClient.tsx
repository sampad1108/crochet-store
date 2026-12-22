"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { DbStoreSettings } from "@/types/database";
import { saveStoreSettingsAction } from "@/app/admin/settings/actions";
import { useStore } from "@/components/providers/StoreProvider";

export function SettingsClient({
  settings,
}: {
  settings: DbStoreSettings | null;
}) {
  const router = useRouter();
  const { pushToast } = useStore();
  const [saving, setSaving] = useState(false);

  const [whatsappNumber, setWhatsappNumber] = useState(
    settings?.whatsapp_number ?? ""
  );
  const [instagramUsername, setInstagramUsername] = useState(
    settings?.instagram_username ?? ""
  );
  const [contactEmail, setContactEmail] = useState(
    settings?.contact_email ?? ""
  );
  const [defaultGreeting, setDefaultGreeting] = useState(
    settings?.default_enquiry_greeting ??
      "Hello! I would like to place an order enquiry."
  );
  const [contactSectionText, setContactSectionText] = useState(
    settings?.contact_section_text ??
      "Personal guidance on colors, gifting & custom bouquets."
  );
  const [studioLocation, setStudioLocation] = useState(
    settings?.studio_location ?? "Handcrafted in India · Shipping Nationwide"
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveStoreSettingsAction({
      whatsapp_number: whatsappNumber,
      instagram_username: instagramUsername,
      contact_email: contactEmail,
      default_enquiry_greeting: defaultGreeting,
      contact_section_text: contactSectionText,
      studio_location: studioLocation,
    });
    setSaving(false);

    if (res.error) {
      pushToast({ title: "Save failed", description: res.error, tone: "blush" });
      return;
    }

    pushToast({
      title: "Store settings saved",
      description:
        "All WhatsApp & Instagram ordering buttons now use your updated settings.",
      tone: "sage",
    });
    router.refresh();
  };

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-3xl space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-6">
        <h1 className="font-editorial text-3xl text-[var(--text-mocha)] sm:text-4xl">
          Store Settings &amp; Messaging
        </h1>
        <p className="mt-1 text-sm text-[var(--text-cocoa)]">
          Configure your WhatsApp ordering number, Instagram handle, and contact
          details. Changes update every ordering button on the storefront.
        </p>
      </div>

      <div className="space-y-5 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-6">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
            Business WhatsApp Number (with Country Code)
          </label>
          <input
            type="text"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="9198XXXXXXXX"
            className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm"
          />
          <p className="mt-1 text-[11px] text-[var(--text-cocoa)]">
            Digits only with country code (e.g., 91 followed by your 10-digit
            number). Leave blank to disable WhatsApp links.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
            Instagram Username
          </label>
          <input
            type="text"
            value={instagramUsername}
            onChange={(e) => setInstagramUsername(e.target.value)}
            placeholder="yourstudiohandle"
            className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
            Business Email
          </label>
          <input
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="hello@yourdomain.com"
            className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
            Default Enquiry Greeting
          </label>
          <input
            type="text"
            value={defaultGreeting}
            onChange={(e) => setDefaultGreeting(e.target.value)}
            className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
            Contact Section Text
          </label>
          <textarea
            rows={2}
            value={contactSectionText}
            onChange={(e) => setContactSectionText(e.target.value)}
            className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
            Studio Location / Shipping Line
          </label>
          <input
            type="text"
            value={studioLocation}
            onChange={(e) => setStudioLocation(e.target.value)}
            className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-[var(--text-mocha)] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)] hover:bg-[#3A2B26] disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Contact Settings"}
        </button>
      </div>
    </form>
  );
}
