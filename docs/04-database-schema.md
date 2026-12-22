# 4. Normalized PostgreSQL Database Schema & Relationships (Revised)

All monetary values are stored as **integers in minor currency units (`*_paise`)**. Every table has **Row Level Security (RLS)** enabled. All payment, webhook, refund, and coupon tables have been removed.

---

## 4.1 Entity Relationship Diagram

```mermaid
erDiagram
    profiles ||--o{ enquiries : manages
    categories ||--o{ products : contains
    products ||--o{ product_media : has
    products ||--o{ product_variants : has
    products ||--o{ product_customization_options : configures
    products ||--o{ analytics_events : tracks
    products ||--o{ reel_product_links : featured_in
    instagram_reels ||--o{ reel_product_links : links
    enquiries ||--o{ enquiry_items : contains
    enquiries ||--o{ enquiry_status_history : audits
```

---

## 4.2 Table Definitions

1. **`profiles`** (Admin identity, 1:1 with `auth.users`)
   - `id` (`uuid`, PK, FK -> `auth.users.id` ON DELETE CASCADE)
   - `email` (`text`, NOT NULL)
   - `full_name` (`text`)
   - `role` (`text`, NOT NULL, default `'customer'`, CHECK `role IN ('customer', 'admin')`)
   - `created_at`, `updated_at`

2. **`store_settings`** (Single-row configuration, `id = 1`)
   - `id` (`int`, PK, CHECK `id = 1`)
   - `brand_name` (`text`, NOT NULL)
   - `tagline` (`text`)
   - `logo_url` (`text`)
   - `hero_title` (`text`, NOT NULL)
   - `hero_subtitle` (`text`)
   - `hero_image_url` (`text`)
   - `announcement_enabled` (`boolean`, default `true`)
   - `announcement_texts` (`text[]`, default `'{}'`)
   - `whatsapp_number` (`text`, NOT NULL — digits with country code, e.g. `9198XXXXXXXX`)
   - `instagram_username` (`text`, NOT NULL — without `@`)
   - `contact_email` (`text`, NOT NULL)
   - `studio_location` (`text`)
   - `artist_story_eyebrow`, `artist_story_title`, `artist_story_body`, `artist_story_image_url` (`text`)
   - `currency_symbol` (`text`, default `'₹'`)
   - `updated_at`

3. **`homepage_sections`**
   - `section_key` (`text`, PK — `'hero'`, `'trust_strip'`, `'collections'`, `'best_sellers'`, `'bouquet_promo'`, `'occasions'`, `'artist_story'`, `'shop_the_reel'`, `'customer_love'`)
   - `is_visible` (`boolean`, NOT NULL, default `true`)
   - `sort_order` (`int`, NOT NULL, default `0`)

4. **`faqs`** & **`policy_pages`**
   - `faqs`: `id` (`uuid`, PK), `category` (`text`), `question` (`text`), `answer` (`text`), `sort_order` (`int`), `is_visible` (`boolean`)
   - `policy_pages`: `slug` (`text`, PK — `'shipping'`, `'returns'`, `'privacy'`, `'terms'`), `title` (`text`), `content_markdown` (`text`), `updated_at`

5. **`categories`**
   - `id` (`uuid`, PK)
   - `name` (`text`, NOT NULL)
   - `slug` (`text`, UNIQUE, NOT NULL)
   - `eyebrow` (`text`)
   - `description` (`text`)
   - `image_url` (`text`)
   - `sort_order` (`int`, default `0`)
   - `is_visible` (`boolean`, default `true`)
   - `is_archived` (`boolean`, default `false`)

6. **`products`**
   - `id` (`uuid`, PK)
   - `category_id` (`uuid`, FK -> `categories.id` ON DELETE SET NULL)
   - `title` (`text`, NOT NULL)
   - `slug` (`text`, UNIQUE, NOT NULL)
   - `subtitle` (`text`)
   - `description` (`text`)
   - `care_instructions` (`text`)
   - `price_paise` (`int`, NOT NULL, CHECK `>= 0`)
   - `original_price_paise` (`int`, NULL — used for showing original vs. discounted price)
   - `status` (`text`, NOT NULL, default `'draft'`, CHECK `status IN ('draft', 'published', 'archived')`)
   - `availability_type` (`text`, NOT NULL, default `'made_to_order'`, CHECK `availability_type IN ('ready_to_ship', 'made_to_order', 'out_of_stock')`)
   - `lead_time_days` (`int`, NOT NULL, default `5`)
   - `is_featured` (`boolean`, NOT NULL, default `false`)
   - `is_best_seller` (`boolean`, NOT NULL, default `false`)
   - `is_customizable` (`boolean`, NOT NULL, default `false`)
   - `tags` (`text[]`, default `'{}'`)
   - `created_at`, `updated_at`

