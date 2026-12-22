# 11. Required Environment Variables & External Account Setup (Revised)

## 11.1 Environment Variables

Only **Supabase** (and optional site URL) credentials are required—no Razorpay or Resend keys are needed.

### Public (Safe for Browser)
```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<supabase-anon-key>
```

### Server-Only Secrets (NEVER prefix with `NEXT_PUBLIC_`)
```env
SUPABASE_SERVICE_ROLE_KEY=<supabase-service-role-key>
```

---

## 11.2 External Account Setup

1. **Supabase:**
   - Create Staging and Production projects.
   - Configure Auth Redirect URLs (`/auth/callback`).
   - Apply SQL migrations (`0001_initial_schema.sql`, `0002_rls_policies.sql`, `0003_storage_buckets.sql`).
   - Create the owner's user account in Supabase Auth and set `profiles.role = 'admin'`.
2. **Vercel:**
   - Connect repository and set the 4 environment variables above.
3. **Owner Store Configuration (via `/admin/content`):**
   - Set business WhatsApp number (with country code, no `+` or spaces, e.g. `9198XXXXXXXX`) and Instagram username.
