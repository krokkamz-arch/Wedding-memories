DROP POLICY "Public can read published wedding photo files" ON storage.objects;

DROP POLICY "Authenticated can read published files or admins read all" ON storage.objects;

CREATE POLICY "Admins and owners can read wedding photo files"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'wedding-photos'
  AND (
    owner_id = (select auth.uid()::text)
    OR public.has_role((select auth.uid()), 'admin')
  )
);