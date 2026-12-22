-- 0005_bouquet_studio.sql
-- Owner-managed Bouquet Studio components, transparent assets, sizes & enable/disable toggle

CREATE TABLE IF NOT EXISTS public.bouquet_components (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  component_type text NOT NULL CHECK (
    component_type IN ('flower', 'foliage', 'wrapper', 'ribbon', 'addon')
  ),
  name text NOT NULL,
  description text,
  image_url text,
  storage_path text,
  transparent_image_url text,
  transparent_storage_path text,
  available_colors jsonb NOT NULL DEFAULT '[]'::jsonb,
  price_paise integer NOT NULL DEFAULT 0 CHECK (price_paise >= 0),
  is_available boolean NOT NULL DEFAULT true,
  is_visible boolean NOT NULL DEFAULT true,
  is_archived boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_bouquet_components_type_order
  ON public.bouquet_components(component_type, sort_order);

DROP TRIGGER IF EXISTS trg_bouquet_components_updated_at ON public.bouquet_components;
CREATE TRIGGER trg_bouquet_components_updated_at
  BEFORE UPDATE ON public.bouquet_components
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Store settings: Bouquet Studio enable/disable and stem size bounds
ALTER TABLE public.store_settings
  ADD COLUMN IF NOT EXISTS bouquet_studio_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS bouquet_min_stems integer NOT NULL DEFAULT 1 CHECK (bouquet_min_stems >= 1),
  ADD COLUMN IF NOT EXISTS bouquet_max_stems integer NOT NULL DEFAULT 24 CHECK (bouquet_max_stems >= 1),
  ADD COLUMN IF NOT EXISTS bouquet_sizes jsonb NOT NULL DEFAULT '[
    {"label":"Petite (3–5 stems)","min":3,"max":5},
    {"label":"Classic (6–9 stems)","min":6,"max":9},
    {"label":"Grand (10–15 stems)","min":10,"max":15}
  ]'::jsonb;

-- Least-privilege grants & RLS
REVOKE ALL ON public.bouquet_components FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.bouquet_components TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bouquet_components TO authenticated;

ALTER TABLE public.bouquet_components ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read visible bouquet components" ON public.bouquet_components;
CREATE POLICY "Public read visible bouquet components"
  ON public.bouquet_components FOR SELECT
  USING ((is_visible = true AND is_archived = false) OR public.is_admin());

DROP POLICY IF EXISTS "Admin manage bouquet components" ON public.bouquet_components;
CREATE POLICY "Admin manage bouquet components"
  ON public.bouquet_components FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
