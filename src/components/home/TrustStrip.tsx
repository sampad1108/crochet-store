import { Heart, Package, Sparkles, Scissors } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";

const ICONS = [Scissors, Heart, Sparkles, Package];

export function TrustStrip() {
  return (
    <section
      aria-label="Craftsmanship Commitments"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-cream)]/65"
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {STORE_CONFIG.trustStrip.map((item, idx) => {
            const Icon = ICONS[idx % ICONS.length];
            return (
              <div
                key={item.title}
                className="flex items-start gap-3.5 border-l border-[var(--border-hairline)] pl-4 first:border-l-0 first:pl-0 sm:first:border-l sm:first:pl-4 lg:first:border-l-0 lg:first:pl-0"
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-mocha)]">
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                </span>
                <div>
                  <h2 className="font-editorial text-lg font-medium text-[var(--text-mocha)]">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-cocoa)]">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
