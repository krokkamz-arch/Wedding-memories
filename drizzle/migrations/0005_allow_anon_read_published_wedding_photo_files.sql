CREATE POLICY "Anonymous can read published wedding photo files"
ON storage.objects
FOR SELECT
TO anon
USING (
  bucket_id = 'wedding-photos'
  AND EXISTS (
    SELECT 1
    FROM public.gallery_photos p
    JOIN public.gallery_categories c ON c.id = p.category_id
    WHERE p.storage_path = storage.objects.name
      AND p.is_published = true
      AND c.is_active = true
  )
);