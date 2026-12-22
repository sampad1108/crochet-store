-- seed.demo.sql
-- Optional demonstration catalogue (marked is_demo = true; do NOT run on live production store)

INSERT INTO public.categories (name, slug, eyebrow, description, image_url, sort_order, is_visible, is_demo)
VALUES
  ('Crochet Bouquets', 'crochet-bouquets', 'Signature Florals', 'Hand-arranged heirloom bouquets wrapped in textured linen paper.', '/images/collection-bouquets.jpg', 1, true, true),
  ('Individual Flowers', 'individual-flowers', 'Single Stems', 'Roses, tulips, lavender sprigs, and daisies crafted to style in your vase.', '/images/collection-flowers.jpg', 2, true, true),
  ('Plushies', 'plushies', 'Heirloom Companions', 'Soft cotton-yarn bunnies and keepsake creatures.', '/images/collection-plushies.jpg', 3, true, true),
  ('Keychains', 'keychains', 'Everyday Charms', 'Miniature blooms finished with brushed brass clasps.', '/images/collection-keychains.jpg', 4, true, true),
  ('Accessories', 'accessories', 'Wearable & Home', 'Granny-square market totes, headbands, and scalloped coasters.', '/images/collection-accessories.jpg', 5, true, true),
  ('Personalized Gifts', 'personalized-gifts', 'Bespoke Keepsakes', 'Curated gift boxes with embroidered initials and handwritten notes.', '/images/collection-gifts.jpg', 6, true, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.products (
  category_id, title, slug, subtitle, description, care_instructions,
  price_paise, original_price_paise, status, availability_type, lead_time_days,
  is_featured, is_best_seller, is_customizable, tags, is_demo
)
SELECT
  c.id,
  'The Rosaline Blush Bouquet',
  'rosaline-blush-atelier-bouquet',
  '6-stem dusty blush roses, cream tulips & sage eucalyptus',
  'Our signature keepsake arrangement, crocheted petal by petal in combed cotton yarn.',
  'Dust lightly with a soft dry brush.',
  249900,
  289900,
  'published',
  'made_to_order',
  5,
  true,
  true,
  true,
  ARRAY['bouquet', 'rose', 'blush'],
  true
FROM public.categories c
WHERE c.slug = 'crochet-bouquets'
ON CONFLICT (slug) DO NOTHING;
