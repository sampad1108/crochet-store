import { Flower2, HeartHandshake, MessageCircle, Sparkles } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";
import { SectionHeading } from "@/components/ui/SectionHeading";

const STEP_ICONS = [Flower2, Sparkles, MessageCircle, HeartHandshake];

export function HowToOrderSection() {
  return (
    <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-ivory)]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-10">
        <SectionHeading
          eyebrow="Simple & Personal"
          title="How to Order"
          description="No complicated checkout—every order is confirmed personally with our studio via WhatsApp or Instagram."
          align="center"
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STORE_CONFIG.howToOrder.map((item, idx) => {
            const Icon = STEP_ICONS[idx % STEP_ICONS.length];
            return (
              <div
                key={item.step}
                className="flex flex-col border border-[var(--border-hairline)] bg-[var(--bg-white-soft)] p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-editorial text-2xl italic text-[var(--accent-blush-deep)]">
                    {item.step}
                  </span>
                  <span className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-cream)] text-[var(--text-mocha)]">
                    <Icon className="h-4 w-4" strokeWidth={1.6} />
                  </span>
                </div>
                <h3 className="mt-5 font-editorial text-2xl leading-snug text-[var(--text-mocha)]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-cocoa)]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
