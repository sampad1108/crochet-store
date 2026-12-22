export interface DbStoreSettings {
  id: number;
  brand_name: string;
  tagline: string;
  wordmark_subtitle: string;
  logo_url: string | null;
  hero_title: string;
  hero_subtitle: string;
  hero_image_url: string | null;
  hero_featured_product_id?: string | null;
  announcement_enabled: boolean;
  announcement_texts: string[];
  whatsapp_number: string;
  instagram_username: string;
  contact_email: string;
  studio_location: string;
  default_enquiry_greeting?: string;
  contact_section_text?: string;
  artist_story_eyebrow: string;
  artist_story_title: string;
  artist_story_body: string;
  artist_story_image_url: string | null;
  currency_symbol: string;
  show_testimonials: boolean;
  bouquet_studio_enabled?: boolean;
  bouquet_min_stems?: number;
  bouquet_max_stems?: number;
  bouquet_sizes?: { label: string; min: number; max: number }[];
}

export interface DbHomepageSection {
  section_key: string;
  label: string;
  is_visible: boolean;
  sort_order: number;
}

export interface DbFaq {
  id: string;
  category: string;
  question: string;
  answer: string;
  sort_order: number;
  is_visible: boolean;
}

export interface DbPolicyPage {
  slug: string;
  title: string;
  content_markdown: string;
}

export interface DbCategory {
  id: string;
  name: string;
  slug: string;
  eyebrow: string | null;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_visible: boolean;
  is_archived: boolean;
}

export interface DbProductMedia {
  id: string;
  product_id: string;
  media_type: "image" | "video";
  storage_path: string;
  public_url: string;
  alt_text: string | null;
  sort_order: number;
  is_primary?: boolean;
}

export interface DbProductVariant {
  id: string;
  product_id: string;
  name: string;
  price_override_paise: number | null;
  in_stock: boolean;
  sort_order: number;
}

export interface DbCustomizationOption {
  id: string;
  product_id: string;
  label: string;
  field_type: "text" | "select" | "swatch";
  options_json: string[] | null;
  additional_price_paise: number;
  is_required: boolean;
  sort_order: number;
}

export interface DbProduct {
  id: string;
  category_id: string | null;
  title: string;
  slug: string;
  subtitle: string | null;
  description: string | null;
  care_instructions: string | null;
  price_paise: number;
  original_price_paise: number | null;
  status: "draft" | "published" | "archived";
  availability_type: "ready_to_ship" | "made_to_order" | "out_of_stock";
  lead_time_days: number;
  stock_quantity?: number | null;
  occasions?: string[];
  is_featured: boolean;
  is_best_seller: boolean;
  is_customizable: boolean;
  tags: string[];
  created_at: string;
  updated_at: string;
  categories?: { id: string; name: string; slug: string } | null;
  product_media?: DbProductMedia[];
  product_variants?: DbProductVariant[];
  product_customization_options?: DbCustomizationOption[];
}

export interface DbInstagramReel {
  id: string;
  title: string;
  caption: string | null;
  instagram_url: string | null;
  video_url: string | null;
  poster_url: string;
  sort_order: number;
  is_visible: boolean;
  reel_product_links?: {
    product_id: string;
    products?: {
      id: string;
      slug: string;
      title: string;
      price_paise: number;
      status: string;
    } | null;
  }[];
}

export type BouquetComponentType =
  | "flower"
  | "foliage"
  | "wrapper"
  | "ribbon"
  | "addon";

export interface BouquetColorOption {
  name: string;
  hex: string;
  image_url?: string;
}

export interface DbBouquetComponent {
  id: string;
  component_type: BouquetComponentType;
  name: string;
  description: string | null;
  image_url: string | null;
  storage_path: string | null;
  transparent_image_url?: string | null;
  transparent_storage_path?: string | null;
  available_colors: BouquetColorOption[];
  price_paise: number;
  is_available: boolean;
  is_visible: boolean;
  is_archived?: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type EnquiryStatus =
  | "enquiry_initiated"
  | "contact_received"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface DbEnquiry {
  id: string;
  enquiry_ref: string;
  channel: "whatsapp" | "instagram" | "custom_form";
  status: EnquiryStatus;
  estimated_total_paise: number;
  gift_message: string | null;
  customer_notes: string | null;
  custom_reference_images: string[];
  owner_notes: string | null;
  created_at: string;
  updated_at: string;
  enquiry_items?: {
    id: string;
    product_id: string | null;
    product_slug_snapshot: string;
    product_title_snapshot: string;
    variant_snapshot: string | null;
    customization_snapshot_json: Record<string, unknown> | null;
    quantity: number;
    unit_price_paise: number;
    line_total_paise: number;
  }[];
}
