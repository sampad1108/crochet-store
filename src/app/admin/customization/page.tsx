import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { Flower2, Pencil } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminCustomizationPage() {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const { data: products } = await supabase
    .from("products")
    .select(
      `
      id,
      title,
      status,
      is_customizable,
      product_customization_options ( id, label, field_type, additional_price_paise )
    `
    )
    .neq("status", "archived")
    .order("title");

  return (
    <AdminShell
      adminEmail={admin.email}
      title="Customization"
      breadcrumb="Customization"
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-editorial text-3xl text-[var(--text-mocha)] sm:text-4xl">
              Product Customization &amp; Bouquet Studio
            </h1>
            <p className="mt-1 text-sm text-[var(--text-cocoa)]">
              Manage per-product customization choices or configure flowers,
              wrappers, and ribbons in the Bouquet Studio.
            </p>
          </div>
          <Link
            href="/admin/bouquet-studio"
            className="inline-flex items-center gap-2 self-start bg-[var(--text-mocha)] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--bg-ivory)] sm:self-auto"
          >
            <Flower2 className="h-4 w-4" />
            <span>Open Bouquet Studio Manager</span>
          </Link>
        </div>

        {(products ?? []).length === 0 ? (
          <div className="border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-10 text-center text-sm text-[var(--text-cocoa)]">
            No products created yet. Add a product first to configure
            customization choices.
          </div>
        ) : (
          <div className="space-y-3">
            {(products ?? []).map((p) => {
              const opts =
                (p.product_customization_options as {
                  id: string;
                  label: string;
                  field_type: string;
                  additional_price_paise: number;
                }[]) ?? [];

              return (
                <div
                  key={p.id}
                  className="flex flex-col justify-between gap-3 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-editorial text-xl text-[var(--text-mocha)]">
                      {p.title}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-cocoa)]">
                      {opts.length === 0
                        ? "No customization options configured"
                        : opts.map((o) => o.label).join(" · ")}
                    </p>
                  </div>
                  <Link
                    href={`/admin/products/${p.id}`}
                    className="inline-flex items-center gap-1.5 self-start border border-[var(--border-strong)] px-3.5 py-2 text-xs font-medium hover:bg-[var(--bg-cream)] sm:self-center"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Configure Options</span>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
