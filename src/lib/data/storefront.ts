import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabasePublicEnv } from "@/lib/supabase/env";
import { STORE_CONFIG } from "@/config/store";
import type {
  Category,
  OccasionSlug,
  Product,
} from "@/types/storefront";
import type {
  DbBouquetComponent,
  DbCategory,
  DbFaq,
  DbHomepageSection,
  DbInstagramReel,
  DbPolicyPage,
  DbProduct,
  DbStoreSettings,
} from "@/types/database";

export interface PublicStorefrontConfig {
  brandName: string;
  tagline: string;
  wordmarkSubtitle: string;
  logoUrl: string | null;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  heroFeaturedProduct: { slug: string; title: string } | null;
  announcementEnabled: boolean;
  announcements: string[];
  whatsappNumber: string;
  instagramUsername: string;
  instagramHandle: string;
  instagramUrl: string;
  contactEmail: string;
  studioLocation: string;
  defaultEnquiryGreeting: string;
  contactSectionText: string;
  artistStoryEyebrow: string;
  artistStoryTitle: string;
  artistStoryBody: string;
  artistStoryImageUrl: string;
  currencySymbol: string;
  showTestimonials: boolean;
  bouquetStudioEnabled: boolean;
  bouquetMinStems: number;
  bouquetMaxStems: number;
  bouquetSizes: { label: string; min: number; max: number }[];
  sections: Record<string, boolean>;
}

function mapDbProductToStorefront(p: DbProduct): Product {
  const sortedMedia = [...(p.product_media ?? [])].sort((a, b) => {
    if (a.is_primary && !b.is_primary) return -1;
    if (!a.is_primary && b.is_primary) return 1;
    return a.sort_order - b.sort_order;
  });

  const images = sortedMedia
    .filter((m) => m.media_type === "image")
    .map((m) => ({
      url: m.public_url,
      alt: m.alt_text || p.title,
    }));

  const videos = sortedMedia
    .filter((m) => m.media_type === "video")
    .map((m) => ({
      url: m.public_url,
      alt: m.alt_text || p.title,
    }));

  const sortedVariants = [...(p.product_variants ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order
  );

  const sortedCustomizations = [...(p.product_customization_options ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order
  );

  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    subtitle: p.subtitle ?? "",
    description: p.description ?? "",
    careInstructions: p.care_instructions ?? "Dust gently with a soft dry brush.",
    categorySlug: p.categories?.slug ?? "uncategorized",
    categoryName: p.categories?.name ?? "Studio Piece",
    pricePaise: p.price_paise,
    compareAtPricePaise: p.original_price_paise ?? undefined,
    availability:
      p.availability_type === "ready_to_ship" ? "ready_to_ship" : "made_to_order",
    availabilityStatus: p.availability_type,
    leadTimeDays: p.lead_time_days,
    stockQuantity: p.stock_quantity ?? null,
    isCustomizable: p.is_customizable,
    isFeatured: p.is_featured,
    isBestSeller: p.is_best_seller,
    occasions: (p.occasions ?? []) as OccasionSlug[],
    images,
    videos,
    variants: sortedVariants.map((v) => ({
      id: v.id,
      name: v.name,
      pricePaise: v.price_override_paise ?? p.price_paise,
      inStock: v.in_stock,
    })),
    customizationFields: sortedCustomizations.map((c) => ({
      id: c.id,
      label: c.label,
      type: c.field_type,
      options: Array.isArray(c.options_json) ? c.options_json : undefined,
      additionalPricePaise: c.additional_price_paise,
      isRequired: c.is_required,
    })),
    tags: p.tags ?? [],
  };
}

function mapDbCategoryToStorefront(c: DbCategory): Category {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    eyebrow: c.eyebrow ?? "Collection",
    description: c.description ?? "",
    image: c.image_url || "/images/collection-bouquets.jpg",
    itemCountLabel: "",
  };
}

