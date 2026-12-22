# 3. Full Page & Route Structure (Revised)

## 3.1 Customer Storefront Routes `(storefront)`

| Route | Type | Purpose | Auth |
| :--- | :--- | :--- | :--- |
| `/` | RSC | Editorial homepage (hero, trust strip, collections, best sellers, bouquet studio feature, occasions, artist story, shop the reel, customer love, footer) | Public |
| `/shop` | RSC + Client Filters | Full product catalogue with search, collection/occasion/availability filters, and sorting | Public |
| `/collections` | RSC | All visible product collections | Public |
| `/collections/[slug]` | RSC | Collection landing page with filtered products | Public |
| `/products/[slug]` | RSC + Client Configurator | Product gallery (images + videos), variants, original/discounted prices, customization options, gift message, Add to Bag, and Direct Order via WhatsApp / Instagram | Public |
| `/bouquet-studio` | RSC + Client Studio | Custom bouquet composer with WhatsApp / Instagram enquiry submission | Public |
| `/custom-orders` | RSC + Client Form | Custom design enquiry form with reference image upload | Public |
| `/cart` | Client Page | Persistent bag with quantities, gift message, customer notes, and Order Bag via WhatsApp / Instagram | Public |
| `/wishlist` | Client Page | Persistent local wishlist | Public |
| `/about` | RSC | About the artist (editable from `/admin`) | Public |
| `/contact` | RSC + Client Form | Contact details, WhatsApp/Instagram links, and enquiry form | Public |
| `/faqs` | RSC | Categorized FAQs and store policies (editable from `/admin`) | Public |
| `/track-order` | RSC | Guidance on confirming and checking order progress directly via WhatsApp / Instagram | Public |

---

## 3.2 Authentication Route `(auth)`

| Route | Type | Purpose |
| :--- | :--- | :--- |
| `/login` | Client + Server Action | Admin sign-in (Supabase Auth) |
| `/auth/callback` | Route Handler | Supabase Auth session callback |

*(Mandatory customer registration is removed; shoppers never need an account.)*

---

## 3.3 Owner Dashboard Routes `(admin)`

Protected by `middleware.ts` + server-side `requireAdmin()` (`profiles.role = 'admin'`):

| Route | Purpose |
| :--- | :--- |
| `/admin` | Genuine analytics overview: published products, product views, WhatsApp clicks, Instagram clicks, enquiry counts, popular products |
| `/admin/products` | Product list (`published`, `draft`, `archived`), quick publish/unpublish, preview link |
| `/admin/products/new` | Create product, upload/reorder images & videos, set variants, customization options & prices, availability, lead time, featured/best-seller flags |
| `/admin/products/[id]` | Edit existing product and media |
| `/admin/categories` | Create, edit, reorder, upload images, toggle visibility, and archive categories |
| `/admin/enquiries` | Filter, search, view, and update customer enquiries (`Enquiry initiated`, `Contact received`, `Confirmed`, `In progress`, `Completed`, `Cancelled`) |
| `/admin/content` | Website Content Manager: brand name, logo, hero images/text, announcement bar, homepage section visibility, artist story, Instagram reels, FAQs, store policies, contact details, WhatsApp number, Instagram username |

---

## 3.4 API Route Handlers (`/api/*`)

| Endpoint | Method | Purpose | Protection |
| :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | Health check | Public |
| `/api/enquiries` | `POST` | Server-validate product prices, variants, customizations & availability; save enquiry snapshot + analytics click event; return `enquiryRef` | Rate-limited + Zod + Duplicate guard |
| `/api/analytics/view` | `POST` | Record `product_view` analytics event | Rate-limited |
| `/api/uploads/sign` | `POST` | Issue signed Supabase Storage upload URL | Admin or Rate-limited Guest (custom enquiry images) |
| `/api/admin/enquiries/[id]` | `PATCH` | Update enquiry status & owner notes | Admin (`role = 'admin'`) |
