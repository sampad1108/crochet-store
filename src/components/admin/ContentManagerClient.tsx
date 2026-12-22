"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import type {
  DbFaq,
  DbHomepageSection,
  DbPolicyPage,
  DbStoreSettings,
} from "@/types/database";
import { saveWebsiteContentAction } from "@/app/admin/content/actions";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { useStore } from "@/components/providers/StoreProvider";

export function ContentManagerClient({
  settings,
  sections,
  policies,
  faqs,
  publishedProducts,
}: {
  settings: DbStoreSettings | null;
  sections: DbHomepageSection[];
  policies: DbPolicyPage[];
  faqs: DbFaq[];
  publishedProducts: { id: string; title: string }[];
}) {
  const router = useRouter();
  const { pushToast } = useStore();
  const [saving, setSaving] = useState(false);

  const [brandName, setBrandName] = useState(
    settings?.brand_name ?? "Petal & Thread"
  );
  const [tagline, setTagline] = useState(settings?.tagline ?? "");
  const [wordmarkSubtitle, setWordmarkSubtitle] = useState(
    settings?.wordmark_subtitle ?? "Handmade Atelier"
  );
  const [logoUrl, setLogoUrl] = useState<string | null>(
    settings?.logo_url ?? null
  );
  const [announcementEnabled, setAnnouncementEnabled] = useState(
    settings?.announcement_enabled ?? true
  );
  const [announcementsText, setAnnouncementsText] = useState(
    (settings?.announcement_texts ?? []).join("\n")
  );
  const [heroTitle, setHeroTitle] = useState(
    settings?.hero_title ?? "Flowers that never fade."
  );
  const [heroSubtitle, setHeroSubtitle] = useState(
    settings?.hero_subtitle ?? ""
  );
  const [heroImageUrl, setHeroImageUrl] = useState<string | null>(
    settings?.hero_image_url ?? null
  );
  const [heroFeaturedProductId, setHeroFeaturedProductId] = useState(
    settings?.hero_featured_product_id ?? ""
  );
  const [artistEyebrow, setArtistEyebrow] = useState(
    settings?.artist_story_eyebrow ?? "Behind the Hook"
  );
  const [artistTitle, setArtistTitle] = useState(
    settings?.artist_story_title ?? "Slow stitches, lasting warmth."
  );
  const [artistBody, setArtistBody] = useState(
    settings?.artist_story_body ?? ""
  );
  const [artistImageUrl, setArtistImageUrl] = useState<string | null>(
    settings?.artist_story_image_url ?? null
  );

  const [sectionState, setSectionState] = useState(sections);
  const [policyState, setPolicyState] = useState(policies);
  const [faqState, setFaqState] = useState(
    faqs.map((f) => ({
      category: f.category,
      question: f.question,
      answer: f.answer,
      is_visible: f.is_visible,
    }))
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveWebsiteContentAction({
      brand_name: brandName,
      tagline,
      wordmark_subtitle: wordmarkSubtitle,
      logo_url: logoUrl,
      announcement_enabled: announcementEnabled,
      announcement_texts: announcementsText.split("\n"),
      hero_title: heroTitle,
      hero_subtitle: heroSubtitle,
      hero_image_url: heroImageUrl,
      hero_featured_product_id: heroFeaturedProductId || null,
      artist_story_eyebrow: artistEyebrow,
      artist_story_title: artistTitle,
      artist_story_body: artistBody,
      artist_story_image_url: artistImageUrl,
      sections: sectionState.map((s) => ({
        section_key: s.section_key,
        is_visible: s.is_visible,
      })),
      policies: policyState,
      faqs: faqState,
    });
    setSaving(false);

    if (res.error) {
      pushToast({ title: "Save failed", description: res.error, tone: "blush" });
      return;
    }

    pushToast({
      title: "Website content saved",
      description: "Live storefront updated.",
      tone: "sage",
    });
    router.refresh();
  };

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-editorial text-3xl text-[var(--text-mocha)] sm:text-4xl">
            Website Content
          </h1>
          <p className="mt-1 text-sm text-[var(--text-cocoa)]">
            Update brand identity, hero, artist story, FAQs, policies, and
            section visibility.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.12em]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Preview Storefront</span>
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="bg-[var(--text-mocha)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)] disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Brand Identity */}
      <section className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-5 sm:p-6">
        <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
          Brand &amp; Announcement Bar
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Brand Name
            </label>
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Subtitle
            </label>
            <input
              type="text"
              value={wordmarkSubtitle}
              onChange={(e) => setWordmarkSubtitle(e.target.value)}
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Tagline
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.12em] mb-1.5">
            Brand Logo (Optional)
          </label>
          {logoUrl && (
            <div className="mb-2 flex items-center gap-3">
              <div className="relative h-12 w-32 border border-[var(--border-hairline)] bg-white">
                <Image src={logoUrl} alt="Logo" fill className="object-contain p-1" />
              </div>
              <button
                type="button"
                onClick={() => setLogoUrl(null)}
                className="text-xs text-[#9E4A4A] underline"
              >
                Remove logo
              </button>
            </div>
          )}
          <MediaUploader
            folder="brand"
            accept="image"
            label="Upload brand logo"
            onUploaded={(f) => f[0] && setLogoUrl(f[0].publicUrl)}
          />
        </div>

        <label className="flex items-center gap-2 text-sm pt-2">
          <input
            type="checkbox"
            checked={announcementEnabled}
            onChange={(e) => setAnnouncementEnabled(e.target.checked)}
          />
          <span>Show top announcement bar</span>
        </label>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
            Announcement Lines (One per line)
          </label>
          <textarea
            rows={3}
            value={announcementsText}
            onChange={(e) => setAnnouncementsText(e.target.value)}
            className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
          />
        </div>
      </section>

      {/* Hero Section */}
      <section className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-5 sm:p-6">
        <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
          Homepage Hero
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Hero Headline
            </label>
            <input
              type="text"
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Featured Hero Product
            </label>
            <select
              value={heroFeaturedProductId}
              onChange={(e) => setHeroFeaturedProductId(e.target.value)}
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
            >
              <option value="">None</option>
              {publishedProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
            Hero Description
          </label>
          <textarea
            rows={2}
            value={heroSubtitle}
            onChange={(e) => setHeroSubtitle(e.target.value)}
            className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.12em] mb-1.5">
            Hero Image
          </label>
          <MediaUploader
            folder="banners"
            accept="image"
            label="Upload hero photograph"
            onUploaded={(f) => f[0] && setHeroImageUrl(f[0].publicUrl)}
          />
        </div>
      </section>

      {/* Artist Story */}
      <section className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-5 sm:p-6">
        <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
          Artist Story
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Eyebrow
            </label>
            <input
              type="text"
              value={artistEyebrow}
              onChange={(e) => setArtistEyebrow(e.target.value)}
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
              Heading
            </label>
            <input
              type="text"
              value={artistTitle}
              onChange={(e) => setArtistTitle(e.target.value)}
              className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
            Story Paragraphs
          </label>
          <textarea
            rows={4}
            value={artistBody}
            onChange={(e) => setArtistBody(e.target.value)}
            className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
          />
        </div>
        <MediaUploader
          folder="story"
          accept="image"
          label="Upload artist studio photograph"
          onUploaded={(f) => f[0] && setArtistImageUrl(f[0].publicUrl)}
        />
      </section>

      {/* Section Visibility */}
      <section className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-5 sm:p-6">
        <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
          Homepage Section Visibility
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sectionState.map((s) => (
            <label
              key={s.section_key}
              className="flex items-center gap-2.5 border border-[var(--border-hairline)] bg-[var(--bg-white-soft)] px-3.5 py-2.5 text-sm"
            >
              <input
                type="checkbox"
                checked={s.is_visible}
                onChange={(e) =>
                  setSectionState((prev) =>
                    prev.map((item) =>
                      item.section_key === s.section_key
                        ? { ...item, is_visible: e.target.checked }
                        : item
                    )
                  )
                }
              />
              <span>{s.label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
            FAQs
          </h2>
          <button
            type="button"
            onClick={() =>
              setFaqState((prev) => [
                ...prev,
                { category: "General", question: "", answer: "", is_visible: true },
              ])
            }
            className="inline-flex items-center gap-1.5 border border-[var(--border-strong)] px-3 py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add FAQ</span>
          </button>
        </div>
        {faqState.map((f, idx) => (
          <div
            key={idx}
            className="space-y-2 border border-[var(--border-hairline)] bg-[var(--bg-white-soft)] p-3.5"
          >
            <div className="flex gap-2">
              <input
                type="text"
                value={f.category}
                onChange={(e) =>
                  setFaqState((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, category: e.target.value } : item
                    )
                  )
                }
                placeholder="Category"
                className="w-40 border border-[var(--border-strong)] px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={f.question}
                onChange={(e) =>
                  setFaqState((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, question: e.target.value } : item
                    )
                  )
                }
                placeholder="Question"
                className="flex-1 border border-[var(--border-strong)] px-2.5 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() =>
                  setFaqState((prev) => prev.filter((_, i) => i !== idx))
                }
                className="text-[#9E4A4A] px-2"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <textarea
              rows={2}
              value={f.answer}
              onChange={(e) =>
                setFaqState((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, answer: e.target.value } : item
                  )
                )
              }
              placeholder="Answer"
              className="w-full border border-[var(--border-strong)] px-2.5 py-1.5 text-sm"
            />
          </div>
        ))}
      </section>

      {/* Store Policies */}
      <section className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-5 sm:p-6">
        <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
          Store Policies &amp; Care Guide
        </h2>
        <div className="space-y-4">
          {policyState.map((pol, idx) => (
            <div key={pol.slug}>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em]">
                {pol.title} ({pol.slug})
              </label>
              <textarea
                rows={2}
                value={pol.content_markdown}
                onChange={(e) =>
                  setPolicyState((prev) =>
                    prev.map((item, i) =>
                      i === idx
                        ? { ...item, content_markdown: e.target.value }
                        : item
                    )
                  )
                }
                className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-3 py-2 text-sm"
              />
            </div>
          ))}
        </div>
      </section>
    </form>
  );
}
