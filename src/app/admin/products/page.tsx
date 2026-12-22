import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductsListClient } from "@/components/admin/ProductsListClient";
import type { DbCategory, DbProduct } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const [prodRes, catRes] = await Promise.all([
    supabase
      .from("products")
      .select(
        `
        *,
        categories ( id, name, slug ),
        product_media ( * )
      `
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("categories")
      .select("*")
      .eq("is_archived", false)
      .order("sort_order", { ascending: true }),
  ]);

  return (
    <AdminShell
      adminEmail={admin.email}
      title="Products"
      breadcrumb="Products"
    >
      <ProductsListClient
        products={(prodRes.data ?? []) as DbProduct[]}
        categories={(catRes.data ?? []) as DbCategory[]}
      />
    </AdminShell>
  );
}
