"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  ExternalLink,
  FileText,
  Film,
  Flower2,
  FolderKanban,
  ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Settings,
  Sliders,
  X,
} from "lucide-react";
import { signOutAdmin } from "@/app/admin/actions";
import { STORE_CONFIG } from "@/config/store";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Categories", href: "/admin/categories", icon: FolderKanban },
  { label: "Bouquet Studio", href: "/admin/bouquet-studio", icon: Flower2 },
  { label: "Media Library", href: "/admin/media", icon: ImageIcon },
  { label: "Enquiries", href: "/admin/enquiries", icon: MessageSquare },
  { label: "Customization", href: "/admin/customization", icon: Sliders },
  { label: "Website Content", href: "/admin/content", icon: FileText },
  { label: "Instagram Reels", href: "/admin/reels", icon: Film },
  { label: "Store Settings", href: "/admin/settings", icon: Settings },
];

export function AdminShell({
  adminEmail,
  title,
  breadcrumb,
  children,
}: {
  adminEmail: string;
  title?: string;
  breadcrumb?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isNavActive = (item: (typeof NAV_ITEMS)[number]) => {
    if (item.exact) return pathname === item.href;
    return pathname.startsWith(item.href);
  };

  return (
    <div className="min-h-screen bg-[#F7F3EC] text-[var(--text-mocha)] lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-[var(--border-hairline)] lg:bg-[var(--bg-ivory)] lg:p-5">
        <div>
          <div className="border-b border-[var(--border-hairline)] pb-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
              Owner Studio
            </p>
            <p className="mt-1 font-editorial text-2xl text-[var(--text-mocha)]">
              {STORE_CONFIG.brand.name}
            </p>
          </div>

          <nav aria-label="Dashboard Navigation" className="mt-5 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 text-xs font-medium transition-colors",
                    active
                      ? "bg-[var(--text-mocha)] text-[var(--bg-ivory)]"
                      : "text-[var(--text-mocha)] hover:bg-[var(--bg-cream)]"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-[var(--border-hairline)] pt-4">
          <p className="truncate text-xs text-[var(--text-cocoa)]">
            {adminEmail}
          </p>
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 text-xs font-medium text-[var(--text-mocha)] hover:underline"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>View Storefront</span>
          </Link>
          <form action={signOutAdmin}>
            <button
              type="submit"
              className="flex w-full items-center gap-2 border border-[var(--border-strong)] px-3 py-2 text-xs font-medium text-[var(--text-mocha)] hover:bg-[var(--bg-cream)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-ivory)] px-4 py-3 lg:hidden">
        <div>
          <p className="font-editorial text-xl text-[var(--text-mocha)]">
            {title || STORE_CONFIG.brand.name}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            aria-label="View Storefront"
            className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border-hairline)]"
          >
            <ExternalLink className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle admin menu"
            className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border-hairline)]"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-4 lg:hidden">
          <nav className="grid grid-cols-2 gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2.5 text-xs font-medium",
                    active
                      ? "bg-[var(--text-mocha)] text-[var(--bg-ivory)]"
                      : "border border-[var(--border-hairline)] text-[var(--text-mocha)]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3">
            <span className="truncate text-xs text-[var(--text-cocoa)]">
              {adminEmail}
            </span>
            <form action={signOutAdmin}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 border border-[var(--border-strong)] px-3 py-1.5 text-xs"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-10">
        {(title || breadcrumb) && (
          <div className="mx-auto mb-6 max-w-6xl">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[var(--text-cocoa)]"
            >
              <Link href="/admin" className="hover:text-[var(--text-mocha)]">
                Dashboard
              </Link>
              {breadcrumb && (
                <>
                  <ChevronRight className="h-3 w-3" />
                  <span className="text-[var(--text-mocha)]">{breadcrumb}</span>
                </>
              )}
            </nav>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
