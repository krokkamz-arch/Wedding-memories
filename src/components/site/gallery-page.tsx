import { ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { GalleryCategoryCard } from "@/components/site/gallery-category-card";
import { SectionHeading } from "@/components/site/section-heading";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { galleryCategories } from "@/lib/wedding-content";

export function GalleryPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <section className="border-b border-border">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-foreground/60 transition-colors hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Voltar ao início
            </Link>
            <SectionHeading
              as="h1"
              className="mt-10"
              eyebrow="Galeria"
              title="O álbum, por momentos."
              description="Esta página apresenta a estrutura inicial da galeria. As fotografias reais serão adicionadas numa fase posterior, sem comprometer a organização editorial."
            />
          </div>
        </section>
        <section>
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
            <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {galleryCategories.map((category) => (
                <GalleryCategoryCard key={category.title} {...category} />
              ))}
            </div>
            <div className="mt-14 border border-border bg-card p-6 sm:p-8">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-primary">
                Estrutura da Fase 1
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-foreground/60">
                Não existem ainda fotografias, filtros, carregamentos ou downloads. Os cinco espaços
                acima preparam a futura organização do álbum e identificam claramente onde as
                imagens reais serão colocadas.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
