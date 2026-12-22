"use server";

import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { revalidateStorefront } from "@/lib/admin/revalidation";

export async function saveWebsiteContentAction(payload: {
  brand_name: string;
  tagline: string;
  wordmark_subtitle: string;
  logo_url: string | null;
  announcement_enabled: boolean;
  announcement_texts: string[];
  hero_title: string;
  hero_subtitle: string;
  hero_image_url: string | null;
  hero_featured_product_id: string | null;
  artist_story_eyebrow: string;
  artist_story_title: string;
  artist_story_body: string;
  artist_story_image_url: string | null;
  sections: { section_key: string; is_visible: boolean }[];
  policies: { slug: string; title: string; content_markdown: string }[];
  faqs: {
    id?: string;
    category: string;
    question: string;
    answer: string;
    is_visible: boolean;
  }[];
}) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const { error: settingsErr } = await supabase
    .from("store_settings")
    .upsert({
      id: 1,
      brand_name: payload.brand_name.trim() || "Petal & Thread",
      tagline: payload.tagline.trim(),
      wordmark_subtitle: payload.wordmark_subtitle.trim(),
      logo_url: payload.logo_url || null,
      announcement_enabled: payload.announcement_enabled,
      announcement_texts: payload.announcement_texts.filter((t) => t.trim()),
      hero_title: payload.hero_title.trim(),
      hero_subtitle: payload.hero_subtitle.trim(),
      hero_image_url: payload.hero_image_url || null,
      hero_featured_product_id: payload.hero_featured_product_id || null,
      artist_story_eyebrow: payload.artist_story_eyebrow.trim(),
      artist_story_title: payload.artist_story_title.trim(),
      artist_story_body: payload.artist_story_body.trim(),
      artist_story_image_url: payload.artist_story_image_url || null,
    });

  if (settingsErr) return { error: settingsErr.message };

  for (const sec of payload.sections) {
    await supabase
      .from("homepage_sections")
      .update({ is_visible: sec.is_visible })
      .eq("section_key", sec.section_key);
  }

  for (const pol of payload.policies) {
    await supabase.from("policy_pages").upsert({
      slug: pol.slug,
      title: pol.title.trim(),
      content_markdown: pol.content_markdown.trim(),
    });
  }

  await supabase.from("faqs").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  const cleanFaqs = payload.faqs.filter((f) => f.question.trim() && f.answer.trim());
  if (cleanFaqs.length > 0) {
    await supabase.from("faqs").insert(
      cleanFaqs.map((f, idx) => ({
        category: f.category.trim() || "General",
        question: f.question.trim(),
        answer: f.answer.trim(),
        is_visible: f.is_visible,
        sort_order: idx,
      }))
    );
  }

  revalidateStorefront();
  return { success: true };
}
