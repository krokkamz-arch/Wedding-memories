import { ArrowLeft, ArrowUpRight, Images } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { GalleryCategoryCard } from "@/components/site/gallery-category-card";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { galleryCategories, wedding } from "@/lib/wedding-content";

const cardLayouts = [
  "sm:col-span-1 lg:col-span-2",
  "sm:col-span-1 lg:col-span-1 lg:mt-16",
  "sm:col-span-1 lg:col-span-2",
  "sm:col-span-1 lg:col-span-1 lg:mt-16",
  "sm:col-span-2 lg:col-span-2",
];

export function GalleryPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden border-b border-border">
          <div aria-hidden="true" className="hero-glow pointer-events-none absolute inset-0" />
          <div className="relative mx-auto max-w-[90rem] px-5 pb-12 pt-8 sm:px-8 sm:pb-20 sm:pt-12 lg:px-14 lg:pb-24 lg:pt-16">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft aria-hidden="true" className="size-3.5" />
              Voltar ao início
            </Link>
            <div className="mt-12 grid gap-8 md:mt-16 md:grid-cols-[1fr_auto] md:items-end">
              <div className="max-w-3xl">
                <p className="text-[0.6rem] font-bold uppercase tracking-[0.24em] text-primary sm:text-xs">
                  O arquivo da celebração · 12.12.2026
                </p>
                <h1 className="mt-5 font-display text-[clamp(3rem,10vw,6.8rem)] leading-[0.92] tracking-[-0.055em]">
                  O álbum, <span className="italic text-primary">por momentos.</span>
                </h1>
                <p className="mt-5 max-w-xl text-sm leading-7 text-muted-foreground sm:mt-7 sm:text-base sm:leading-8">
                  Cada capítulo representa uma parte diferente do nosso dia. As fotografias serão organizadas aqui para tornar cada memória fácil de encontrar.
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

        <section aria-label="Capítulos do álbum">
          <div className="mx-auto max-w-[90rem] px-5 py-12 sm:px-8 sm:py-20 lg:px-14 lg:py-24">
            <div className="mb-8 flex items-center justify-between gap-4 border-b border-border pb-4">
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.2em] text-muted-foreground sm:text-[0.65rem]">
                Percorrer a celebração
              </p>
              <p className="text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-primary sm:text-[0.65rem]">
                {wedding.compactDate}
              </p>
            </div>
            <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-14 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-16">
              {galleryCategories.map((category, index) => (
                <GalleryCategoryCard
                  key={category.title}
                  {...category}
                  tone={index}
                  className={cardLayouts[index]}
                />
              ))}
            </div>
            <div className="mt-14 flex flex-col gap-4 border-t border-border pt-6 sm:mt-20 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-lg text-xs leading-6 text-muted-foreground sm:text-sm">
                As fotografias serão organizadas nestes capítulos para que cada momento seja fácil de encontrar e recordar.
              </p>
              <Link
                to="/"
                className="inline-flex w-fit items-center gap-2 text-[0.6rem] font-bold uppercase tracking-[0.17em] text-primary transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                Voltar à história <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
