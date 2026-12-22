import {
  getPublicCategories,
  getPublicProducts,
  getPublicReels,
  getPublicStorefrontConfig,
} from "@/lib/data/storefront";
import { HeroSection } from "@/components/home/HeroSection";
import { TrustStrip } from "@/components/home/TrustStrip";
import { CollectionShowcase } from "@/components/home/CollectionShowcase";
import { BestSellersSection } from "@/components/home/BestSellersSection";
import { BouquetStudioPromo } from "@/components/home/BouquetStudioPromo";
import { HowToOrderSection } from "@/components/home/HowToOrderSection";
import { OccasionStrip } from "@/components/home/OccasionStrip";
import { ArtistStorySection } from "@/components/home/ArtistStorySection";
import { ShopTheReelSection } from "@/components/home/ShopTheReelSection";
import { CustomerLoveSection } from "@/components/home/CustomerLoveSection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [config, categories, products, reels] = await Promise.all([
    getPublicStorefrontConfig(),
    getPublicCategories(),
    getPublicProducts(),
    getPublicReels(),
  ]);

  const bestSellers = products.filter((p) => p.isBestSeller);
  const featuredOrBest =
    bestSellers.length > 0
      ? bestSellers
      : products.filter((p) => p.isFeatured);
  const showcaseProducts =
    featuredOrBest.length > 0 ? featuredOrBest : products;

  return (
    <>
      {config.sections.hero !== false && <HeroSection />}
      {config.sections.trust_strip !== false && <TrustStrip />}
      {config.sections.collections !== false && (
        <CollectionShowcase categories={categories} />
      )}
      {config.sections.best_sellers !== false && (
        <BestSellersSection products={showcaseProducts} />
      )}
      {config.sections.bouquet_promo !== false && <BouquetStudioPromo />}
      {config.sections.how_to_order !== false && <HowToOrderSection />}
      {config.sections.occasions !== false && <OccasionStrip />}
      {config.sections.artist_story !== false && <ArtistStorySection />}
      {config.sections.shop_the_reel !== false && (
        <ShopTheReelSection reels={reels} />
      )}
      {config.sections.customer_love && <CustomerLoveSection />}
    </>
  );
}
