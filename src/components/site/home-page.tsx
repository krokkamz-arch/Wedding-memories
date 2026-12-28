import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Image as ImageIcon, PenLine } from "lucide-react";

import { GalleryCategoryCard } from "@/components/site/gallery-category-card";
import { PhotoPlaceholder } from "@/components/site/photo-placeholder";
import { SectionHeading } from "@/components/site/section-heading";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Button } from "@/components/ui/button";
import { featuredMemories, galleryCategories, wedding } from "@/lib/wedding-content";

export function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <section
          aria-labelledby="hero-title"
          className="relative overflow-hidden border-b border-border"
        >
          <div aria-hidden="true" className="hero-glow absolute inset-0" />
          <div className="relative mx-auto grid max-w-7xl gap-16 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-12 lg:py-28">
            <div className="max-w-2xl animate-fade-up">
              <div className="flex items-center gap-3 text-primary">
                <span aria-hidden="true" className="h-px w-10 bg-primary" />
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em]">
                  O nosso dia, para sempre
                </p>
              </div>
              <h1
                id="hero-title"
                className="mt-7 font-display text-[clamp(3.5rem,9vw,7.5rem)] leading-[0.94] tracking-[-0.045em]"
              >
                <span className="block">Juvenal</span>
                <span className="block">
                  <span className="italic text-primary">&</span> Amina
                </span>
              </h1>
              <p className="mt-7 text-sm font-medium uppercase tracking-[0.24em] text-foreground/75">
                {wedding.date}
              </p>
              <p className="mt-6 max-w-xl text-base leading-8 text-foreground/65 sm:text-lg">
                Bem-vindos ao nosso álbum. Um lugar para guardar, com calma e carinho, os momentos,
                os gestos e as pessoas que fazem parte da nossa história.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  asChild
                  size="lg"
                  className="h-12 rounded-full px-7 text-xs font-semibold uppercase tracking-[0.18em]"
                >
                  <a href="#galeria">
                    Explorar galeria
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </a>
                </Button>
                <Button
                  asChild
                  variant="ghost"
                  size="lg"
                  className="h-12 rounded-full px-6 text-xs font-semibold uppercase tracking-[0.18em] text-foreground/70 hover:bg-muted hover:text-foreground"
                >
                  <a href="#historia">A nossa história</a>
                </Button>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[26rem] lg:max-w-none">
              <div
                aria-hidden="true"
                className="absolute -inset-4 border border-primary/20 sm:-inset-6"
              />
              <PhotoPlaceholder label="Fotografia principal" className="aspect-[4/5] shadow-2xl" />
              <div className="absolute -bottom-6 left-4 border border-primary/30 bg-background px-5 py-4 sm:-left-6">
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-foreground/50">
                  A nossa data
                </p>
                <p className="mt-1 font-display text-xl text-primary">{wedding.compactDate}</p>
              </div>
            </div>
          </div>
        </section>

        <section id="historia" className="scroll-mt-20 bg-secondary text-secondary-foreground">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-12">
            <SectionHeading
              tone="light"
              eyebrow="A nossa história"
              title={
                <>
                  Um capítulo
                  <br className="hidden sm:block" /> escrito a dois.
                </>
              }
              description="Uma introdução ao álbum e à celebração de Juvenal e Amina, com espaço para a história que só vocês podem contar."
            />
            <div className="border-l border-secondary-foreground/15 pl-6 sm:pl-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-secondary-foreground/15 px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-bronze-ink">
                <PenLine aria-hidden="true" className="size-3.5" />
                Texto de exemplo · editável
              </div>
              <div className="mt-7 space-y-5 font-display text-2xl leading-relaxed sm:text-3xl">
                <p>
                  Há encontros que começam de forma simples e, sem pressa, se tornam casa. Este é o
                  nosso convite para percorrer connosco os instantes que queremos guardar: um olhar,
                  um abraço, uma promessa.
                </p>
                <p>
                  Que cada página deste álbum nos devolva à emoção do dia e às pessoas que
                  escolheram celebrar connosco.
                </p>
              </div>
              <p className="mt-8 text-xs leading-6 text-secondary-foreground/55">
                Nota de edição: este texto é provisório e deve ser substituído pela história real do
                casal antes da publicação.
              </p>
            </div>
          </div>
        </section>

        <section id="galeria" className="scroll-mt-20 bg-background">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
            <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <SectionHeading
                eyebrow="A galeria"
                title="Cinco momentos, uma mesma história."
                description="Uma prévia das categorias que vão organizar as fotografias do casamento. Os espaços visuais são neutros e aguardam imagens reais."
              />
              <Button
                asChild
                variant="outline"
                className="w-fit rounded-full border-foreground/20 bg-transparent px-5 text-foreground hover:bg-foreground hover:text-background"
              >
                <Link to="/galeria" resetScroll>
                  Ver galeria
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
              </Button>
            </div>
            <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-5">
              {galleryCategories.map((category, index) => (
                <GalleryCategoryCard
                  key={category.title}
                  {...category}
                  className={
                    index === galleryCategories.length - 1 ? "sm:col-span-2 lg:col-span-1" : ""
                  }
                />
              ))}
            </div>
            <p className="mt-10 text-xs leading-6 text-foreground/45">
              Fase 1: não são apresentadas fotografias reais nem funcionalidades de carregamento.
              Cada cartão representa apenas um espaço de composição.
            </p>
          </div>
        </section>

        <section id="memorias" className="scroll-mt-20 border-t border-border bg-background">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
            <SectionHeading
              eyebrow="Memórias em destaque"
              title="Os instantes que vamos querer rever."
              description="Três espaços editoriais para futuras imagens em destaque, pensados para dar ritmo e emoção ao álbum."
            />
            <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-6">
              {featuredMemories.map((memory, index) => (
                <article key={memory.title} className={index === 1 ? "md:mt-10" : ""}>
                  <PhotoPlaceholder label={memory.title} className="aspect-[4/5]" />
                  <div className="mt-5">
                    <p className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-primary">
                      {memory.number}
                    </p>
                    <h3 className="mt-2 font-display text-2xl text-foreground">{memory.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-foreground/60">
                      {memory.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-10 flex items-start gap-3 border-t border-border pt-6 text-xs leading-6 text-foreground/45">
              <ImageIcon aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
              <p>
                Pré-visualizações neutras: não representam fotografias do evento. As imagens reais
                serão adicionadas apenas quando forem fornecidas.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
