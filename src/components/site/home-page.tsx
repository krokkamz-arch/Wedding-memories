import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowUpRight, Heart, Sparkles } from "lucide-react";

import coverPhoto from "@/assets/juvenal-amina-capa.jpg.asset.json";
import { GalleryCategoryCard } from "@/components/site/gallery-category-card";
import { PhotoPlaceholder } from "@/components/site/photo-placeholder";
import { SectionHeading } from "@/components/site/section-heading";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { galleryCategories, wedding } from "@/lib/wedding-content";

export function HomePage() {
  const navigate = useNavigate();
  const [categoryCovers, setCategoryCovers] = useState<Record<string, { url: string; count: number }>>({});

  useEffect(() => {
    let cancelled = false;
    async function loadFeaturedCovers() {
      const { data: categories, error: categoriesError } = await supabase
        .from("gallery_categories")
        .select("id, name")
        .eq("is_active", true);
      if (categoriesError || !categories?.length) return;

      const categoryIds = new Set(categories.map((category) => category.id));
      const { data: publishedPhotos, error: photosError } = await supabase
        .from("gallery_photos")
        .select("category_id, storage_path, sort_order")
        .eq("is_published", true)
        .order("sort_order", { ascending: true });
      if (photosError || !publishedPhotos) return;

      const visiblePhotos = publishedPhotos.filter((photo) => categoryIds.has(photo.category_id));
      const grouped = new Map<string, typeof visiblePhotos>();
      for (const photo of visiblePhotos) {
        const current = grouped.get(photo.category_id) ?? [];
        current.push(photo);
        grouped.set(photo.category_id, current);
      }

      const covers = await Promise.all(categories.map(async (category) => {
        const categoryPhotos = grouped.get(category.id) ?? [];
        const firstPhoto = categoryPhotos[0];
        if (!firstPhoto) return [category.name, { url: "", count: 0 }] as const;
        const { data: signed, error: signedError } = await supabase.storage
          .from("wedding-photos")
          .createSignedUrl(firstPhoto.storage_path, 60 * 60);
        return [category.name, { url: signedError ? "" : signed?.signedUrl ?? "", count: categoryPhotos.length }] as const;
      }));

      if (!cancelled) setCategoryCovers(Object.fromEntries(covers));
    }

    void loadFeaturedCovers();
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="min-h-screen overflow-hidden bg-background text-foreground">
      <SiteHeader />
      <main>
        <section
          aria-labelledby="hero-title"
          className="relative isolate flex min-h-[min(54rem,calc(100svh-5.5rem))] overflow-hidden bg-secondary text-secondary-foreground"
        >
          <img
            src={coverPhoto.url}
            alt="Juvenal e Amina juntos no jardim no dia do casamento"
            width={1216}
            height={1824}
            fetchPriority="high"
            className="cinematic-image absolute inset-0 h-full w-full object-cover object-[center_43%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,19,15,0.08)_0%,rgba(10,19,15,0.05)_34%,rgba(10,19,15,0.48)_62%,rgba(10,19,15,0.9)_100%)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,19,15,0.28)_0%,transparent_72%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.13] [background-image:radial-gradient(rgba(255,255,255,0.8)_0.55px,transparent_0.55px)] [background-size:5px_5px]"
          />

          <div className="relative mx-auto flex w-full max-w-[100rem] flex-1 flex-col justify-between px-6 pb-9 pt-7 sm:px-10 sm:pb-12 sm:pt-10 lg:px-16 lg:pb-16 lg:pt-12">
            <div className="flex items-start justify-between gap-4">
              <div className="inline-flex items-center gap-3 text-[0.56rem] font-semibold uppercase tracking-[0.24em] text-white/85 sm:text-[0.62rem]">
                <span className="h-px w-7 bg-white/75 sm:w-10" />
                Wedding Memories
              </div>
              <span className="hidden text-right text-[0.58rem] font-medium uppercase tracking-[0.2em] text-white/75 sm:block">
                Uma celebração
                <br />
                para sempre
              </span>
            </div>

            <div className="animate-fade-up max-w-4xl pb-2 sm:pb-4">
              <h1
                id="hero-title"
                className="max-w-[11ch] font-display text-[clamp(3.7rem,14vw,9.6rem)] leading-[0.78] tracking-[-0.075em] text-white drop-shadow-[0_3px_24px_rgba(0,0,0,0.22)]"
              >
                Juvenal
                <span className="mt-2 block pl-[0.34em] font-display italic font-normal text-white/90 sm:mt-3">
                  & Amina
                </span>
              </h1>
              <div className="mt-7 flex flex-col gap-5 sm:mt-9 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-md">
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-white/75 sm:text-xs sm:tracking-[0.25em]">
                    {wedding.date}
                  </p>
                  <p className="mt-3 max-w-sm font-display text-lg leading-snug text-white/90 sm:text-xl">
                    Um dia. Duas histórias. Memórias para toda a vida.
                  </p>
                </div>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="h-12 w-fit rounded-full border-white/65 bg-white/10 px-6 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-white shadow-none backdrop-blur-md hover:border-white hover:bg-white hover:text-primary sm:h-14 sm:px-8 sm:text-xs"
                >
                  <Link to="/galeria" resetScroll>
                    Explorar o álbum <ArrowUpRight aria-hidden="true" className="ml-2 size-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          <div aria-hidden="true" className="absolute bottom-0 right-6 hidden h-24 w-px bg-gradient-to-b from-white/0 via-white/60 to-white/0 sm:right-10 sm:block lg:right-16" />
        </section>

        <div aria-label="Juvenal e Amina, 12 de Dezembro de 2026" className="overflow-hidden border-y border-accent/15 bg-primary py-4 text-primary-foreground">
          <div aria-hidden="true" className="editorial-marquee-track">
            {Array.from({ length: 4 }, (_, index) => (
              <span key={index} className="flex shrink-0 items-center gap-7 px-5 font-display text-lg italic tracking-wide sm:gap-10 sm:px-8 sm:text-xl">
                Juvenal & Amina <span className="text-accent">✳</span> 12 de Dezembro de 2026 <span className="text-accent">✳</span> Um dia para sempre
              </span>
            ))}
          </div>
        </div>

        <section id="historia" className="motion-reveal scroll-mt-20 bg-secondary text-secondary-foreground">
          <div className="mx-auto grid max-w-[90rem] gap-8 px-5 py-16 sm:gap-12 sm:px-8 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24 lg:px-14 lg:py-28">
            <div>
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.25em] text-secondary-foreground/55 sm:text-[0.62rem] sm:tracking-[0.28em]">
                01 / A nossa história
              </p>
              <h2 className="mt-5 max-w-md font-display text-[clamp(2.7rem,8vw,4.5rem)] leading-[1.02] tracking-[-0.035em]">
                O amor mora nos <span className="italic text-accent">detalhes.</span>
              </h2>
            </div>
            <div className="border-t border-secondary-foreground/20 pt-6 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0 lg:pl-12">
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.19em] text-accent sm:text-[0.62rem] sm:tracking-[0.2em]">
                Uma história para contar
              </p>
              <div className="mt-5 max-w-2xl space-y-4 font-display text-[1.2rem] leading-[1.55] sm:mt-6 sm:space-y-5 sm:text-2xl sm:leading-relaxed lg:text-[1.8rem]">
                <p>Há encontros que mudam a forma como vemos o mundo. E há dias que queremos guardar para sempre.</p>
                <p>Este álbum reúne os instantes, os sorrisos e as pessoas que fizeram parte da nossa celebração.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="galeria" className="motion-reveal scroll-mt-20">
          <div className="mx-auto max-w-[90rem] px-5 py-16 sm:px-8 sm:py-24 lg:px-14 lg:py-28">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <SectionHeading
                eyebrow="02 / O álbum"
                title="Cada momento tem o seu lugar."
                description="Percorra os capítulos da celebração e descubra a história através de cada momento."
              />
              <Button asChild variant="outline" className="w-fit rounded-full border-primary/30 px-6 text-primary hover:bg-primary hover:text-primary-foreground">
                <Link to="/galeria" resetScroll>
                  Explorar todas <ArrowUpRight aria-hidden="true" className="ml-1 size-4" />
                </Link>
              </Button>
            </div>
            <div className="mt-9 grid gap-x-5 gap-y-9 sm:mt-12 sm:grid-cols-2 sm:gap-y-12 lg:grid-cols-5">
              {galleryCategories.map((category, index) => (
                <GalleryCategoryCard
                  key={category.title}
                  {...category}
                  coverUrl={categoryCovers[category.title]?.url}
                  photoCount={categoryCovers[category.title]?.count ?? 0}
                  onSelect={() => navigate({ to: "/galeria" })}
                  className={index % 2 === 1 ? "lg:translate-y-8" : ""}
                />
              ))}
            </div>
          </div>
        </section>

        <section id="memorias" className="motion-reveal border-t border-border bg-accent/35">
          <div className="mx-auto grid max-w-[90rem] gap-9 px-5 py-16 sm:gap-12 sm:px-8 sm:py-24 lg:grid-cols-[0.7fr_1.3fr] lg:px-14 lg:py-28">
            <div>
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.23em] text-primary sm:text-[0.62rem] sm:tracking-[0.25em]">
                03 / Para recordar
              </p>
              <h2 className="mt-5 font-display text-[clamp(2.7rem,8vw,4.5rem)] leading-[1.02]">
                Pequenos <span className="italic text-primary">instantes.</span>
                <br />Grandes memórias.
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">
                Um arquivo visual da nossa celebração, feito para voltar a sentir cada momento.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-[1.15fr_0.85fr] sm:items-center sm:gap-5">
              <PhotoPlaceholder label="Um momento inesquecível" className="aspect-[4/4.5] rounded-xl border-0 shadow-xl sm:rounded-2xl" />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-1 sm:gap-5 sm:pt-16">
                <PhotoPlaceholder label="Um sorriso partilhado" className="aspect-[4/5] rounded-xl border-0 sm:aspect-[5/4] sm:rounded-2xl" />
                <PhotoPlaceholder label="Uma promessa para sempre" className="aspect-[4/5] rounded-xl border-0 sm:aspect-[5/4] sm:rounded-2xl" />
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
