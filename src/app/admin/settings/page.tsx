import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsClient } from "@/components/admin/SettingsClient";
import type { DbStoreSettings } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const { data } = await supabase
    .from("store_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  return (
    <AdminShell
      adminEmail={admin.email}
      title="Store Settings"
      breadcrumb="Store Settings"
    >
      <SettingsClient settings={(data ?? null) as DbStoreSettings | null} />
    </AdminShell>
  );
}
