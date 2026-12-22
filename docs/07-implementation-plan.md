# 7. Phased Implementation Plan (Revised)

## Phase 1: Storefront Foundation & Simplified Messaging Ordering UI (Current)
- Next.js App Router, TypeScript, Tailwind CSS v4, Motion, editorial design system (`#FFF9F2`, `#EAC3C8`, `#A5B49B`, `#C4ADD8`, `#4B3933`).
- Bespoke crochet imagery (`public/images/`) and typed demo catalog (`src/data/demo-catalog.ts`).
- Full storefront pages: Homepage, Shop (search/filters/sort), Collections, Product Details, Cart, Wishlist, Bouquet Studio preview, Custom Orders preview, About, Contact, FAQs, Track/Enquiry Info.
- **Revised in Phase 1:** Removed all payment/checkout placeholders; implemented structured **WhatsApp (`wa.me`)** and **Instagram DM** ordering (both **single-product direct order** and **shopping bag order**) with unique enquiry reference IDs, gift messages, customer notes, copy-message fallback, and honest customer disclaimers.

## Phase 2: Supabase Database, Storage, Auth & Live Storefront Integration
- Provision Supabase PostgreSQL migrations (`0001_initial_schema.sql`, `0002_rls_policies.sql`, `0003_storage_buckets.sql`) and `seed.prod.sql`.
- Connect storefront pages (`/`, `/shop`, `/collections/[slug]`, `/products/[slug]`, `/about`, `/faqs`, `/contact`) to live Supabase queries (`status = 'published'` only) and `store_settings` (brand name, logo, WhatsApp number, Instagram handle, section visibility).
- Implement `POST /api/enquiries` (server-side price/variant/customization validation, duplicate & rate-limit guard, enquiry snapshot persistence) and `POST /api/analytics/view`.
- Implement `/login` and `requireAdmin()` server guard.

## Phase 3: Complete Self-Service Owner Dashboard (`/admin`)
- Mobile-first Owner Dashboard with `shadcn/ui`:
  - **Product Manager:** Create, edit, save draft, preview before publishing, publish/unpublish, archive, upload/reorder images & videos, variants, customization options + additional prices, stock availability, lead time, featured & manual best-seller flags.
  - **Category Manager:** Create, edit, archive, reorder, upload images, toggle visibility.
  - **Website Content Manager:** Edit brand name, logo, hero images/text, announcement bar, homepage section visibility, artist story, Instagram reels, FAQs, store policies, contact details, WhatsApp number, and Instagram username.
  - **Enquiry Manager:** Filter, search, view snapshots, and update statuses (`Enquiry initiated` -> `Contact received` -> `Confirmed` -> `In progress` -> `Completed` / `Cancelled`).
  - **Genuine Analytics:** Published products, product views, WhatsApp clicks, Instagram clicks, enquiry counts, and popular products.

## Phase 4: Custom Bouquet Studio, Custom Enquiry Uploads & Launch Polish
- Interactive Bouquet Studio backed by `products`/component options with WhatsApp/Instagram enquiry generation.
- Custom design enquiry form with signed Supabase Storage image uploads (`private-media`).
- SEO (`sitemap.ts`, `robots.ts`, OpenGraph), Playwright E2E tests, and Vercel + Supabase production deployment.
