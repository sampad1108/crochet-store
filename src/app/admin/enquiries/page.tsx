import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { EnquiriesClient } from "@/components/admin/EnquiriesClient";
import type { DbEnquiry } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const { data } = await supabase
    .from("enquiries")
    .select("*, enquiry_items ( * )")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <AdminShell
      adminEmail={admin.email}
      title="Enquiries"
      breadcrumb="Enquiries"
    >
      <EnquiriesClient enquiries={(data ?? []) as DbEnquiry[]} />
    </AdminShell>
  );
}
