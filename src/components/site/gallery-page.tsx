import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, Images, LoaderCircle, Sparkles, X, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { GalleryCategoryCard } from "@/components/site/gallery-category-card";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { supabase } from "@/integrations/supabase/client";
import { galleryCategories, wedding } from "@/lib/wedding-content";

const cardLayouts = [
  "sm:col-span-1 lg:col-span-2",
  "sm:col-span-1 lg:col-span-1 lg:mt-16",
  "sm:col-span-1 lg:col-span-2",
  "sm:col-span-1 lg:col-span-1 lg:mt-16",
  "sm:col-span-2 lg:col-span-2",
];

type PublicPhoto = {
  id: string;
  category_id: string;
  title: string | null;
  description: string | null;
  storage_path: string;
  previewUrl: string;
};

export function GalleryPage() {
  const [activeChapter, setActiveChapter] = useState<string | null>(null);
  const [photos, setPhotos] = useState<PublicPhoto[]>([]);
  const [categoryIds, setCategoryIds] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadPublicGallery() {
      setIsLoading(true);
      setLoadError("");

      const { data: categories, error: categoriesError } = await supabase
        .from("gallery_categories")
        .select("id, name, is_active")
        .eq("is_active", true);

      if (categoriesError) {
        if (!cancelled) {
          setLoadError("Não foi possível carregar os capítulos neste momento.");
          setIsLoading(false);
        }
        return;
      }

      const activeCategories = categories ?? [];
      const ids = Object.fromEntries(activeCategories.map((category) => [category.name, category.id]));

      const { data: publishedPhotos, error: photosError } = await supabase
        .from("gallery_photos")
        .select("id, category_id, title, description, storage_path")
        .eq("is_published", true)
        .order("sort_order", { ascending: true });

      if (photosError) {
        if (!cancelled) {
          setCategoryIds(ids);
          setLoadError("Não foi possível carregar as fotografias neste momento.");
          setIsLoading(false);
        }
        return;
      }

      const visibleCategoryIds = new Set(activeCategories.map((category) => category.id));
      const photoRows = (publishedPhotos ?? []).filter((photo) => visibleCategoryIds.has(photo.category_id));
      const withUrls = await Promise.all(photoRows.map(async (photo) => {
        const { data } = await supabase.storage
          .from("wedding-photos")
          .createSignedUrl(photo.storage_path, 60 * 60);
        return { ...photo, previewUrl: data?.signedUrl ?? "" };
      }));

      if (!cancelled) {
        setCategoryIds(ids);
        setPhotos(withUrls.filter((photo) => photo.previewUrl));
        setIsLoading(false);
      }
    }

    void loadPublicGallery();
    return () => { cancelled = true; };
  }, []);

  const selectedChapter = galleryCategories.find((category) => category.title === activeChapter);
  const selectedCategoryId = selectedChapter ? categoryIds[selectedChapter.title] : undefined;
  const chapterPhotos = selectedCategoryId ? photos.filter((photo) => photo.category_id === selectedCategoryId) : [];
  const lightboxPhoto = lightboxIndex !== null ? chapterPhotos[lightboxIndex] : undefined;

  function moveLightbox(direction: -1 | 1) {
    if (!chapterPhotos.length || lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex + direction + chapterPhotos.length) % chapterPhotos.length);
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden border-b border-border bg-secondary text-secondary-foreground">
          <div aria-hidden="true" className="hero-glow pointer-events-none absolute inset-0" />
          <div className="relative mx-auto max-w-[90rem] px-5 pb-12 pt-8 sm:px-8 sm:pb-20 sm:pt-12 lg:px-14 lg:pb-24 lg:pt-16">
            <Link to="/" className="inline-flex items-center gap-2 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-secondary-foreground/65 transition-colors hover:text-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
              <ArrowLeft aria-hidden="true" className="size-3.5" /> Voltar ao início
            </Link>
            <div className="mt-12 grid gap-8 md:mt-16 md:grid-cols-[1fr_auto] md:items-end">
              <div className="max-w-3xl">
                <p className="text-[0.6rem] font-bold uppercase tracking-[0.24em] text-accent sm:text-xs">O arquivo da celebração · 12.12.2026</p>
                <h1 className="mt-5 font-display text-[clamp(3rem,10vw,6.8rem)] leading-[0.92] tracking-[-0.055em]">
                  O álbum, <span className="italic text-accent">por momentos.</span>
                </h1>
                <p className="mt-5 max-w-xl text-sm leading-7 text-secondary-foreground/70 sm:mt-7 sm:text-base sm:leading-8">
                  Cada capítulo representa uma parte diferente do nosso dia. Escolha um momento para conhecer o seu espaço no álbum.
                </p>
              </div>
              <div className="flex items-center gap-3 border-t border-border pt-4 md:min-w-44 md:border-l md:border-t-0 md:pl-5 md:pt-0">
                <Images aria-hidden="true" className="size-5 text-primary" strokeWidth={1.5} />
                <div>
                  <p className="text-[0.55rem] font-bold uppercase tracking-[0.17em] text-muted-foreground">Cinco capítulos</p>
                  <p className="mt-0.5 font-display text-xl">Uma história</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section aria-label="Capítulos do álbum" className="motion-reveal">
          <div className="mx-auto max-w-[90rem] px-5 py-12 sm:px-8 sm:py-20 lg:px-14 lg:py-24">
            <div className="mb-8 flex items-center justify-between gap-4 border-b border-border pb-4">
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.2em] text-muted-foreground sm:text-[0.65rem]">Percorrer a celebração</p>
              <p className="text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-primary sm:text-[0.65rem]">{wedding.compactDate}</p>
            </div>

            {loadError && <p role="alert" className="mb-6 border-l-2 border-destructive bg-destructive/5 px-4 py-3 text-sm text-destructive">{loadError}</p>}

            <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-14 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-16">
              {galleryCategories.map((category, index) => {
                const categoryId = categoryIds[category.title];
                const categoryPhotos = categoryId ? photos.filter((photo) => photo.category_id === categoryId) : [];
                return (
                  <div key={category.title} className={cardLayouts[index]}>
                    <GalleryCategoryCard
                      {...category}
                      tone={index}
                      coverUrl={categoryPhotos[0]?.previewUrl ?? ""}
                      photoCount={categoryPhotos.length}
                      selected={activeChapter === category.title}
                      onSelect={() => { setActiveChapter((current) => current === category.title ? null : category.title); setLightboxIndex(null); }}
                    />
                  </div>
                );
              })}
            </div>

            {selectedChapter ? (
              <section aria-live="polite" className="chapter-panel-enter mt-12 overflow-hidden rounded-2xl border border-primary/20 bg-card shadow-[0_24px_70px_-46px_rgba(20,35,27,0.5)] sm:mt-16">
                <div className="grid gap-5 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
                  <div>
                    <p className="text-[0.58rem] font-bold uppercase tracking-[0.2em] text-primary">Capítulo {selectedChapter.number}</p>
                    <h2 className="mt-2 font-display text-3xl tracking-tight sm:text-4xl">{selectedChapter.title}</h2>
                    <p className="mt-2 max-w-xl text-sm leading-7 text-muted-foreground">{selectedChapter.description}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {isLoading ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin text-primary" /> : <Images aria-hidden="true" className="size-4 text-primary" />}
                    {isLoading ? "A carregar fotografias" : `${chapterPhotos.length} fotografia(s)`}
                  </div>
                </div>
                <div className="border-t border-border bg-muted/50 p-5 sm:p-8">
                  {isLoading ? (
                    <div className="flex min-h-32 items-center justify-center"><LoaderCircle className="size-6 animate-spin text-primary" /></div>
                  ) : chapterPhotos.length ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                      {chapterPhotos.map((photo, index) => (
                        <button key={photo.id} type="button" onClick={() => setLightboxIndex(index)} className="group relative aspect-[4/5] overflow-hidden rounded-lg bg-muted text-left focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
                          <img src={photo.previewUrl} alt={photo.title || selectedChapter.title} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                          {photo.title && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-3 pt-8 text-left text-xs font-medium text-white">{photo.title}</span>}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex min-h-44 flex-col items-center justify-center px-5 text-center">
                      <Sparkles aria-hidden="true" className="size-6 text-primary/70" />
                      <p className="mt-3 font-display text-xl">As memórias deste capítulo estão a caminho.</p>
                      <p className="mt-2 max-w-md text-xs leading-6 text-muted-foreground">As fotografias serão apresentadas aqui assim que forem publicadas pela administração.</p>
                    </div>
                  )}
                </div>
              </section>
            ) : (
              <div className="mt-12 flex items-start gap-3 border-t border-border pt-6 sm:mt-16">
                <Sparkles aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                <p className="max-w-xl text-xs leading-6 text-muted-foreground sm:text-sm">
                  Selecciona um dos capítulos para ver as fotografias publicadas. As imagens são adicionadas e geridas na área de administração.
                </p>
              </div>
            )}
            <div className="mt-14 flex flex-col gap-4 border-t border-border pt-6 sm:mt-20 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-lg text-xs leading-6 text-muted-foreground sm:text-sm">Cinco momentos, uma celebração para recordar e partilhar.</p>
              <Link to="/" className="inline-flex w-fit items-center gap-2 text-[0.6rem] font-bold uppercase tracking-[0.17em] text-primary transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
                Voltar à história <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      {lightboxPhoto && (
        <div role="dialog" aria-modal="true" aria-label="Visualização da fotografia" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4" onKeyDown={(event) => { if (event.key === "Escape") setLightboxIndex(null); if (event.key === "ArrowLeft") moveLightbox(-1); if (event.key === "ArrowRight") moveLightbox(1); }}>
          <button type="button" onClick={() => setLightboxIndex(null)} aria-label="Fechar fotografia" className="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"><X className="size-5" /></button>
          {chapterPhotos.length > 1 && <button type="button" onClick={() => moveLightbox(-1)} aria-label="Fotografia anterior" className="absolute left-3 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 sm:left-6"><ChevronLeft className="size-6" /></button>}
          <figure className="flex max-h-full max-w-6xl flex-col items-center">
            <img src={lightboxPhoto.previewUrl} alt={lightboxPhoto.title || selectedChapter?.title || "Fotografia do casamento"} className="max-h-[82vh] max-w-full object-contain" />
            {lightboxPhoto.title && <figcaption className="mt-4 text-center text-sm text-white/80">{lightboxPhoto.title}</figcaption>}
          </figure>
          {chapterPhotos.length > 1 && <button type="button" onClick={() => moveLightbox(1)} aria-label="Fotografia seguinte" className="absolute right-3 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 sm:right-6"><ChevronRight className="size-6" /></button>}
        </div>
      )}
      <SiteFooter />
    </div>
  );
}
