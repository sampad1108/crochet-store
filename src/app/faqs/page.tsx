import type { Metadata } from "next";
import Link from "next/link";
import { getPublicFaqs, getPublicPolicyPages } from "@/lib/data/storefront";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FAQs & Care Guide",
  description:
    "Frequently asked questions about handmade crochet lead times, yarn care, custom orders, and shipping.",
};

export default async function FaqsPage() {
  const [faqs, policies] = await Promise.all([
    getPublicFaqs(),
    getPublicPolicyPages(),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
      <div className="border-b border-[var(--border-hairline)] pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
          Studio Guide
        </p>
        <h1 className="mt-2 font-editorial text-4xl text-[var(--text-mocha)] sm:text-5xl">
          Frequently Asked Questions &amp; Policies
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-cocoa)] sm:text-base">
          Everything you need to know about handmade lead times, cotton yarn
          care, and studio policies.
        </p>
      </div>

      {faqs.length > 0 && (
        <div className="mt-10 divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
          {faqs.map((faq) => (
            <section key={faq.id} className="py-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">
                {faq.category}
              </p>
              <h2 className="mt-2 font-editorial text-2xl text-[var(--text-mocha)]">
                {faq.question}
              </h2>
              <p className="mt-3 text-sm leading-[1.75] text-[var(--text-cocoa)]">
                {faq.answer}
              </p>
            </section>
          ))}
        </div>
      )}

      {policies.length > 0 && (
        <div className="mt-12 space-y-6">
          <h2 className="font-editorial text-3xl text-[var(--text-mocha)]">
            Store Policies
          </h2>
          <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {policies.map((pol) => (
              <section key={pol.slug} id={pol.slug} className="py-6">
                <h3 className="font-editorial text-2xl text-[var(--text-mocha)]">
                  {pol.title}
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-[1.75] text-[var(--text-cocoa)]">
                  {pol.content_markdown}
                </p>
              </section>
            ))}
          </div>
        </div>
      )}

      <div className="mt-12 border border-[var(--border-hairline)] bg-[var(--bg-cream)]/60 p-6 sm:flex sm:items-center sm:justify-between">
        <div>
          <h3 className="font-editorial text-2xl text-[var(--text-mocha)]">
            Still have a question?
          </h3>
          <p className="mt-1 text-sm text-[var(--text-cocoa)]">
            Reach out to our studio team anytime.
          </p>
        </div>
        <Link
          href="/contact"
          className="mt-4 inline-flex bg-[var(--text-mocha)] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)] sm:mt-0"
        >
          Contact Studio
        </Link>
      </div>
    </div>
  );
}
