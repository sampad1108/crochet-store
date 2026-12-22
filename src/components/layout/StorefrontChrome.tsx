"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { SearchDrawer } from "@/components/storefront/SearchDrawer";
import { ProductQuickView } from "@/components/storefront/ProductQuickView";
import { FloatingWhatsAppButton } from "@/components/storefront/FloatingWhatsAppButton";

export function StorefrontChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <SearchDrawer />
      <ProductQuickView />
      <FloatingWhatsAppButton />
    </>
  );
}
