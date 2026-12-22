"use server";

import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { revalidateStorefront } from "@/lib/admin/revalidation";
import { deleteMediaIfUnreferenced } from "@/lib/admin/storage";

export interface ProductEditorPayload {
  id?: string;
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  care_instructions: string;
  category_id: string | null;
  selling_price_rupees: number;
  original_price_rupees: number | null;
  status: "draft" | "published" | "archived";
  availability_type: "ready_to_ship" | "made_to_order" | "out_of_stock";
  stock_quantity: number | null;
  lead_time_days: number;
  is_featured: boolean;
  is_best_seller: boolean;
  is_customizable: boolean;
  occasions: string[];
  tags: string[];
  media: {
    id?: string;
    media_type: "image" | "video";
    storage_path: string;
    public_url: string;
    alt_text: string;
    is_primary: boolean;
    sort_order: number;
  }[];
  variants: {
    name: string;
    price_override_rupees: number | null;
    in_stock: boolean;
  }[];
  customizations: {
    label: string;
    field_type: "text" | "select" | "swatch";
    options: string[];
    additional_price_rupees: number;
    is_required: boolean;
  }[];
  removedStoragePaths?: { storagePath: string; publicUrl: string }[];
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function saveProductAction(payload: ProductEditorPayload) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const title = payload.title.trim();
  const slug = slugify(payload.slug || title);
  if (!title || !slug) {
    return { error: "Product name and valid URL slug are required." };
  }

  const pricePaise = Math.max(0, Math.round((payload.selling_price_rupees || 0) * 100));
  const originalPricePaise =
    payload.original_price_rupees && payload.original_price_rupees > 0
      ? Math.round(payload.original_price_rupees * 100)
      : null;

  const productRow = {
    title,
    slug,
    subtitle: payload.subtitle.trim() || null,
    description: payload.description.trim() || null,
    care_instructions: payload.care_instructions.trim() || null,
    category_id: payload.category_id || null,
    price_paise: pricePaise,
    original_price_paise: originalPricePaise,
    status: payload.status,
    availability_type: payload.availability_type,
    stock_quantity:
      payload.stock_quantity !== null && payload.stock_quantity !== undefined
        ? Math.max(0, Math.floor(payload.stock_quantity))
        : null,
    lead_time_days: Math.max(0, Math.floor(payload.lead_time_days || 0)),
    is_featured: payload.is_featured,
    is_best_seller: payload.is_best_seller,
    is_customizable: payload.is_customizable || payload.customizations.length > 0,
    occasions: payload.occasions,
    tags: payload.tags,
  };

  let productId = payload.id;

  if (productId) {
    const { error } = await supabase
      .from("products")
      .update(productRow)
      .eq("id", productId);
    if (error) return { error: error.message };
  } else {
    const { data, error } = await supabase
      .from("products")
      .insert(productRow)
      .select("id")
      .single();
    if (error || !data) {
      return { error: error?.message ?? "Failed to create product." };
    }
    productId = data.id;
  }

  // Sync media
  await supabase.from("product_media").delete().eq("product_id", productId);
  if (payload.media.length > 0) {
    const { error: mediaErr } = await supabase.from("product_media").insert(
      payload.media.map((m, idx) => ({
        product_id: productId,
        media_type: m.media_type,
        storage_path: m.storage_path,
        public_url: m.public_url,
        alt_text: m.alt_text.trim() || title,
        is_primary: m.is_primary,
        sort_order: idx,
      }))
    );
    if (mediaErr) return { error: mediaErr.message };
  }

  // Sync variants
  await supabase.from("product_variants").delete().eq("product_id", productId);
  if (payload.variants.length > 0) {
    const { error: varErr } = await supabase.from("product_variants").insert(
      payload.variants
        .filter((v) => v.name.trim())
        .map((v, idx) => ({
          product_id: productId,
          name: v.name.trim(),
          price_override_paise:
            v.price_override_rupees !== null && v.price_override_rupees >= 0
              ? Math.round(v.price_override_rupees * 100)
              : null,
          in_stock: v.in_stock,
          sort_order: idx,
        }))
    );
    if (varErr) return { error: varErr.message };
  }

