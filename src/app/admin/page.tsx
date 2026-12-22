import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  BarChart3,
  ExternalLink,
  FileText,
  FolderPlus,
  MessageSquare,
  PackagePlus,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const [
    totalProductsRes,
    publishedProductsRes,
    draftProductsRes,
    outOfStockRes,
    categoriesRes,
    enquiriesRes,
    recentProductsRes,
    recentEnquiriesRes,
    analyticsCountRes,
  ] = await Promise.all([
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .neq("status", "archived"),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("status", "draft"),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("availability_type", "out_of_stock")
      .neq("status", "archived"),
    supabase
      .from("categories")
      .select("id", { count: "exact", head: true })
      .eq("is_archived", false),
    supabase.from("enquiries").select("id", { count: "exact", head: true }),
    supabase
      .from("products")
      .select("id, title, status, price_paise, created_at")
      .neq("status", "archived")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("enquiries")
      .select("id, enquiry_ref, channel, status, estimated_total_paise, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase.from("analytics_events").select("id", { count: "exact", head: true }),
  ]);

  const metrics = [
    { label: "Total Products", value: totalProductsRes.count ?? 0 },
    { label: "Published Products", value: publishedProductsRes.count ?? 0 },
    { label: "Draft Products", value: draftProductsRes.count ?? 0 },
    { label: "Active Categories", value: categoriesRes.count ?? 0 },
    { label: "Out-of-Stock", value: outOfStockRes.count ?? 0 },
    { label: "Total Enquiries", value: enquiriesRes.count ?? 0 },
  ];

  return (
    <AdminShell adminEmail={admin.email} title="Overview" breadcrumb="Overview">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="border-b border-[var(--border-hairline)] pb-6">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
            Studio Overview
          </p>
          <h1 className="mt-2 font-editorial text-3xl text-[var(--text-mocha)] sm:text-4xl">
            Welcome back, {admin.full_name || admin.email}
          </h1>
        </div>

        {/* Genuine Metrics */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {metrics.map((m) => (
            <div
              key={m.label}
              className="border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-4"
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-cocoa)]">
                {m.label}
              </p>
              <p className="mt-2 font-editorial text-3xl tabular-nums text-[var(--text-mocha)]">
                {m.value}
              </p>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Link
            href="/admin/products/new"
            className="flex items-center gap-2.5 bg-[var(--text-mocha)] px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] text-[var(--bg-ivory)]"
          >
            <PackagePlus className="h-4 w-4" />
            <span>Add Product</span>
          </Link>
          <Link
            href="/admin/categories"
            className="flex items-center gap-2.5 border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] hover:bg-[var(--bg-cream)]"
          >
            <FolderPlus className="h-4 w-4" />
            <span>Add Category</span>
          </Link>
          <Link
            href="/admin/enquiries"
            className="flex items-center gap-2.5 border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] hover:bg-[var(--bg-cream)]"
          >
            <MessageSquare className="h-4 w-4" />
            <span>Manage Enquiries</span>
          </Link>
          <Link
            href="/admin/content"
            className="flex items-center gap-2.5 border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] hover:bg-[var(--bg-cream)]"
          >
            <FileText className="h-4 w-4" />
            <span>Edit Content</span>
          </Link>
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2.5 border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] hover:bg-[var(--bg-cream)]"
          >
            <ExternalLink className="h-4 w-4" />
            <span>View Storefront</span>
          </Link>
        </div>

        {/* Recent Products & Recent Enquiries */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-5">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
                Recently Added Products
              </h2>
              <Link href="/admin/products" className="text-xs underline">
                View All
              </Link>
            </div>
            {(recentProductsRes.data ?? []).length === 0 ? (
              <p className="py-6 text-xs text-[var(--text-cocoa)]">
                No products added yet.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--border-hairline)]">
                {(recentProductsRes.data ?? []).map((p) => (
                  <li key={p.id} className="flex items-center justify-between py-3 text-xs">
                    <div>
                      <Link
                        href={`/admin/products/${p.id}`}
                        className="font-medium text-[var(--text-mocha)] hover:underline"
                      >
                        {p.title}
                      </Link>
                      <p className="text-[11px] uppercase text-[var(--text-muted)]">
                        {p.status}
                      </p>
                    </div>
                    <span className="font-medium tabular-nums">
                      {formatPrice(p.price_paise)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-5">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <h2 className="font-editorial text-2xl text-[var(--text-mocha)]">
                Recent Enquiries
              </h2>
              <Link href="/admin/enquiries" className="text-xs underline">
                View All
              </Link>
            </div>
            {(recentEnquiriesRes.data ?? []).length === 0 ? (
              <p className="py-6 text-xs text-[var(--text-cocoa)]">
                No enquiries recorded yet.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--border-hairline)]">
                {(recentEnquiriesRes.data ?? []).map((e) => (
                  <li key={e.id} className="flex items-center justify-between py-3 text-xs">
                    <div>
                      <span className="font-mono font-medium text-[var(--text-mocha)]">
                        {e.enquiry_ref}
                      </span>
                      <p className="text-[11px] uppercase text-[var(--text-muted)]">
                        {e.channel} · {e.status.replaceAll("_", " ")}
                      </p>
                    </div>
                    <span className="font-medium tabular-nums">
                      {formatPrice(e.estimated_total_paise)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Analytics Status */}
        <section className="border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-mocha)]">
            <BarChart3 className="h-4 w-4 text-[var(--accent-sage-deep)]" />
            <span>Tracked Events</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[var(--text-cocoa)]">
            {(analyticsCountRes.count ?? 0) === 0
              ? "Click & view analytics tracking is currently unavailable or has zero recorded events. Genuine counts will appear automatically as enquiries are persisted."
              : `${analyticsCountRes.count} genuine storefront click/view events recorded.`}
          </p>
        </section>
      </div>
    </AdminShell>
  );
}
