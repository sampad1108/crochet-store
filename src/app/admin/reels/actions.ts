"use server";

import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { revalidateStorefront } from "@/lib/admin/revalidation";

export async function saveReelAction(payload: {
  id?: string;
  title: string;
  caption: string;
  instagram_url: string;
  poster_url: string;
  sort_order: number;
  is_visible: boolean;
  linked_product_id: string | null;
}) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  if (!payload.title.trim() || !payload.poster_url.trim()) {
    return { error: "Reel title and cover image are required." };
  }

  const row = {
    title: payload.title.trim(),
    caption: payload.caption.trim() || null,
    instagram_url: payload.instagram_url.trim() || null,
    poster_url: payload.poster_url.trim(),
    sort_order: Number.isFinite(payload.sort_order) ? payload.sort_order : 0,
    is_visible: payload.is_visible,
  };

  let reelId = payload.id;
  if (reelId) {
    const { error } = await supabase
      .from("instagram_reels")
      .update(row)
      .eq("id", reelId);
    if (error) return { error: error.message };
  } else {
    const { data, error } = await supabase
      .from("instagram_reels")
      .insert(row)
      .select("id")
      .single();
    if (error || !data) return { error: error?.message ?? "Save failed." };
    reelId = data.id;
  }

  await supabase.from("reel_product_links").delete().eq("reel_id", reelId);
  if (payload.linked_product_id) {
    await supabase.from("reel_product_links").insert({
      reel_id: reelId,
      product_id: payload.linked_product_id,
    });
  }

  revalidateStorefront();
  return { success: true };
}

export async function deleteReelAction(id: string) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("instagram_reels").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidateStorefront();
  return { success: true };
}
