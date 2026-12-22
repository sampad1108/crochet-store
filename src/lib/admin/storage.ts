import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Safely deletes a file from `public-media` ONLY if no other database row references it.
 */
export async function deleteMediaIfUnreferenced(
  storagePath: string,
  publicUrl?: string
): Promise<{ deleted: boolean; reason?: string }> {
  if (!storagePath) return { deleted: false, reason: "missing_path" };

  const supabase = await createSupabaseServerClient();

  const [mediaRes, catRes, settingsRes, reelsRes] = await Promise.all([
    supabase
      .from("product_media")
      .select("id", { count: "exact", head: true })
      .eq("storage_path", storagePath),
    publicUrl
      ? supabase
          .from("categories")
          .select("id", { count: "exact", head: true })
          .eq("image_url", publicUrl)
      : Promise.resolve({ count: 0 }),
    publicUrl
      ? supabase
          .from("store_settings")
          .select("id", { count: "exact", head: true })
          .or(
            `logo_url.eq.${publicUrl},hero_image_url.eq.${publicUrl},artist_story_image_url.eq.${publicUrl}`
          )
      : Promise.resolve({ count: 0 }),
    publicUrl
      ? supabase
          .from("instagram_reels")
          .select("id", { count: "exact", head: true })
          .or(`poster_url.eq.${publicUrl},video_url.eq.${publicUrl}`)
      : Promise.resolve({ count: 0 }),
  ]);

  const totalRefs =
    (mediaRes.count ?? 0) +
    (catRes.count ?? 0) +
    (settingsRes.count ?? 0) +
    (reelsRes.count ?? 0);

  if (totalRefs > 0) {
    return { deleted: false, reason: "still_referenced" };
  }

  const { error } = await supabase.storage
    .from("public-media")
    .remove([storagePath]);

  if (error) {
    return { deleted: false, reason: error.message };
  }

  return { deleted: true };
}
