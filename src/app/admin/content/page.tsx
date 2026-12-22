import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentManagerClient } from "@/components/admin/ContentManagerClient";
import type {
  DbFaq,
  DbHomepageSection,
  DbPolicyPage,
  DbStoreSettings,
} from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const [settingsRes, sectionsRes, policiesRes, faqsRes, prodRes] =
    await Promise.all([
      supabase.from("store_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.from("homepage_sections").select("*").order("sort_order"),
      supabase.from("policy_pages").select("*").order("slug"),
      supabase.from("faqs").select("*").order("sort_order"),
      supabase
        .from("products")
        .select("id, title")
        .eq("status", "published")
        .order("title"),
    ]);

  return (
    <AdminShell
      adminEmail={admin.email}
      title="Website Content"
      breadcrumb="Website Content"
    >
      <ContentManagerClient
        settings={(settingsRes.data ?? null) as DbStoreSettings | null}
        sections={(sectionsRes.data ?? []) as DbHomepageSection[]}
        policies={(policiesRes.data ?? []) as DbPolicyPage[]}
        faqs={(faqsRes.data ?? []) as DbFaq[]}
        publishedProducts={
          (prodRes.data ?? []) as { id: string; title: string }[]
        }
      />
    </AdminShell>
  );
}
