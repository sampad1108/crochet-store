import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { CategoriesClient } from "@/components/admin/CategoriesClient";
import type { DbCategory } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const [catRes, prodRes] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("is_archived", false)
      .order("sort_order", { ascending: true }),
    supabase
      .from("products")
      .select("category_id")
      .neq("status", "archived"),
  ]);

  const countMap = new Map<string, number>();
  for (const row of prodRes.data ?? []) {
    if (row.category_id) {
      countMap.set(row.category_id, (countMap.get(row.category_id) ?? 0) + 1);
    }
  }

  const categories = ((catRes.data ?? []) as DbCategory[]).map((c) => ({
    ...c,
    productCount: countMap.get(c.id) ?? 0,
  }));

  return (
    <AdminShell
      adminEmail={admin.email}
      title="Categories"
      breadcrumb="Categories"
    >
      <CategoriesClient categories={categories} />
    </AdminShell>
  );
}
