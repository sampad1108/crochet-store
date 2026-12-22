import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { deleteMediaIfUnreferenced } from "@/lib/admin/storage";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  MediaLibraryClient,
  type StorageMediaItem,
} from "@/components/admin/MediaLibraryClient";

export const dynamic = "force-dynamic";

async function listFolderRecursive(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  prefix = ""
): Promise<string[]> {
  const { data } = await supabase.storage
    .from("public-media")
    .list(prefix, { limit: 100 });
  if (!data) return [];

  const paths: string[] = [];
  for (const entry of data) {
    const fullPath = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.id === null) {
      const nested = await listFolderRecursive(supabase, fullPath);
      paths.push(...nested);
    } else if (entry.name !== ".emptyFolderPlaceholder") {
      paths.push(fullPath);
    }
  }
  return paths;
}

export default async function AdminMediaPage() {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const [paths, mediaRes, catRes, settingsRes, reelsRes] = await Promise.all([
    listFolderRecursive(supabase),
    supabase.from("product_media").select("storage_path, public_url"),
    supabase.from("categories").select("image_url"),
    supabase
      .from("store_settings")
      .select("logo_url, hero_image_url, artist_story_image_url")
      .eq("id", 1)
      .maybeSingle(),
    supabase.from("instagram_reels").select("poster_url, video_url"),
  ]);

  const usedUrls = new Set<string>();
  const usedPaths = new Set<string>();

  for (const m of mediaRes.data ?? []) {
    usedPaths.add(m.storage_path);
    usedUrls.add(m.public_url);
  }
  for (const c of catRes.data ?? []) {
    if (c.image_url) usedUrls.add(c.image_url);
  }
  if (settingsRes.data) {
    if (settingsRes.data.logo_url) usedUrls.add(settingsRes.data.logo_url);
    if (settingsRes.data.hero_image_url)
      usedUrls.add(settingsRes.data.hero_image_url);
    if (settingsRes.data.artist_story_image_url)
      usedUrls.add(settingsRes.data.artist_story_image_url);
  }
  for (const r of reelsRes.data ?? []) {
    if (r.poster_url) usedUrls.add(r.poster_url);
    if (r.video_url) usedUrls.add(r.video_url);
  }

  const items: StorageMediaItem[] = paths.map((storagePath) => {
    const {
      data: { publicUrl },
    } = supabase.storage.from("public-media").getPublicUrl(storagePath);
    return {
      name: storagePath.split("/").pop() || storagePath,
      storagePath,
      publicUrl,
      isReferenced: usedPaths.has(storagePath) || usedUrls.has(publicUrl),
    };
  });

  async function handleDelete(storagePath: string, publicUrl: string) {
    "use server";
    await requireAdmin();
    const res = await deleteMediaIfUnreferenced(storagePath, publicUrl);
    return {
      deleted: res.deleted,
      error: res.reason,
    };
  }

  return (
    <AdminShell
      adminEmail={admin.email}
      title="Media Library"
      breadcrumb="Media Library"
    >
      <MediaLibraryClient items={items} onDeletePath={handleDelete} />
    </AdminShell>
  );
}
