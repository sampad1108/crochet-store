import { Quote } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";
import { getTestimonials } from "@/data/demo-catalog";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function CustomerLoveSection() {
  // Hidden on production storefront until genuine customer reviews are supplied
  if (!STORE_CONFIG.features.showTestimonials) {
    return null;
  }

  const testimonials = getTestimonials();

  return (
    <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-cream)]/60">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24">
        <SectionHeading
          eyebrow="Kind Words"
          title="Customer Love"
          description="Notes from customers who gifted handmade blooms and keepsakes."
          align="center"
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((item) => (
            <figure
              key={item.id}
              className="flex flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-6 sm:p-7"
            >
              <div>
                <Quote
                  className="h-5 w-5 text-[var(--accent-blush-deep)]"
                  strokeWidth={1.4}
                />
                <blockquote className="mt-4 font-editorial text-xl leading-relaxed text-[var(--text-mocha)]">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>
              <figcaption className="mt-6 border-t border-[var(--border-hairline)] pt-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-mocha)]">
                  {item.author}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--text-cocoa)]">
                  {item.productTitle} · {item.occasion}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