  // Sync customization options
  await supabase
    .from("product_customization_options")
    .delete()
    .eq("product_id", productId);
  if (payload.customizations.length > 0) {
    const { error: custErr } = await supabase
      .from("product_customization_options")
      .insert(
        payload.customizations
          .filter((c) => c.label.trim())
          .map((c, idx) => ({
            product_id: productId,
            label: c.label.trim(),
            field_type: c.field_type,
            options_json: c.options.length > 0 ? c.options : null,
            additional_price_paise: Math.max(
              0,
              Math.round((c.additional_price_rupees || 0) * 100)
            ),
            is_required: c.is_required,
            sort_order: idx,
          }))
      );
    if (custErr) return { error: custErr.message };
  }

  // Safely clean up removed media if no other product references it
  if (payload.removedStoragePaths && payload.removedStoragePaths.length > 0) {
    for (const item of payload.removedStoragePaths) {
      await deleteMediaIfUnreferenced(item.storagePath, item.publicUrl);
    }
  }

  revalidateStorefront();
  return { success: true, productId, slug };
}

export async function updateProductStatusAction(
  id: string,
  status: "draft" | "published" | "archived"
) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("products")
    .update({ status })
    .eq("id", id);

  if (error) return { error: error.message };
  revalidateStorefront();
  return { success: true };
}

export async function duplicateProductAction(id: string) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const { data: source, error } = await supabase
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
    .single();

  if (error || !source) {
    return { error: "Could not load product to duplicate." };
  }

  const newSlug = `${source.slug}-copy-${Date.now().toString(36).slice(-4)}`;
  const { data: created, error: createErr } = await supabase
    .from("products")
    .insert({
      category_id: source.category_id,
      title: `${source.title} (Copy)`,
      slug: newSlug,
      subtitle: source.subtitle,
      description: source.description,
      care_instructions: source.care_instructions,
      price_paise: source.price_paise,
      original_price_paise: source.original_price_paise,
      status: "draft",
      availability_type: source.availability_type,
      stock_quantity: source.stock_quantity,
      lead_time_days: source.lead_time_days,
      occasions: source.occasions ?? [],
      is_featured: false,
      is_best_seller: false,
      is_customizable: source.is_customizable,
      tags: source.tags ?? [],
    })
    .select("id")
    .single();

  if (createErr || !created) {
    return { error: createErr?.message ?? "Duplicate failed." };
  }

  if (Array.isArray(source.product_media) && source.product_media.length > 0) {
    await supabase.from("product_media").insert(
      source.product_media.map((m: Record<string, unknown>) => ({
        product_id: created.id,
        media_type: m.media_type,
        storage_path: m.storage_path,
        public_url: m.public_url,
        alt_text: m.alt_text,
        is_primary: m.is_primary,
        sort_order: m.sort_order,
      }))
    );
  }

  if (
    Array.isArray(source.product_variants) &&
    source.product_variants.length > 0
  ) {
    await supabase.from("product_variants").insert(
      source.product_variants.map((v: Record<string, unknown>) => ({
        product_id: created.id,
        name: v.name,
        price_override_paise: v.price_override_paise,
        in_stock: v.in_stock,
        sort_order: v.sort_order,
      }))
    );
  }

  if (
    Array.isArray(source.product_customization_options) &&
    source.product_customization_options.length > 0
  ) {
    await supabase.from("product_customization_options").insert(
      source.product_customization_options.map((c: Record<string, unknown>) => ({
        product_id: created.id,
        label: c.label,
        field_type: c.field_type,
        options_json: c.options_json,
        additional_price_paise: c.additional_price_paise,
        is_required: c.is_required,
        sort_order: c.sort_order,
      }))
    );
  }

  revalidateStorefront();
  return { success: true, newProductId: created.id };
}
