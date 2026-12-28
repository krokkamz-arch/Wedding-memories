import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight, Heart, Sparkles } from "lucide-react";

import { GalleryCategoryCard } from "@/components/site/gallery-category-card";
import { PhotoPlaceholder } from "@/components/site/photo-placeholder";
import { SectionHeading } from "@/components/site/section-heading";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Button } from "@/components/ui/button";
import { galleryCategories, wedding } from "@/lib/wedding-content";

export function HomePage() {
  return (
    <div className="min-h-screen overflow-hidden bg-background text-foreground">
      <SiteHeader />
      <main>
        <section aria-labelledby="hero-title" className="relative">
          <div aria-hidden="true" className="hero-glow pointer-events-none absolute inset-0" />
          <div className="relative mx-auto grid max-w-[90rem] gap-10 px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-16 lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:px-14 lg:pb-28 lg:pt-20">
            <div className="relative z-10 animate-fade-up lg:py-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card/80 px-4 py-2 text-[0.62rem] font-bold uppercase tracking-[0.2em] text-primary">
                <Sparkles className="size-3.5" /> Um dia para guardar
              </div>
              <h1 id="hero-title" className="mt-8 font-display text-[clamp(4rem,9vw,8.6rem)] leading-[0.83] tracking-[-0.065em]">
                Juvenal<span className="block pl-[0.7em] italic text-primary">& Amina</span>
              </h1>
              <div className="mt-9 flex items-center gap-4">
                <span className="h-px w-12 bg-primary" />
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/65">{wedding.date}</p>
              </div>
              <p className="mt-7 max-w-lg text-base leading-8 text-muted-foreground sm:text-lg">
                Duas histórias que se encontram. Um dia vivido com amor. Memórias que merecem ser revisitadas, vezes sem conta.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Button asChild size="lg" className="h-12 rounded-full px-7 text-xs font-bold uppercase tracking-[0.14em] shadow-lg shadow-primary/15">
                  <Link to="/galeria" resetScroll>Entrar no álbum <ArrowUpRight className="ml-1 size-4" /></Link>
                </Button>
                <a href="#historia" className="inline-flex h-12 items-center gap-2 px-4 text-xs font-bold uppercase tracking-[0.14em] text-foreground/65 transition-colors hover:text-primary">
                  Descobrir <ArrowDown className="size-4" />
                </a>
              </div>
              <div className="mt-14 flex items-center gap-3 text-muted-foreground">
                <Heart className="size-4 fill-primary/15 text-primary" />
                <span className="text-[0.62rem] font-semibold uppercase tracking-[0.2em]">Com carinho, Juvenal & Amina</span>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[42rem] lg:pr-4">
              <div aria-hidden="true" className="absolute -right-4 -top-5 h-2/3 w-2/3 rounded-[2rem] bg-accent sm:-right-7 sm:-top-7" />
              <div className="relative rotate-[1.5deg] rounded-[1.5rem] bg-card p-3 shadow-[0_30px_90px_-35px_rgba(49,24,45,0.35)] sm:rounded-[2rem] sm:p-4">
                <PhotoPlaceholder label="Fotografia principal dos noivos" className="aspect-[4/4.6] rounded-[1rem] border-0 bg-muted sm:rounded-[1.4rem]" />
                <div className="absolute -bottom-5 -left-3 rounded-xl bg-primary px-5 py-4 text-primary-foreground shadow-xl sm:-left-8 sm:px-7 sm:py-5">
                  <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] opacity-70">A data que fica</p>
                  <p className="mt-1 font-display text-2xl">{wedding.compactDate}</p>
                </div>
              </div>
              <div aria-hidden="true" className="absolute -bottom-12 right-0 -z-10 h-36 w-36 rounded-full border border-primary/20" />
            </div>
          </div>
          <div className="mx-auto flex max-w-[90rem] items-center justify-between border-t border-border px-5 py-4 text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground sm:px-8 lg:px-14">
            <span>Wedding Memories</span><span>12 · 12 · 2026</span><span className="hidden sm:inline">Uma celebração, muitas memórias</span>
          </div>
        </section>

        <section id="historia" className="scroll-mt-20 bg-secondary text-secondary-foreground">
          <div className="mx-auto grid max-w-[90rem] gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24 lg:px-14">
            <div>
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.28em] text-secondary-foreground/55">01 / A nossa história</p>
              <h2 className="mt-7 max-w-md font-display text-5xl leading-[1.05] tracking-tight sm:text-6xl">O amor mora nos <span className="italic text-accent">detalhes.</span></h2>
            </div>
            <div className="border-l border-secondary-foreground/20 pl-6 sm:pl-12">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-accent">Uma história para contar</p>
              <div className="mt-6 space-y-5 font-display text-2xl leading-relaxed sm:text-3xl">
                <p>Há encontros que mudam a forma como vemos o mundo. E há dias que queremos guardar para sempre.</p>
                <p>Este álbum reúne os instantes, os sorrisos e as pessoas que fizeram parte da nossa celebração.</p>
              </div>
              <p className="mt-7 text-xs leading-6 text-secondary-foreground/50">Texto introdutório provisório — será substituído pela história real do casal.</p>
            </div>
          </div>
        </section>

        <section id="galeria" className="scroll-mt-20">
          <div className="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 sm:py-28 lg:px-14">
            <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
              <SectionHeading eyebrow="02 / O álbum" title="Cada momento tem o seu lugar." description="Percorra os capítulos da celebração e descubra a história através de cada momento." />
              <Button asChild variant="outline" className="w-fit rounded-full border-primary/30 px-6 text-primary hover:bg-primary hover:text-primary-foreground">
                <Link to="/galeria" resetScroll>Explorar todas <ArrowUpRight className="ml-1 size-4" /></Link>
              </Button>
            </div>
            <div className="mt-12 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-5">
              {galleryCategories.map((category, index) => (
                <GalleryCategoryCard key={category.title} {...category} className={index % 2 === 1 ? "lg:translate-y-8" : ""} />
              ))}
            </div>
            <p className="mt-16 text-xs leading-6 text-muted-foreground">Os espaços de imagem são provisórios e serão preenchidos apenas com fotografias reais do evento.</p>
          </div>
        </section>

        <section id="memorias" className="border-t border-border bg-accent/45">
          <div className="mx-auto grid max-w-[90rem] gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.7fr_1.3fr] lg:px-14">
            <div>
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.25em] text-primary">03 / Para recordar</p>
              <h2 className="mt-6 font-display text-5xl leading-[1.05] sm:text-6xl">Pequenos <span className="italic text-primary">instantes.</span><br />Grandes memórias.</h2>
              <p className="mt-6 max-w-sm text-sm leading-7 text-muted-foreground">Um arquivo visual da nossa celebração, feito para voltar a sentir cada momento.</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-[1.15fr_0.85fr] sm:items-center">
              <PhotoPlaceholder label="Um momento inesquecível" className="aspect-[4/5] rounded-2xl border-0 shadow-xl" />
              <div className="space-y-5 sm:pt-16">
                <PhotoPlaceholder label="Um sorriso partilhado" className="aspect-[5/4] rounded-2xl border-0" />
                <PhotoPlaceholder label="Uma promessa para sempre" className="aspect-[5/4] rounded-2xl border-0" />
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
