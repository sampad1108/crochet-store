"use server";

import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { revalidateStorefront } from "@/lib/admin/revalidation";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function saveCategoryAction(payload: {
  id?: string;
  name: string;
  slug?: string;
  eyebrow: string;
  description: string;
  image_url: string;
  sort_order: number;
  is_visible: boolean;
}) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const cleanName = payload.name.trim();
  if (!cleanName) {
    return { error: "Category name is required." };
  }

  const cleanSlug = slugify(payload.slug || cleanName);
  if (!cleanSlug) {
    return { error: "A valid category slug is required." };
  }

  const row = {
    name: cleanName,
    slug: cleanSlug,
    eyebrow: payload.eyebrow.trim() || null,
    description: payload.description.trim() || null,
    image_url: payload.image_url.trim() || null,
    sort_order: Number.isFinite(payload.sort_order) ? payload.sort_order : 0,
    is_visible: payload.is_visible,
  };

  if (payload.id) {
    const { error } = await supabase
      .from("categories")
      .update(row)
      .eq("id", payload.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("categories").insert(row);
    if (error) return { error: error.message };
  }

  revalidateStorefront();
  return { success: true };
}

export async function toggleCategoryVisibilityAction(
  id: string,
  isVisible: boolean
) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("categories")
    .update({ is_visible: isVisible })
    .eq("id", id);

  if (error) return { error: error.message };
  revalidateStorefront();
  return { success: true };
}

export async function archiveCategoryAction(id: string) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  // Check if any non-archived products still belong to this category
  const { count } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("category_id", id)
    .neq("status", "archived");

  const { error } = await supabase
    .from("categories")
    .update({ is_archived: true, is_visible: false })
    .eq("id", id);

  if (error) return { error: error.message };
  revalidateStorefront();
  return {
    success: true,
    linkedProductsCount: count ?? 0,
  };
}
