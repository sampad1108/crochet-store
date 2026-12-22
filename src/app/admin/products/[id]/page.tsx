import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductEditorClient } from "@/components/admin/ProductEditorClient";
import type { DbCategory, DbProduct } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const [prodRes, catRes] = await Promise.all([
    supabase
      .from("products")
      .select(
        `
        *,
        product_media ( * ),
        product_variants ( * ),
        product_customization_options ( * )
      `
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("categories")
      .select("*")
      .eq("is_archived", false)
      .order("sort_order", { ascending: true }),
  ]);

  if (!prodRes.data) notFound();

  return (
    <AdminShell
      adminEmail={admin.email}
      title="Edit Product"
      breadcrumb={`Products / ${prodRes.data.title}`}
    >
      <ProductEditorClient
        product={prodRes.data as DbProduct}
        categories={(catRes.data ?? []) as DbCategory[]}
      />
    </AdminShell>
  );
}
