"use client";

import { motion } from "motion/react";
import type { Category } from "@/types/storefront";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CategoryCard } from "@/components/storefront/CategoryCard";
import { cn } from "@/lib/utils";

export function CollectionShowcase({
  categories,
}: {
  categories: Category[];
}) {
  // Automatically hide empty optional homepage section without leaving blank spacing
  if (categories.length === 0) {
    return null;
  }

  const [bouquets, flowers, plushies, keychains, accessories, gifts] =
    categories;

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-10 lg:py-20">
      <SectionHeading
        eyebrow="Curated Editions"
        title="Shop by Collection"
        description="From heirloom floral bouquets to pocket-sized keepsakes, each collection is stitched in small batches."
        actionLabel="View All Collections"
        actionHref="/collections"
      />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mt-9"
      >
        {categories.length === 1 && bouquets && (
          <div className="max-w-3xl">
            <CategoryCard
              category={bouquets}
              aspectClass="aspect-[16/10]"
            />
          </div>
        )}

        {categories.length === 2 && (
          <div className="grid gap-5 md:grid-cols-2">
            {categories.map((cat) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                aspectClass="aspect-[4/3]"
              />
            ))}
          </div>
        )}

        {categories.length === 3 && (
          <div className="grid gap-5 md:grid-cols-12">
            <div className="md:col-span-6">
              <CategoryCard
                category={categories[0]}
                aspectClass="aspect-[4/5] md:h-full md:min-h-[420px]"
                className="h-full"
              />
            </div>
            <div className="grid gap-5 md:col-span-6">
              <CategoryCard
                category={categories[1]}
                aspectClass="aspect-[16/10]"
              />
              <CategoryCard
                category={categories[2]}
                aspectClass="aspect-[16/10]"
              />
            </div>
          </div>
        )}

        {categories.length >= 4 && (
          <div className="grid gap-5 md:grid-cols-12">
            {bouquets && (
              <div className="md:col-span-5">
                <CategoryCard
                  category={bouquets}
                  aspectClass="aspect-[4/5] md:h-full md:min-h-[440px]"
                  className="h-full"
                />
              </div>
            )}

            <div className="grid gap-5 md:col-span-7">
              {flowers && (
                <CategoryCard category={flowers} aspectClass="aspect-[16/10]" />
              )}
              <div
                className={cn(
                  "grid gap-5",
                  plushies && keychains ? "sm:grid-cols-2" : "grid-cols-1"
                )}
              >
                {plushies && (
                  <CategoryCard category={plushies} aspectClass="aspect-[4/4]" />
                )}
                {keychains && (
                  <CategoryCard category={keychains} aspectClass="aspect-[4/4]" />
                )}
              </div>
            </div>

            {accessories && (
              <div className={gifts ? "md:col-span-5" : "md:col-span-12"}>
                <CategoryCard
                  category={accessories}
                  aspectClass="aspect-[4/3] md:aspect-[5/4]"
                />
              </div>
            )}
            {gifts && (
              <div className={accessories ? "md:col-span-7" : "md:col-span-12"}>
                <CategoryCard
                  category={gifts}
                  aspectClass="aspect-[4/3] md:aspect-[7/4]"
                />
              </div>
            )}
          </div>
        )}
      </motion.div>
    </section>
  );
}
