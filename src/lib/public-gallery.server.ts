import { supabaseAdmin, supabasePublic } from "@/integrations/supabase/client.server";

const SIGNED_URL_SECONDS = 60 * 60;

export type PublicPhoto = {
  id: string;
  category_id: string;
  title: string | null;
  description: string | null;
  previewUrl: string;
};

export type PublicGallery = {
  categoryIds: Record<string, string>;
  photos: PublicPhoto[];
  failed: "categories" | "photos" | null;
};

// Visitors have no direct access to the private photo files. Rows are read as an anonymous visitor,
// so RLS decides what is public; the privileged client only signs the files of those rows.
export async function loadPublicGallery(): Promise<PublicGallery> {
  const { data: categories, error: categoriesError } = await supabasePublic
    .from("gallery_categories")
    .select("id, name")
    .eq("is_active", true);

  if (categoriesError) {
    console.error("[gallery] categories", categoriesError.message);
    return { categoryIds: {}, photos: [], failed: "categories" };
  }

  const categoryIds = Object.fromEntries(categories.map((category) => [category.name, category.id]));

  const { data: rows, error: photosError } = await supabasePublic
    .from("gallery_photos")
    .select("id, category_id, title, description, storage_path")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (photosError) {
    console.error("[gallery] photos", photosError.message);
    return { categoryIds, photos: [], failed: "photos" };
  }

  const activeIds = new Set(categories.map((category) => category.id));
  const visibleRows = rows.filter((row) => activeIds.has(row.category_id));
  if (visibleRows.length === 0) return { categoryIds, photos: [], failed: null };

  const { data: signed, error: signError } = await supabaseAdmin.storage
    .from("wedding-photos")
    .createSignedUrls(
      visibleRows.map((row) => row.storage_path),
      SIGNED_URL_SECONDS,
    );

  if (signError) {
    console.error("[gallery] signed urls", signError.message);
    return { categoryIds, photos: [], failed: "photos" };
  }

  const urlByPath = new Map(signed.map((item) => [item.path, item.signedUrl]));
  const photos = visibleRows.flatMap(({ storage_path, ...photo }) => {
    const previewUrl = urlByPath.get(storage_path);
    return previewUrl ? [{ ...photo, previewUrl }] : [];
  });

  return { categoryIds, photos, failed: null };
}
