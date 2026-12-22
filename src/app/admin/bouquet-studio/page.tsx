import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { BouquetStudioAdminClient } from "@/components/admin/BouquetStudioAdminClient";
import type { DbBouquetComponent } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminBouquetStudioPage() {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const [compRes, settingsRes] = await Promise.all([
    supabase
      .from("bouquet_components")
      .select("*")
      .eq("is_archived", false)
      .order("sort_order", { ascending: true }),
    supabase
      .from("store_settings")
      .select("bouquet_studio_enabled, bouquet_min_stems, bouquet_max_stems")
      .eq("id", 1)
      .maybeSingle(),
  ]);

  const initialSettings = {
    bouquet_studio_enabled: settingsRes.data?.bouquet_studio_enabled ?? true,
    bouquet_min_stems: settingsRes.data?.bouquet_min_stems ?? 1,
    bouquet_max_stems: settingsRes.data?.bouquet_max_stems ?? 24,
  };

  return (
    <AdminShell
      adminEmail={admin.email}
      title="Bouquet Studio"
      breadcrumb="Bouquet Studio"
    >
      <BouquetStudioAdminClient
        components={(compRes.data ?? []) as DbBouquetComponent[]}
        initialSettings={initialSettings}
      />
    </AdminShell>
  );
}
