import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { ReelsClient } from "@/components/admin/ReelsClient";
import type { DbInstagramReel } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminReelsPage() {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const [reelsRes, prodRes] = await Promise.all([
    supabase
      .from("instagram_reels")
      .select("*, reel_product_links ( product_id )")
      .order("sort_order", { ascending: true }),
    supabase
      .from("products")
      .select("id, title")
      .neq("status", "archived")
      .order("title"),
  ]);

  return (
    <AdminShell
      adminEmail={admin.email}
      title="Instagram Reels"
      breadcrumb="Instagram Reels"
    >
      <ReelsClient
        reels={(reelsRes.data ?? []) as DbInstagramReel[]}
        products={(prodRes.data ?? []) as { id: string; title: string }[]}
      />
    </AdminShell>
  );
}
