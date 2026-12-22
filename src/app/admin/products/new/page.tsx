import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductEditorClient } from "@/components/admin/ProductEditorClient";
import type { DbCategory } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("is_archived", false)
    .order("sort_order", { ascending: true });

  return (
    <AdminShell
      adminEmail={admin.email}
      title="New Product"
      breadcrumb="Products / New"
    >
      <ProductEditorClient categories={(categories ?? []) as DbCategory[]} />
    </AdminShell>
  );
}
