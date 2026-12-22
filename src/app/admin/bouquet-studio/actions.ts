"use server";

import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { revalidateStorefront } from "@/lib/admin/revalidation";
import { deleteMediaIfUnreferenced } from "@/lib/admin/storage";
import type {
  BouquetColorOption,
  BouquetComponentType,
} from "@/types/database";

export async function saveBouquetStudioSettingsAction(payload: {
  bouquet_studio_enabled: boolean;
  bouquet_min_stems: number;
  bouquet_max_stems: number;
}) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const minStems = Math.max(1, Math.floor(payload.bouquet_min_stems || 1));
  const maxStems = Math.max(minStems, Math.floor(payload.bouquet_max_stems || 24));

  const { error } = await supabase.from("store_settings").upsert({
    id: 1,
    bouquet_studio_enabled: payload.bouquet_studio_enabled,
    bouquet_min_stems: minStems,
    bouquet_max_stems: maxStems,
  });

  if (error) return { error: error.message };
  revalidateStorefront();
  return { success: true };
}

export async function saveBouquetComponentAction(payload: {
  id?: string;
  component_type: BouquetComponentType;
  name: string;
  description: string;
  image_url: string;
  storage_path: string;
  transparent_image_url: string;
  transparent_storage_path: string;
  available_colors: BouquetColorOption[];
  price_rupees: number;
  is_available: boolean;
  is_visible: boolean;
  sort_order: number;
}) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const cleanName = payload.name.trim();
  if (!cleanName) {
    return { error: "Component name is required." };
  }

  const row = {
    component_type: payload.component_type,
    name: cleanName,
    description: payload.description.trim() || null,
    image_url: payload.image_url.trim() || null,
    storage_path: payload.storage_path.trim() || null,
    transparent_image_url: payload.transparent_image_url.trim() || null,
    transparent_storage_path: payload.transparent_storage_path.trim() || null,
    available_colors: payload.available_colors.filter((c) => c.name.trim()),
    price_paise: Math.max(0, Math.round((payload.price_rupees || 0) * 100)),
    is_available: payload.is_available,
    is_visible: payload.is_visible,
    sort_order: Number.isFinite(payload.sort_order) ? payload.sort_order : 0,
  };

  if (payload.id) {
    const { error } = await supabase
      .from("bouquet_components")
      .update(row)
      .eq("id", payload.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("bouquet_components").insert(row);
    if (error) return { error: error.message };
  }

  revalidateStorefront();
  return { success: true };
}

export async function toggleBouquetComponentAction(
  id: string,
  patch: { is_available?: boolean; is_visible?: boolean }
) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("bouquet_components")
    .update(patch)
    .eq("id", id);

  if (error) return { error: error.message };
  revalidateStorefront();
  return { success: true };
}

export async function archiveBouquetComponentAction(id: string) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("bouquet_components")
    .update({ is_archived: true, is_visible: false })
    .eq("id", id);

  if (error) return { error: error.message };
  revalidateStorefront();
  return { success: true };
}

export async function deleteBouquetComponentAction(
  id: string,
  storagePath?: string | null,
  publicUrl?: string | null
) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("bouquet_components")
    .delete()
    .eq("id", id);

  if (error) return { error: error.message };

  if (storagePath) {
    await deleteMediaIfUnreferenced(storagePath, publicUrl ?? undefined);
  }

  revalidateStorefront();
  return { success: true };
}
