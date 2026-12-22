"use client";

import { motion } from "motion/react";
import type { Product } from "@/types/storefront";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductCard } from "@/components/storefront/ProductCard";
import { cn } from "@/lib/utils";

export function BestSellersSection({ products }: { products: Product[] }) {
  // Automatically hide empty optional section on homepage without blank spacing
  if (products.length === 0) {
    return null;
  }

  const visible = products.slice(0, 4);
  const gridColsClass =
    visible.length === 1
      ? "grid-cols-1 max-w-sm"
      : visible.length === 2
      ? "grid-cols-2 max-w-3xl"
      : visible.length === 3
      ? "grid-cols-2 lg:grid-cols-3"
      : "grid-cols-2 lg:grid-cols-4";

  return (
    <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-white-soft)]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-10 lg:py-20">
        <SectionHeading
          eyebrow="Most Cherished"
          title="Best Sellers"
          description="Timeless favorites requested for anniversaries, quiet mornings, and milestone gifts."
          actionLabel="Shop All Pieces"
          actionHref="/shop"
        />

        <div className={cn("mt-9 grid gap-x-4 gap-y-10 sm:gap-x-6", gridColsClass)}>
          {visible.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.45,
                delay: index * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
