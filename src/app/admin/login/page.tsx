"use client";

import { Suspense, useActionState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { signInAdmin, type AuthActionState } from "@/app/admin/actions";
import { STORE_CONFIG } from "@/config/store";

const initialState: AuthActionState = {};

function AdminLoginForm() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/admin";
  const urlError = searchParams.get("error");
  const [state, formAction, isPending] = useActionState(
    signInAdmin,
    initialState
  );

  return (
    <div className="min-h-screen bg-atelier-grain flex flex-col justify-center px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-cocoa)] hover:text-[var(--text-mocha)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Storefront</span>
        </Link>

        <div className="mt-6 border border-[var(--border-hairline)] bg-[var(--bg-ivory)] p-7 shadow-[var(--shadow-editorial)] sm:p-9">
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-cocoa)]">
            <Lock className="h-3.5 w-3.5 text-[var(--accent-blush-deep)]" />
            <span>Owner Studio Portal</span>
          </div>

          <h1 className="mt-2 font-editorial text-3xl text-[var(--text-mocha)] sm:text-4xl">
            {STORE_CONFIG.brand.name}
          </h1>
          <p className="mt-2 text-sm text-[var(--text-cocoa)]">
            Sign in with your authorized owner email and password to manage
            products, enquiries, and store content.
          </p>

          {(state.error || urlError === "unauthorized") && (
            <div
              role="alert"
              className="mt-5 border border-[var(--accent-blush-deep)] bg-[var(--accent-blush)]/25 p-3.5 text-xs leading-relaxed text-[var(--text-mocha)]"
            >
              {state.error ??
                "You do not have owner permissions to access the dashboard."}
            </div>
          )}

          <form action={formAction} className="mt-6 space-y-5">
            <input type="hidden" name="next" value={next} />

            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-mocha)]"
              >
                Owner Email
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="owner@petalandthread.studio"
                className="mt-2 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-4 py-3 text-sm text-[var(--text-mocha)] focus:border-[var(--text-mocha)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-mocha)]"
              >
                Password
              </label>
              <input
                id="admin-password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="mt-2 w-full border border-[var(--border-strong)] bg-[var(--bg-white-soft)] px-4 py-3 text-sm text-[var(--text-mocha)] focus:border-[var(--text-mocha)] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full bg-[var(--text-mocha)] px-6 py-4 text-xs font-medium uppercase tracking-[0.16em] text-[var(--bg-ivory)] transition-colors hover:bg-[#3A2B26] disabled:opacity-60"
            >
              {isPending ? "Signing In..." : "Sign In to Dashboard"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg-ivory)]" />}>
      <AdminLoginForm />
    </Suspense>
  );
}
