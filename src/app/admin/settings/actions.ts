"use server";

import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { revalidateStorefront } from "@/lib/admin/revalidation";

export async function saveStoreSettingsAction(payload: {
  whatsapp_number: string;
  instagram_username: string;
  contact_email: string;
  default_enquiry_greeting: string;
  contact_section_text: string;
  studio_location: string;
}) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const normalizedWhatsapp = payload.whatsapp_number.replace(/\D/g, "");
  if (normalizedWhatsapp && normalizedWhatsapp.length < 10) {
    return {
      error:
        "WhatsApp number must include country code and at least 10 digits (e.g. 9198XXXXXXXX).",
    };
  }

  const cleanInstagram = payload.instagram_username
    .trim()
    .replace(/^@/, "")
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/\/.*$/, "");

  const { error } = await supabase.from("store_settings").upsert({
    id: 1,
    whatsapp_number: normalizedWhatsapp,
    instagram_username: cleanInstagram,
    contact_email: payload.contact_email.trim(),
    default_enquiry_greeting: payload.default_enquiry_greeting.trim(),
    contact_section_text: payload.contact_section_text.trim(),
    studio_location: payload.studio_location.trim(),
  });

  if (error) return { error: error.message };

  revalidateStorefront();
  return { success: true };
}
