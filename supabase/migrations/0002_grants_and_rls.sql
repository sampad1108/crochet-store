-- 0002_grants_and_rls.sql
-- Explicit least-privilege database grants and Row Level Security policies

-- 1. Revoke default broad privileges in public schema
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- 2. Admin role helper (SECURITY DEFINER so RLS can check profiles safely)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- 3. Explicit table grants
-- Publicly readable catalogue & configuration tables
GRANT SELECT ON
  public.store_settings,
  public.homepage_sections,
  public.faqs,
  public.policy_pages,
  public.categories,
  public.products,
  public.product_media,
  public.product_variants,
  public.product_customization_options,
  public.instagram_reels,
  public.reel_product_links
TO anon, authenticated;

-- Authenticated admin operations (enforced by RLS below)
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.store_settings,
  public.homepage_sections,
  public.faqs,
  public.policy_pages,
  public.categories,
  public.products,
  public.product_media,
  public.product_variants,
  public.product_customization_options,
  public.instagram_reels,
  public.reel_product_links,
  public.enquiries,
  public.enquiry_items,
  public.enquiry_status_history,
  public.analytics_events
TO authenticated;

-- Profiles: users can read their own profile; only admins can manage roles
GRANT SELECT, UPDATE ON public.profiles TO authenticated;

-- 4. Enable Row Level Security on every table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policy_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_customization_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.instagram_reels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reel_product_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiry_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiry_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies

-- Profiles
CREATE POLICY "Read own profile or admin"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Admin update profiles"
  ON public.profiles FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Store settings & content
CREATE POLICY "Public read store settings"
  ON public.store_settings FOR SELECT
  USING (true);

CREATE POLICY "Admin manage store settings"
  ON public.store_settings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Public read homepage sections"
  ON public.homepage_sections FOR SELECT
  USING (true);

CREATE POLICY "Admin manage homepage sections"
  ON public.homepage_sections FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Public read visible faqs"
  ON public.faqs FOR SELECT
  USING (is_visible = true OR public.is_admin());

CREATE POLICY "Admin manage faqs"
  ON public.faqs FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Public read policy pages"
  ON public.policy_pages FOR SELECT
  USING (true);

CREATE POLICY "Admin manage policy pages"
  ON public.policy_pages FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Categories
CREATE POLICY "Public read visible categories"
  ON public.categories FOR SELECT
  USING ((is_visible = true AND is_archived = false) OR public.is_admin());

CREATE POLICY "Admin manage categories"
  ON public.categories FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Products & related child tables (published only for public)
CREATE POLICY "Public read published products"
  ON public.products FOR SELECT
  USING (status = 'published' OR public.is_admin());

CREATE POLICY "Admin manage products"
  ON public.products FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Public read media of published products"
  ON public.product_media FOR SELECT
  USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id AND p.status = 'published'
    )
  );

CREATE POLICY "Admin manage product media"
  ON public.product_media FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Public read variants of published products"
  ON public.product_variants FOR SELECT
  USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id AND p.status = 'published'
    )
  );

CREATE POLICY "Admin manage product variants"
  ON public.product_variants FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Public read customizations of published products"
  ON public.product_customization_options FOR SELECT
  USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id AND p.status = 'published'
    )
  );

CREATE POLICY "Admin manage product customizations"
  ON public.product_customization_options FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Instagram reels
CREATE POLICY "Public read visible reels"
  ON public.instagram_reels FOR SELECT
  USING (is_visible = true OR public.is_admin());

CREATE POLICY "Admin manage reels"
  ON public.instagram_reels FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Public read reel product links"
  ON public.reel_product_links FOR SELECT
  USING (
    public.is_admin() OR (
      EXISTS (
        SELECT 1 FROM public.instagram_reels r
        WHERE r.id = reel_id AND r.is_visible = true
      )
      AND EXISTS (
        SELECT 1 FROM public.products p
        WHERE p.id = product_id AND p.status = 'published'
      )
    )
  );

CREATE POLICY "Admin manage reel product links"
  ON public.reel_product_links FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Enquiries & Analytics (Admin-only via RLS; public inserts happen through validated server routes)
CREATE POLICY "Admin manage enquiries"
  ON public.enquiries FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin manage enquiry items"
  ON public.enquiry_items FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin manage enquiry status history"
  ON public.enquiry_status_history FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin read analytics events"
  ON public.analytics_events FOR SELECT
  USING (public.is_admin());
