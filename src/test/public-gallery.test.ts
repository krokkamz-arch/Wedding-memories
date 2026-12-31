import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  tables: {} as Record<string, Record<string, unknown>[]>,
  createSignedUrls: vi.fn(),
}));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabasePublic: {
    from: (table: string) => {
      let rows = mocks.tables[table] ?? [];
      const query = {
        select: () => query,
        order: () => query,
        eq: (column: string, value: unknown) => {
          rows = rows.filter((row) => row[column] === value);
          return query;
        },
        then: (resolve: (result: unknown) => void) => resolve({ data: rows, error: null }),
      };
      return query;
    },
  },
  supabaseAdmin: { storage: { from: () => ({ createSignedUrls: mocks.createSignedUrls }) } },
}));

import { loadPublicGallery } from "@/lib/public-gallery.server";

const photo = (id: string, category_id: string, is_published: boolean) => ({
  id,
  category_id,
  is_published,
  title: null,
  description: null,
  storage_path: `${id}.jpg`,
});

describe("public gallery", () => {
  beforeEach(() => {
    mocks.tables = {
      gallery_categories: [
        { id: "active", name: "Nikah", is_active: true },
        { id: "hidden", name: "Oculto", is_active: false },
      ],
      gallery_photos: [
        photo("public", "active", true),
        photo("draft", "active", false),
        photo("hidden-chapter", "hidden", true),
      ],
    };
    mocks.createSignedUrls.mockReset();
    mocks.createSignedUrls.mockImplementation(async (paths: string[]) => ({
      data: paths.map((path) => ({ path, signedUrl: `https://files.test/${path}`, error: null })),
      error: null,
    }));
  });

  it("signs only published photos in active chapters", async () => {
    const gallery = await loadPublicGallery();

    expect(mocks.createSignedUrls.mock.calls.map(([paths]) => paths)).toEqual([["public.jpg"]]);
    expect(gallery.photos.map(({ id }) => id)).toEqual(["public"]);
  });
});
