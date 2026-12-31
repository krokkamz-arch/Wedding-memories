CREATE POLICY "Public can read published wedding photo files"
ON storage.objects
FOR SELECT
TO anon
USING (
  bucket_id = 'wedding-photos'
  AND EXISTS (
    SELECT 1
    FROM public.gallery_photos p
    WHERE p.storage_path = storage.objects.name
      AND p.is_published = true
  )
);