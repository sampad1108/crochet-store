# Petal & Thread — Handmade Crochet Boutique & Atelier

A production-ready, editorial luxury e-commerce storefront and self-service owner dashboard built for an independent handmade crochet business that sells through **WhatsApp** and **Instagram**.

---

## Key Features

### Customer Storefront
- **Editorial Luxury Design:** Warm ivory, dusty blush, sage green, muted lavender, and deep mocha palette paired with *Cormorant Garamond* headings and *Plus Jakarta Sans* UI typography.
- **Catalogue & Discovery:** Search, collection filters, occasion filters, availability badges (`Ready to Ship` / `Made to Order`), and sorting.
- **Product Detail Pages:** Sticky image & video gallery with zoom and fullscreen lightbox, variant pricing, customization options with per-unit surcharges, valid crossed-out original pricing, and XSS-safe Markdown descriptions.
- **Interactive 2D Bouquet Studio (`/bouquet-studio`):** Live multi-tier 2D bouquet composition preview (1–24 stems) with owner-managed flowers, foliage, wrapping materials/colors, ribbons, add-ons, automatic size-guide highlighting, PNG export, and real-time itemized pricing.
- **WhatsApp & Instagram Ordering:** Structured order enquiries (single product, custom bouquet, or full shopping bag) with unique reference IDs (`PT-ENQ-...`), gift messages, delivery dates, `wa.me` click-to-chat, Instagram DM + copy-message fallback, and honest confirmation notices.
- **Persistent Bag & Wishlist:** Local browser cart and wishlist with zero mandatory customer registration.

### Protected Owner Dashboard (`/admin`)
- **Authentication & Authorization:** Email/password sign-in via Supabase Auth (`/admin/login`), protected by Next.js Middleware, server-side `requireAdmin()`, and PostgreSQL Row Level Security (`public.is_admin()`).
- **Product & Media Management:** Create, edit, duplicate, preview drafts (`?preview=1`), publish, unpublish, and archive products; drag-and-drop & mobile photo/video uploads to Supabase Storage with transparency checks for bouquet cutouts.
- **Category & Bouquet Studio Management:** Manage collections, flower stems, color swatches, wrapping papers, ribbons, add-ons, and min/max stem limits.
- **Website Content & Messaging Settings:** Edit brand name, logo, announcement bar, hero content, artist story, Instagram reels, FAQs, store policies, section visibility, WhatsApp number, and Instagram username without touching code.
- **Enquiry Management:** View server-validated enquiry snapshots and manually update statuses (`enquiry_initiated` -> `contact_received` -> `confirmed` -> `in_progress` -> `completed` / `cancelled`).

---

## Technology Stack

- **Framework:** Next.js 15 (App Router, React 19, TypeScript)
- **Styling & Motion:** Tailwind CSS v4, Motion (`prefers-reduced-motion` aware), Lucide Icons
- **Backend & Storage:** Supabase (PostgreSQL, Auth, Storage, Row Level Security)
- **Deployment:** Vercel

---

## Architecture & Security

- **Zero Payment Gateway Complexity:** Availability, delivery charges, and payment are confirmed directly between the customer and business owner via WhatsApp or Instagram.
- **Least-Privilege Database Security:** Explicit SQL `REVOKE`/`GRANT` permissions, RLS enabled on all tables, and `public.is_admin()` guards on all admin mutations.
- **Server-Side Enquiry Validation:** `POST /api/enquiries` validates product, variant, customization, and bouquet component prices against PostgreSQL before persisting enquiry snapshots.
- **Environment Hygiene:** `.env.local` and secret keys are excluded via `.gitignore`.

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
```bash
cp .env.example .env.local
```

### 3. Apply Supabase Migrations
In your **Supabase Dashboard -> SQL Editor**, run the migration files in order:
1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_grants_and_rls.sql`
3. `supabase/migrations/0003_storage_buckets.sql`
4. `supabase/migrations/0004_phase3_enhancements.sql`
5. `supabase/migrations/0005_bouquet_studio.sql`
6. `supabase/seed.prod.sql` *(initializes store settings, section visibility, and starter policies with zero demo products)*

### 4. Create the First Owner Account
1. Create a user in **Supabase Dashboard -> Authentication -> Users**.
2. Promote that user's UUID in **SQL Editor**:
   ```sql
   UPDATE public.profiles
   SET role = 'admin'
   WHERE id = '<YOUR_AUTH_USER_UUID>';
   ```

### 5. Run Locally
```bash
npm run dev
```
- Storefront: `http://localhost:3000`
- Owner Dashboard: `http://localhost:3000/admin/login`

---

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Run production build
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)
- `npm run lint` — Run ESLint

---

## Documentation

Detailed architecture, schema, security, and setup guides are available in [docs/README.md](./docs/README.md).
