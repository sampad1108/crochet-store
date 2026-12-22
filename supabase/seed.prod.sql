-- seed.prod.sql
-- Minimal required production configuration (NO demo products or fake reviews)

INSERT INTO public.store_settings (
  id,
  brand_name,
  tagline,
  wordmark_subtitle,
  hero_title,
  hero_subtitle,
  announcement_enabled,
  announcement_texts,
  whatsapp_number,
  instagram_username,
  contact_email,
  studio_location,
  artist_story_eyebrow,
  artist_story_title,
  artist_story_body,
  currency_symbol,
  show_testimonials
)
VALUES (
  1,
  'Petal & Thread',
  'Slow-crafted crochet florals & heirloom gifts',
  'Handmade Atelier',
  'Flowers that never fade.',
  'Handcrafted with love, made to hold your memories forever.',
  true,
  ARRAY[
    'Crocheted to order in small batches · Order directly via WhatsApp or Instagram',
    'Personalized color palettes & bespoke keepsakes crafted with care'
  ],
  '',
  '',
  '',
  'Handcrafted in India · Shipping Nationwide',
  'Behind the Hook',
  'Slow stitches, lasting warmth.',
  'Every stem is shaped petal by petal—wired gently for natural movement, paired with soft sage leaves, and wrapped in textured linen paper.',
  '₹',
  false
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.homepage_sections (section_key, label, is_visible, sort_order) VALUES
  ('hero', 'Hero Banner', true, 1),
  ('trust_strip', 'Craftsmanship Trust Strip', true, 2),
  ('collections', 'Shop by Collection', true, 3),
  ('best_sellers', 'Best Sellers', true, 4),
  ('bouquet_promo', 'Bouquet Studio Promo', true, 5),
  ('how_to_order', 'How to Order Guide', true, 6),
  ('occasions', 'Shop by Occasion', true, 7),
  ('artist_story', 'The Artist''s Story', true, 8),
  ('shop_the_reel', 'Shop the Reel', true, 9),
  ('customer_love', 'Customer Love', false, 10)
ON CONFLICT (section_key) DO NOTHING;

INSERT INTO public.policy_pages (slug, title, content_markdown) VALUES
  ('shipping', 'Shipping & Lead Times', 'Ready-to-ship pieces dispatch in 1-2 business days. Made-to-order pieces require 4-6 days of handcrafting.'),
  ('returns', 'Returns & Custom Policy', 'Custom and personalized crochet items are non-returnable unless damaged in transit.'),
  ('care', 'Yarn Care Instructions', 'Dust gently with a soft dry brush. Keep away from prolonged moisture.'),
  ('privacy', 'Privacy Policy', 'Customer enquiries are handled directly via WhatsApp or Instagram without third-party tracking.'),
  ('terms', 'Terms of Service', 'All handmade pieces are crafted to order; availability and delivery are confirmed directly with the studio.')
ON CONFLICT (slug) DO NOTHING;
