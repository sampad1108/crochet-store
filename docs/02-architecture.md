# 2. Recommended System Architecture (Revised)

## 2.1 High-Level Architecture

The application is a **Next.js App Router** modular monolith deployed to **Vercel**, backed by **Supabase** (PostgreSQL, Auth, Storage), with **WhatsApp (`wa.me`)** and **Instagram DM (`ig.me` / profile)** as the customer-to-owner ordering channels.

```mermaid
flowchart TB
    subgraph Client["Client Layer (Mobile & Desktop)"]
        SF["Customer Storefront (RSC + Client Islands)"]
        MSG["WhatsApp / Instagram Enquiry Composer"]
        AD["Owner Dashboard (/admin)"]
    end

    subgraph Next["Next.js App Router (Vercel)"]
        MW["Middleware (Admin Auth Guard)"]
        SA["Server Actions & Route Handlers (/api/*)"]
        EV["Enquiry Validator (Server-Side Price & Availability Check)"]
    end

    subgraph Supabase["Supabase Platform"]
        PG[("PostgreSQL + RLS")]
        AUTH["Supabase Auth (Admin Sessions)"]
        ST["Supabase Storage (Media Buckets)"]
    end

    subgraph Messaging["Social Ordering Channels"]
        WA["WhatsApp Click-to-Chat (wa.me)"]
        IG["Instagram DM + Copy Fallback"]
    end

    SF --> MW
    SF --> MSG
    MSG --> SA
    SA --> EV
    EV --> PG
    MSG --> WA
    MSG --> IG
    AD --> MW
    MW --> SA
    SA --> AUTH
    SA --> ST
```

---

## 2.2 Key Architectural Decisions

### 2.2.1 Preserved vs. Removed Components
- **Preserved from Phase 1:**
  - Warm luxury editorial design system (`globals.css`, `Cormorant Garamond` + `Plus Jakarta Sans`), all reusable storefront components (`Header`, `Footer`, `AnnouncementBar`, `MobileNav`, `ProductCard`, `CategoryCard`, `CartDrawer`, `SearchDrawer`, `ProductQuickView`, `WishlistButton`, `Dialog`, `ToastViewport`), bespoke crochet imagery in `public/images/`, and all storefront pages.
- **Removed / Replaced:**
  - All Razorpay, payment gateway, payment verification, webhook idempotency, automated refund, and Resend payment-email plans and UI references (`Proceed to Checkout (Phase 4)` replaced with structured WhatsApp & Instagram Enquiry Ordering).
  - `/quotes/[token]` payment-approval and `/orders/confirmation` payment-receipt routes are removed from the scope.

### 2.2.2 Server-Validated Enquiry Flow
When a customer clicks **Order via WhatsApp** or **Order via Instagram** (on a product page or in the shopping bag):
1. Client sends the selected product IDs, variant IDs, customization choices, quantities, channel (`whatsapp` | `instagram`), gift message, and customer notes to `POST /api/enquiries` (or in Phase 1 offline preview, formats locally with a clear preview notice; in Phase 2+, persisted in Supabase).
2. Server:
   - Applies IP/session rate limiting and duplicate-submission guard.
   - Re-fetches authoritative product prices, discounted prices, customization price deltas, and availability from PostgreSQL (`products`, `product_variants`, `product_customization_options`).
   - Generates a unique `enquiry_ref` (e.g., `PT-ENQ-2026-1042`).
   - Inserts `enquiries` (`status = 'enquiry_initiated'`) and `enquiry_items` snapshots, plus an `analytics_events` row (`whatsapp_click` or `instagram_click`).
   - Returns the validated `enquiryRef` and server-verified message payload.
3. Client opens `wa.me/<configured_number>?text=...` (or copies message & opens `ig.me/m/<configured_username>`), and displays a clear reminder that the customer must send the message in WhatsApp/Instagram to complete their enquiry.

### 2.2.3 Media & Storage Architecture (Supabase Storage)
- **`public-media` Bucket:** Product photos & videos, category images, store logo, hero banners, and Instagram reel media.
- **`private-media` Bucket:** Custom design enquiry reference images uploaded by customers (`custom-enquiries/{id}/*`), accessed only by authenticated admins via signed URLs.
- All uploads go through `/api/uploads/sign` with MIME allowlist and size validation.
