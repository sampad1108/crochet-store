-- 0004_phase3_enhancements.sql
-- Incremental Phase 3 schema additions (safe to run after 0001, 0002, 0003)

-- 1. Products: optional stock quantity and occasion tags
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS stock_quantity integer CHECK (stock_quantity IS NULL OR stock_quantity >= 0),
  ADD COLUMN IF NOT EXISTS occasions text[] NOT NULL DEFAULT '{}';

-- 2. Product media: primary image indicator
ALTER TABLE public.product_media
  ADD COLUMN IF NOT EXISTS is_primary boolean NOT NULL DEFAULT false;

-- 3. Store settings: featured hero product, default enquiry greeting, contact section text
ALTER TABLE public.store_settings
  ADD COLUMN IF NOT EXISTS hero_featured_product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS default_enquiry_greeting text NOT NULL DEFAULT 'Hello! I would like to place an order enquiry.',
  ADD COLUMN IF NOT EXISTS contact_section_text text NOT NULL DEFAULT 'Personal guidance on colors, gifting & custom bouquets.';
