# 8. Authentication, Authorization & Security Strategy (Revised)

## 8.1 Authentication Architecture
- **No Mandatory Customer Registration:** Shoppers browse, build bags, save local wishlists, and initiate WhatsApp/Instagram enquiries with zero login friction.
- **Admin Authentication:** Cookie-based SSR sessions via `@supabase/ssr` for `/admin/*`. Admin accounts are provisioned directly in Supabase (`profiles.role = 'admin'`).

## 8.2 Defense in Depth
1. **Middleware (`middleware.ts`):** Refreshes Supabase session cookies and blocks unauthenticated access to `/admin/*`.
2. **Server Guard (`requireAdmin()`):** Re-verifies JWT via `supabase.auth.getUser()` and checks `profiles.role === 'admin'` on every admin page, Server Action, and `/api/admin/*` route.
3. **PostgreSQL Row Level Security (RLS):**
   - **Public Read:** Only `products` where `status = 'published'`, visible `categories`, `product_media`, `product_variants`, `product_customization_options`, `store_settings`, `homepage_sections`, `instagram_reels`, `faqs`, and `policy_pages`.
   - **No Public Enquiry Read:** `enquiries`, `enquiry_items`, `enquiry_status_history`, and `analytics_events` have **zero** public `SELECT` policies.
   - **Admin Full Access:** `is_admin()` helper grants full read/write to authenticated admins.

## 8.3 Enquiry Integrity & Abuse Prevention
- **Server-Side Validation (`POST /api/enquiries`):** Client never supplies authoritative prices. Server fetches current `price_paise` / `original_price_paise`, variant overrides, customization `additional_price_paise`, and availability from PostgreSQL before saving the enquiry snapshot.
- **Duplicate & Rate-Limit Protection:** Rate-limits requests per IP hash and rejects identical `(ip_hash, items_hash)` submissions within a short cooldown window (e.g., 30 seconds).
- **Secret Hygiene:** `SUPABASE_SERVICE_ROLE_KEY` is strictly server-only and never exposed to the browser.
