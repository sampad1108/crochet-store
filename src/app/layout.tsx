import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { MotionConfig } from "motion/react";
import {
  getPublicCategories,
  getPublicProducts,
  getPublicStorefrontConfig,
} from "@/lib/data/storefront";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { StoreConfigProvider } from "@/components/providers/StoreConfigProvider";
import { StorefrontChrome } from "@/components/layout/StorefrontChrome";
import { ToastViewport } from "@/components/ui/ToastViewport";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jakarta",
  display: "swap",
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getPublicStorefrontConfig();
  return {
    title: {
      default: `${config.brandName} — Handmade Crochet Florals & Keepsake Gifts`,
      template: `%s | ${config.brandName}`,
    },
    description: config.tagline,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [config, liveProducts, liveCategories] = await Promise.all([
    getPublicStorefrontConfig(),
    getPublicProducts(),
    getPublicCategories(),
  ]);

  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen flex flex-col bg-[var(--bg-ivory)] text-[var(--text-mocha)] antialiased">
        <MotionConfig reducedMotion="user">
          <StoreConfigProvider
            config={config}
            liveProducts={liveProducts}
            liveCategories={liveCategories}
          >
            <StoreProvider>
              <StorefrontChrome>{children}</StorefrontChrome>
              <ToastViewport />
            </StoreProvider>
          </StoreConfigProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
