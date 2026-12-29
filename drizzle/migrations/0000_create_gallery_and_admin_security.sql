CREATE TYPE public.app_role AS ENUM ('admin');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  );
$$;

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE TABLE public.gallery_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  is_active boolean NOT NULL DEFAULT true
);

GRANT SELECT ON public.gallery_categories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gallery_categories TO authenticated;
GRANT ALL ON public.gallery_categories TO service_role;

ALTER TABLE public.gallery_categories ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.gallery_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.gallery_categories(id) ON DELETE RESTRICT,
  title text,
  description text,
  storage_path text NOT NULL UNIQUE,
  original_filename text NOT NULL,
  mime_type text NOT NULL CHECK (mime_type LIKE 'image/%'),
  file_size bigint NOT NULL CHECK (file_size > 0),
  width integer,
  height integer,
  is_featured boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.gallery_photos TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gallery_photos TO authenticated;
GRANT ALL ON public.gallery_photos TO service_role;

ALTER TABLE public.gallery_photos ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.set_gallery_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_gallery_categories_updated_at
BEFORE UPDATE ON public.gallery_categories
FOR EACH ROW
EXECUTE FUNCTION public.set_gallery_updated_at();

CREATE TRIGGER set_gallery_photos_updated_at
BEFORE UPDATE ON public.gallery_photos
FOR EACH ROW
EXECUTE FUNCTION public.set_gallery_updated_at();

CREATE INDEX gallery_categories_active_sort_idx
  ON public.gallery_categories (is_active, sort_order);

CREATE INDEX gallery_photos_category_sort_idx
  ON public.gallery_photos (category_id, sort_order);

CREATE INDEX gallery_photos_publication_idx
  ON public.gallery_photos (is_published, is_featured, sort_order);

CREATE POLICY "Public can read active categories"
ON public.gallery_categories
FOR SELECT
TO anon
USING (is_active = true);

CREATE POLICY "Authenticated can read visible categories or admins read all"
ON public.gallery_categories
FOR SELECT
TO authenticated
USING (
  is_active = true
  OR public.has_role((select auth.uid()), 'admin')
);

CREATE POLICY "Admins can insert categories"
ON public.gallery_categories
FOR INSERT
TO authenticated
WITH CHECK (public.has_role((select auth.uid()), 'admin'));

CREATE POLICY "Admins can update categories"
ON public.gallery_categories
FOR UPDATE
TO authenticated
USING (public.has_role((select auth.uid()), 'admin'))
WITH CHECK (public.has_role((select auth.uid()), 'admin'));

CREATE POLICY "Admins can delete categories"
ON public.gallery_categories
FOR DELETE
TO authenticated
USING (public.has_role((select auth.uid()), 'admin'));

CREATE POLICY "Public can read published photos in active categories"
ON public.gallery_photos
FOR SELECT
TO anon
USING (
  is_published = true
  AND EXISTS (
    SELECT 1
    FROM public.gallery_categories c
    WHERE c.id = category_id
      AND c.is_active = true
  )
);

CREATE POLICY "Authenticated can read published photos or admins read all"
ON public.gallery_photos
FOR SELECT
TO authenticated
USING (
  public.has_role((select auth.uid()), 'admin')
  OR (
    is_published = true
    AND EXISTS (
      SELECT 1
      FROM public.gallery_categories c
      WHERE c.id = category_id
        AND c.is_active = true
    )
  )
);

CREATE POLICY "Admins can insert photos"
ON public.gallery_photos
FOR INSERT
TO authenticated
WITH CHECK (public.has_role((select auth.uid()), 'admin'));

CREATE POLICY "Admins can update photos"
ON public.gallery_photos
FOR UPDATE
TO authenticated
USING (public.has_role((select auth.uid()), 'admin'))
WITH CHECK (public.has_role((select auth.uid()), 'admin'));

CREATE POLICY "Admins can delete photos"
ON public.gallery_photos
FOR DELETE
TO authenticated
USING (public.has_role((select auth.uid()), 'admin'));

CREATE POLICY "Public can read published wedding photo files"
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

CREATE POLICY "Authenticated can read published files or admins read all"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'wedding-photos'
  AND (
    public.has_role((select auth.uid()), 'admin')
    OR EXISTS (
      SELECT 1
      FROM public.gallery_photos p
      JOIN public.gallery_categories c ON c.id = p.category_id
      WHERE p.storage_path = storage.objects.name
        AND p.is_published = true
        AND c.is_active = true
    )
  )
);

CREATE POLICY "Admins can upload wedding photo files"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'wedding-photos'
  AND public.has_role((select auth.uid()), 'admin')
);

CREATE POLICY "Admins can update wedding photo files"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'wedding-photos'
  AND public.has_role((select auth.uid()), 'admin')
)
WITH CHECK (
  bucket_id = 'wedding-photos'
  AND public.has_role((select auth.uid()), 'admin')
);

CREATE POLICY "Admins can delete wedding photo files"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'wedding-photos'
  AND public.has_role((select auth.uid()), 'admin')
);

INSERT INTO public.gallery_categories (name, slug, sort_order) VALUES
  ('Preparativos', 'preparativos', 1),
  ('Nikah', 'nikah', 2),
  ('Civíl', 'civil', 3),
  ('Jardim', 'jardim', 4),
  ('Salão', 'salao', 5);