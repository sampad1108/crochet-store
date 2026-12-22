"use server";

import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { EnquiryStatus } from "@/types/database";

export async function updateEnquiryAction(
  id: string,
  fromStatus: EnquiryStatus,
  toStatus: EnquiryStatus,
  ownerNotes: string
) {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase
    .from("enquiries")
    .update({
      status: toStatus,
      owner_notes: ownerNotes.trim() || null,
    })
    .eq("id", id);

  if (error) return { error: error.message };

  if (fromStatus !== toStatus) {
    await supabase.from("enquiry_status_history").insert({
      enquiry_id: id,
      from_status: fromStatus,
      to_status: toStatus,
      changed_by: admin.id,
    });
  }

  return { success: true };
}