export async function getPublicStorefrontConfig(): Promise<PublicStorefrontConfig> {
  const fallback: PublicStorefrontConfig = {
    brandName: STORE_CONFIG.brand.name,
    tagline: STORE_CONFIG.brand.tagline,
    wordmarkSubtitle: STORE_CONFIG.brand.wordmarkSubtitle,
    logoUrl: null,
    heroTitle: "Flowers that never fade.",
    heroSubtitle: "Handcrafted with love, made to hold your memories forever.",
    heroImageUrl: "/images/hero-bouquet.jpg",
    heroFeaturedProduct: null,
    announcementEnabled: true,
    announcements: [...STORE_CONFIG.announcements],
    whatsappNumber: STORE_CONFIG.contact.whatsappNumberDigits,
    instagramUsername: STORE_CONFIG.contact.instagramUsername,
    instagramHandle: STORE_CONFIG.contact.instagramHandle,
    instagramUrl: STORE_CONFIG.contact.instagramUrl,
    contactEmail: STORE_CONFIG.contact.email,
    studioLocation: STORE_CONFIG.contact.studioCity,
    defaultEnquiryGreeting: "Hello! I would like to place an order enquiry.",
    contactSectionText:
      "Personal guidance on colors, gifting & custom bouquets.",
    artistStoryEyebrow: STORE_CONFIG.artistStory.eyebrow,
    artistStoryTitle: STORE_CONFIG.artistStory.heading,
    artistStoryBody: STORE_CONFIG.artistStory.paragraphs.join("\n\n"),
    artistStoryImageUrl: STORE_CONFIG.artistStory.image,
    currencySymbol: STORE_CONFIG.currency.symbol,
    showTestimonials: false,
    bouquetStudioEnabled: true,
    bouquetMinStems: 1,
    bouquetMaxStems: 24,
    bouquetSizes: [
      { label: "Petite (3–5 stems)", min: 3, max: 5 },
      { label: "Classic (6–9 stems)", min: 6, max: 9 },
      { label: "Grand (10–15 stems)", min: 10, max: 15 },
    ],
    sections: {
      hero: true,
      trust_strip: true,
      collections: true,
      best_sellers: true,
      bouquet_promo: true,
      how_to_order: true,
      occasions: true,
      artist_story: true,
      shop_the_reel: true,
      customer_love: false,
    },
  };

  if (!getSupabasePublicEnv()) return fallback;

  try {
    const supabase = await createSupabaseServerClient();
    const [settingsRes, sectionsRes] = await Promise.all([
      supabase.from("store_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.from("homepage_sections").select("*").order("sort_order"),
    ]);

    const s = settingsRes.data as DbStoreSettings | null;
    const sectionRows = (sectionsRes.data ?? []) as DbHomepageSection[];
    const sections = { ...fallback.sections };
    for (const row of sectionRows) {
      sections[row.section_key] = row.is_visible;
    }

    let heroFeaturedProduct: { slug: string; title: string } | null = null;
    if (s?.hero_featured_product_id) {
      const { data: fp } = await supabase
        .from("products")
        .select("slug, title, status")
        .eq("id", s.hero_featured_product_id)
        .eq("status", "published")
        .maybeSingle();
      if (fp) {
        heroFeaturedProduct = { slug: fp.slug, title: fp.title };
      }
    }

    if (!s) {
      return { ...fallback, sections };
    }

    const cleanIg = (s.instagram_username || "").replace(/^@/, "").trim();

    return {
      brandName: s.brand_name || fallback.brandName,
      tagline: s.tagline || fallback.tagline,
      wordmarkSubtitle: s.wordmark_subtitle || fallback.wordmarkSubtitle,
      logoUrl: s.logo_url || null,
      heroTitle: s.hero_title || fallback.heroTitle,
      heroSubtitle: s.hero_subtitle || fallback.heroSubtitle,
      heroImageUrl: s.hero_image_url || fallback.heroImageUrl,
      heroFeaturedProduct,
      announcementEnabled: s.announcement_enabled,
      announcements:
        Array.isArray(s.announcement_texts) && s.announcement_texts.length > 0
          ? s.announcement_texts
          : fallback.announcements,
      whatsappNumber: s.whatsapp_number || "",
      instagramUsername: cleanIg,
      instagramHandle: cleanIg ? `@${cleanIg}` : "",
      instagramUrl: cleanIg ? `https://instagram.com/${cleanIg}` : "",
      contactEmail: s.contact_email || "",
      studioLocation: s.studio_location || fallback.studioLocation,
      defaultEnquiryGreeting:
        s.default_enquiry_greeting || fallback.defaultEnquiryGreeting,
      contactSectionText:
        s.contact_section_text || fallback.contactSectionText,
      artistStoryEyebrow: s.artist_story_eyebrow || fallback.artistStoryEyebrow,
      artistStoryTitle: s.artist_story_title || fallback.artistStoryTitle,
      artistStoryBody: s.artist_story_body || fallback.artistStoryBody,
      artistStoryImageUrl:
        s.artist_story_image_url || fallback.artistStoryImageUrl,
      currencySymbol: s.currency_symbol || "₹",
      showTestimonials: Boolean(s.show_testimonials),
      bouquetStudioEnabled: s.bouquet_studio_enabled ?? true,
      bouquetMinStems: s.bouquet_min_stems ?? 1,
      bouquetMaxStems: s.bouquet_max_stems ?? 24,
      bouquetSizes:
        Array.isArray(s.bouquet_sizes) && s.bouquet_sizes.length > 0
          ? s.bouquet_sizes
          : fallback.bouquetSizes,
      sections,
    };
  } catch {
    return fallback;
  }
}

export async function getPublicCategories(): Promise<Category[]> {
  if (!getSupabasePublicEnv()) return [];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("is_visible", true)
    .eq("is_archived", false)
    .order("sort_order", { ascending: true });

  if (error || !data) return [];
  return (data as DbCategory[]).map(mapDbCategoryToStorefront);
}

export async function getPublicCategoryBySlug(
  slug: string
): Promise<Category | null> {
  if (!getSupabasePublicEnv()) return null;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("slug", slug)
    .eq("is_visible", true)
    .eq("is_archived", false)
    .maybeSingle();

  if (error || !data) return null;
  return mapDbCategoryToStorefront(data as DbCategory);
}

export async function getPublicProducts(): Promise<Product[]> {
  if (!getSupabasePublicEnv()) return [];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      categories ( id, name, slug ),
      product_media ( * ),
      product_variants ( * ),
      product_customization_options ( * )
    `
    )
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return (data as DbProduct[]).map(mapDbProductToStorefront);
}

export async function getPublicProductBySlug(
  slug: string,
  options?: { allowPreview?: boolean }
): Promise<{ product: Product; isPreview: boolean } | null> {
  if (!getSupabasePublicEnv()) return null;
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("products")
    .select(
      `
      *,
      categories ( id, name, slug ),
      product_media ( * ),
      product_variants ( * ),
      product_customization_options ( * )
    `
    )
    .eq("slug", slug);

  if (!options?.allowPreview) {
    query = query.eq("status", "published");
  }

  const { data, error } = await query.maybeSingle();
  if (error || !data) return null;

  const dbProduct = data as DbProduct;
  return {
    product: mapDbProductToStorefront(dbProduct),
    isPreview: dbProduct.status !== "published",
  };
}

export async function getPublicReels(): Promise<
  {
    id: string;
    title: string;
    caption: string;
    instagramUrl: string | null;
    posterImage: string;
    linkedProduct: {
      id: string;
      slug: string;
      title: string;
      pricePaise: number;
    } | null;
  }[]
> {
  if (!getSupabasePublicEnv()) return [];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("instagram_reels")
    .select(
      `
      *,
      reel_product_links (
        product_id,
        products ( id, slug, title, price_paise, status )
      )
    `
    )
    .eq("is_visible", true)
    .order("sort_order", { ascending: true });

  if (error || !data) return [];

  return (data as DbInstagramReel[]).map((r) => {
    const firstValid = r.reel_product_links?.find(
      (l) => l.products && l.products.status === "published"
    )?.products;
    return {
      id: r.id,
      title: r.title,
      caption: r.caption ?? "",
      instagramUrl: r.instagram_url,
      posterImage: r.poster_url,
      linkedProduct: firstValid
        ? {
            id: firstValid.id,
            slug: firstValid.slug,
            title: firstValid.title,
            pricePaise: firstValid.price_paise,
          }
        : null,
    };
  });
}

export async function getPublicFaqs(): Promise<DbFaq[]> {
  if (!getSupabasePublicEnv()) return [];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("faqs")
    .select("*")
    .eq("is_visible", true)
    .order("sort_order", { ascending: true });
  if (error || !data) return [];
  return data as DbFaq[];
}

export async function getPublicPolicyPages(): Promise<DbPolicyPage[]> {
  if (!getSupabasePublicEnv()) return [];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("policy_pages").select("*");
  if (error || !data) return [];
  return data as DbPolicyPage[];
}

export async function getPublicBouquetComponents(): Promise<
  DbBouquetComponent[]
> {
  if (!getSupabasePublicEnv()) return [];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("bouquet_components")
    .select("*")
    .eq("is_visible", true)
    .eq("is_archived", false)
    .order("sort_order", { ascending: true });

  if (error || !data) return [];
  return data as DbBouquetComponent[];
}
