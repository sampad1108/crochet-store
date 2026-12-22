-- 0003_storage_buckets.sql
-- Configure public-media (product images/videos, banners, logo) and private-media (custom enquiry uploads)

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'public-media',
  'public-media',
  true,
  52428800, -- 50 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'private-media',
  'private-media',
  false,
  10485760, -- 10 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Storage RLS Policies
DROP POLICY IF EXISTS "Public read public-media" ON storage.objects;
CREATE POLICY "Public read public-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'public-media');

DROP POLICY IF EXISTS "Admin upload public-media" ON storage.objects;
CREATE POLICY "Admin upload public-media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'public-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admin update public-media" ON storage.objects;
CREATE POLICY "Admin update public-media"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'public-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'public-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admin delete public-media" ON storage.objects;
CREATE POLICY "Admin delete public-media"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'public-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admin manage private-media" ON storage.objects;
CREATE POLICY "Admin manage private-media"
  ON storage.objects FOR ALL
  USING (bucket_id = 'private-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'private-media' AND public.is_admin());