7. **`product_media`**
   - `id` (`uuid`, PK)
   - `product_id` (`uuid`, FK -> `products.id` ON DELETE CASCADE)
   - `media_type` (`text`, CHECK `media_type IN ('image', 'video')`)
   - `storage_path` (`text`, NOT NULL)
   - `public_url` (`text`, NOT NULL)
   - `alt_text` (`text`)
   - `sort_order` (`int`, default `0`)

8. **`product_variants`**
   - `id` (`uuid`, PK)
   - `product_id` (`uuid`, FK -> `products.id` ON DELETE CASCADE)
   - `name` (`text`, NOT NULL)
   - `price_override_paise` (`int`, NULL)
   - `in_stock` (`boolean`, default `true`)
   - `sort_order` (`int`, default `0`)

9. **`product_customization_options`**
   - `id` (`uuid`, PK)
   - `product_id` (`uuid`, FK -> `products.id` ON DELETE CASCADE)
   - `label` (`text`, NOT NULL)
   - `field_type` (`text`, CHECK `field_type IN ('text', 'select', 'swatch')`)
   - `options_json` (`jsonb` — `[{"label":"Sage","priceDeltaPaise":0}]`)
   - `additional_price_paise` (`int`, default `0`)
   - `is_required` (`boolean`, default `false`)
   - `sort_order` (`int`, default `0`)

10. **`enquiries`**
    - `id` (`uuid`, PK)
    - `enquiry_ref` (`text`, UNIQUE, NOT NULL — e.g. `PT-ENQ-2026-1042`)
    - `channel` (`text`, NOT NULL, CHECK `channel IN ('whatsapp', 'instagram', 'custom_form')`)
    - `status` (`text`, NOT NULL, default `'enquiry_initiated'`, CHECK `status IN ('enquiry_initiated', 'contact_received', 'confirmed', 'in_progress', 'completed', 'cancelled')`)
    - `estimated_total_paise` (`int`, NOT NULL, default `0`)
    - `gift_message` (`text`)
    - `customer_notes` (`text`)
    - `custom_reference_images` (`text[]`, default `'{}'`)
    - `owner_notes` (`text`)
    - `ip_hash` (`text` — used for rate limiting & duplicate-submission protection)
    - `created_at`, `updated_at`

11. **`enquiry_items`**
    - `id` (`uuid`, PK)
    - `enquiry_id` (`uuid`, FK -> `enquiries.id` ON DELETE CASCADE)
    - `product_id` (`uuid`, NULL, FK -> `products.id` ON DELETE SET NULL)
    - `product_slug_snapshot` (`text`, NOT NULL)
    - `product_title_snapshot` (`text`, NOT NULL)
    - `variant_snapshot` (`text`)
    - `customization_snapshot_json` (`jsonb`)
    - `quantity` (`int`, NOT NULL, CHECK `> 0`)
    - `unit_price_paise` (`int`, NOT NULL)
    - `line_total_paise` (`int`, NOT NULL)

12. **`enquiry_status_history`**
    - `id` (`uuid`, PK)
    - `enquiry_id` (`uuid`, FK -> `enquiries.id` ON DELETE CASCADE)
    - `from_status` (`text`)
    - `to_status` (`text`, NOT NULL)
    - `changed_by` (`uuid`, FK -> `profiles.id`)
    - `created_at`

13. **`instagram_reels`** & **`reel_product_links`**
    - `instagram_reels`: `id`, `title`, `caption`, `video_url`, `poster_url`, `duration_label`, `sort_order`, `is_visible`
    - `reel_product_links`: PK `(reel_id, product_id)`

14. **`analytics_events`**
    - `id` (`uuid`, PK)
    - `event_type` (`text`, NOT NULL, CHECK `event_type IN ('product_view', 'whatsapp_click', 'instagram_click')`)
    - `product_id` (`uuid`, NULL, FK -> `products.id` ON DELETE SET NULL)
    - `enquiry_id` (`uuid`, NULL, FK -> `enquiries.id` ON DELETE SET NULL)
    - `created_at`

---

## 4.3 Key Indexes
- `products(slug)`, `products(status, category_id)`, `products(is_featured, status)`, `products(is_best_seller, status)`
- `enquiries(enquiry_ref)`, `enquiries(status, created_at DESC)`
- `analytics_events(event_type, created_at DESC)`, `analytics_events(product_id, event_type)`
