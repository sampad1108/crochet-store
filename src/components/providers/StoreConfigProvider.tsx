"use client";

import React, { createContext, useContext } from "react";
import type { PublicStorefrontConfig } from "@/lib/data/storefront";
import type { Category, Product } from "@/types/storefront";

interface StoreConfigContextValue {
  config: PublicStorefrontConfig;
  liveProducts: Product[];
  liveCategories: Category[];
}

const StoreConfigContext = createContext<StoreConfigContextValue | null>(null);

export function StoreConfigProvider({
  config,
  liveProducts,
  liveCategories,
  children,
}: {
  config: PublicStorefrontConfig;
  liveProducts: Product[];
  liveCategories: Category[];
  children: React.ReactNode;
}) {
  return (
    <StoreConfigContext.Provider
      value={{ config, liveProducts, liveCategories }}
    >
      {children}
    </StoreConfigContext.Provider>
  );
}

export function useStoreConfig() {
  const ctx = useContext(StoreConfigContext);
  if (!ctx) {
    throw new Error("useStoreConfig must be used within StoreConfigProvider");
  }
  return ctx;
}
