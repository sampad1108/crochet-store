import type { Metadata } from "next";
import { getPublicBouquetComponents } from "@/lib/data/storefront";
import { BouquetStudioClient } from "@/components/bouquet-studio/BouquetStudioClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Build Your Own Bouquet",
  description:
    "Compose a custom handmade crochet flower bouquet stem by stem with your favorite blooms, colors, wrapping, and ribbon.",
};

export default async function BouquetStudioPage() {
  const components = await getPublicBouquetComponents();

  return <BouquetStudioClient components={components} />;
}
