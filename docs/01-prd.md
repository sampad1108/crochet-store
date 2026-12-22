# 1. Product Requirements Document (PRD) — Revised

## 1.1 Vision & Positioning

We are building a production-ready, catalogue-driven luxury e-commerce website for a real handmade crochet small business that sells through **Instagram and WhatsApp**. The storefront evokes an **artistic, emotionally engaging handmade luxury boutique**—spotlighting slow craftsmanship, tactile yarn textures, bespoke gifting, and effortless social messaging ordering.

**Explicit Scope Simplification (Client Pivot):**
- **Removed:** Online payment gateways (Razorpay), payment webhooks, payment verification, payment databases, automated refunds, multi-step payment checkout, automated shipping label integrations, and mandatory customer registration.
- **How Orders Work:** Customers browse the catalogue, customize items, and initiate structured **WhatsApp** or **Instagram** order enquiries (for a single product or their entire shopping bag). Availability, delivery charges, payment (UPI/bank transfer arranged directly), and confirmation are handled personally by the business owner via WhatsApp or Instagram DM.

---

## 1.2 Core Architectural Principles

- **Configurable Single-Store Architecture:** Brand name, logo, hero banners, announcement bar, homepage section visibility, categories, prices, WhatsApp number, Instagram username, FAQs, artist story, contact details, and store policies are stored in Supabase (`store_settings`, `homepage_sections`, `faqs`, `policy_pages`) and editable from the Owner Dashboard without touching source code.
- **Real Database-Connected Dashboard:** Publishing, editing, or unpublishing a product—or updating the WhatsApp number or Instagram handle—immediately reflects on the public storefront.
- **Honest Enquiry Representation:** Initiating a WhatsApp or Instagram enquiry is never presented as a confirmed order or paid transaction. Only the owner can manually update an enquiry's status to `Confirmed`, `In progress`, or `Completed`.

---

## 1.3 Customer Storefront Requirements

- **Editorial Homepage:** Configurable announcement bar, hero section, trust strip, asymmetric collection showcase, best sellers, custom bouquet studio feature, shop by occasion, artist's story, shop-the-reel showcase, customer love (demo-labeled until real), and newsletter/footer.
- **Product Catalogue (`/shop`, `/collections/[slug]`):** Search, category/occasion/availability filters, and sorting.
- **Product Detail Page (`/products/[slug]`):** Multiple photos and videos, variants, original and discounted prices, availability (`ready_to_ship` / `made_to_order` with lead time), product-specific customization choices (with optional additional pricing), gift messages, wishlist toggle, **Add to Bag**, and **Direct Order via WhatsApp / Instagram**.
- **Shopping Cart (`/cart` & Cart Drawer):** Persistent local bag with quantity controls, customization notes, gift message, additional customer notes, estimated total, and **Order Entire Bag via WhatsApp or Instagram**.
- **WhatsApp Ordering (`wa.me`):**
  - Generates a structured enquiry with: unique enquiry reference ID, product names, product IDs/SKUs, product page URLs, selected variants, customization choices, quantities, individual prices, estimated total, gift message, and additional notes.
  - Opens official `https://wa.me/<number>?text=<encoded>` URL.
  - Displays clear notice that the customer must send the message to complete the enquiry and that availability, delivery charges, and payment are confirmed directly with the owner.
  - Provides a **Copy Enquiry Message** fallback.
- **Instagram Ordering:**
  - Generates the exact same structured enquiry, lets the customer copy it with one click, and opens the configured Instagram DM link (`https://ig.me/m/<username>`) with an Instagram profile fallback (`https://instagram.com/<username>`).
  - Explicitly avoids assuming Instagram supports automatic pre-filled messages or automatic notifications.
- **Additional Storefront Pages:** Wishlist (`/wishlist`), Bouquet Studio (`/bouquet-studio`), Custom Design Enquiries (`/custom-orders`), About the Artist (`/about`), Contact (`/contact`), FAQs & Store Policies (`/faqs`, `/policies/[slug]`), and Enquiry/Order Info (`/track-order`).

---

## 1.4 Owner Dashboard Requirements (`/admin`)

Private, secure, mobile-friendly dashboard operable from smartphone or desktop:

1. **Product Management:**
   - Create, edit, save as draft, preview before publishing, publish, unpublish, and archive products.
   - Upload, reorder, and remove multiple product images; upload product videos.
   - Set descriptions, original & discounted prices, categories, variants, customization choices (with additional customization prices), stock availability, made-to-order preparation time, featured flag, and manual best-seller flag.
2. **Category Management:**
   - Create, edit, and archive categories; upload category images; reorder categories; toggle category visibility.
3. **Website Content Management:**
   - Edit brand name, upload logo, edit homepage hero images/text, edit announcement bar, select featured products, manage homepage collections, edit artist story, manage Instagram reels, manage FAQs, edit contact details, edit store policies, configure WhatsApp number and Instagram username, and toggle homepage section visibility.
4. **Enquiry Management:**
   - Server-validated enquiry records saved when a customer explicitly initiates an order request (storing snapshot of products, prices, variants, customization choices, and gift notes).
   - Statuses: `Enquiry initiated`, `Contact received`, `Confirmed`, `In progress`, `Completed`, `Cancelled`.
   - Filter, search, view, and update enquiries manually.
5. **Genuine Analytics:**
   - Tracked metrics only: published products count, product views, WhatsApp ordering clicks, Instagram ordering clicks, enquiry counts, and popular products.
   - Zero fabricated sales, revenue, or completed transaction charts.
