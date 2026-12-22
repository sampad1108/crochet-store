export type AvailabilityType = "ready_to_ship" | "made_to_order";

export type OccasionSlug =
  | "birthday"
  | "anniversary"
  | "valentines-day"
  | "graduation"
  | "just-because";

export interface Category {
  id: string;
  name: string;
  slug: string;
  eyebrow: string;
  description: string;
  image: string;
  itemCountLabel: string;
  featuredLayout?: "tall" | "wide" | "standard";
}

export interface ProductVariant {
  id: string;
  name: string;
  pricePaise?: number;
  inStock: boolean;
}

export interface ProductCustomizationHint {
  id?: string;
  label: string;
  options?: string[];
  type: "text" | "select" | "swatch";
  additionalPricePaise?: number;
  isRequired?: boolean;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  careInstructions: string;
  categorySlug: string;
  categoryName: string;
  pricePaise: number;
  compareAtPricePaise?: number;
  availability: AvailabilityType;
  availabilityStatus?: "ready_to_ship" | "made_to_order" | "out_of_stock";
  leadTimeDays: number;
  stockQuantity?: number | null;
  isCustomizable: boolean;
  customizationSummary?: string;
  customizationFields?: ProductCustomizationHint[];
  isFeatured?: boolean;
  isBestSeller?: boolean;
  occasions: OccasionSlug[];
  images: {
    url: string;
    alt: string;
  }[];
  videos?: {
    url: string;
    alt: string;
  }[];
  variants: ProductVariant[];
  tags: string[];
  dimensions?: string;
  materials?: string;
}

export interface ReelItem {
  id: string;
  title: string;
  caption: string;
  durationLabel: string;
  posterImage: string;
  productSlug: string;
  isDemo: true;
}

export interface TestimonialItem {
  id: string;
  author: string;
  occasion: string;
  quote: string;
  productTitle: string;
  isDemo: true;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  slug: string;
  title: string;
  image: string;
  variantId: string;
  variantName: string;
  pricePaise: number;
  quantity: number;
  availability: AvailabilityType;
  leadTimeDays: number;
  customizationNote?: string;
}

export type SortOption = "featured" | "price-asc" | "price-desc" | "newest";
