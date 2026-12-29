import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Heart, Sparkles } from "lucide-react";

import coverPhoto from "@/assets/juvenal-amina-capa.jpg.asset.json";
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
          <div className="relative mx-auto grid max-w-[90rem] gap-8 px-5 pb-12 pt-9 sm:gap-12 sm:px-8 sm:pb-20 sm:pt-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-14 lg:px-14 lg:pb-24 lg:pt-16">
            <div className="relative z-10 animate-fade-up lg:py-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/75 px-3.5 py-2 text-[0.58rem] font-bold uppercase tracking-[0.19em] text-primary sm:px-4 sm:text-[0.62rem]">
                <Sparkles aria-hidden="true" className="size-3.5" />
                Um dia para guardar
              </div>
              <h1
                id="hero-title"
                className="mt-6 max-w-[12ch] font-display text-[clamp(3.55rem,13vw,7.8rem)] leading-[0.86] tracking-[-0.07em] sm:mt-8"
              >
                Juvenal
                <span className="block pl-[0.42em] italic text-primary">& Amina</span>
              </h1>
              <div className="mt-6 flex items-center gap-3 sm:mt-8 sm:gap-4">
                <span aria-hidden="true" className="h-px w-9 bg-primary sm:w-12" />
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.19em] text-foreground/65 sm:text-xs sm:tracking-[0.24em]">
                  {wedding.date}
                </p>
              </div>
              <p className="mt-5 max-w-md text-[0.95rem] leading-7 text-muted-foreground sm:mt-7 sm:text-lg sm:leading-8">
                Duas histórias que se encontram. Um dia vivido com amor. Memórias para revisitar, vezes sem conta.
              </p>
              <div className="mt-6 sm:mt-9">
                <Button
                  asChild
                  size="lg"
                  className="h-12 rounded-full px-6 text-[0.65rem] font-bold uppercase tracking-[0.13em] shadow-lg shadow-primary/15 sm:h-14 sm:px-8 sm:text-xs"
                >
                  <Link to="/galeria" resetScroll>
                    Entrar no álbum <ArrowUpRight aria-hidden="true" className="ml-1 size-4" />
                  </Link>
                </Button>
              </div>
              <div className="mt-7 hidden items-center gap-3 text-muted-foreground sm:mt-12 sm:flex">
                <Heart aria-hidden="true" className="size-4 fill-primary/15 text-primary" />
                <span className="text-[0.6rem] font-semibold uppercase tracking-[0.2em]">
                  Com carinho, Juvenal & Amina
                </span>
              </div>
            </div>

            <div className="relative order-first mx-auto w-full max-w-[42rem] lg:order-none lg:pr-4">
              <div aria-hidden="true" className="absolute -right-3 -top-3 h-2/3 w-2/3 rounded-[1.5rem] bg-accent sm:-right-6 sm:-top-6 sm:rounded-[2rem]" />
              <div className="relative rounded-[1.2rem] bg-card p-2.5 shadow-[0_24px_70px_-32px_rgba(49,24,45,0.32)] sm:rounded-[1.8rem] sm:p-3.5 lg:rotate-[1deg]">
                <img
                  src={coverPhoto.url}
                  alt="Juvenal e Amina juntos ao ar livre"
                  width={1216}
                  height={1824}
                  fetchPriority="high"
                  className="aspect-[2/3] w-full rounded-[0.85rem] object-cover object-center sm:rounded-[1.3rem]"
                />
                <div className="absolute -bottom-3 left-4 rounded-lg bg-primary px-4 py-3 text-primary-foreground shadow-xl sm:-bottom-4 sm:-left-5 sm:px-6 sm:py-4">
                  <p className="text-[0.52rem] font-semibold uppercase tracking-[0.18em] opacity-70">
                    A data que fica
                  </p>
                  <p className="mt-0.5 font-display text-xl sm:text-2xl">{wedding.compactDate}</p>
                </div>
              </div>
              <div aria-hidden="true" className="absolute -bottom-9 right-0 -z-10 size-28 rounded-full border border-primary/20 sm:-bottom-12 sm:size-36" />
            </div>

            <div className="flex items-center gap-3 pt-1 text-muted-foreground sm:hidden">
              <Heart aria-hidden="true" className="size-4 fill-primary/15 text-primary" />
              <span className="text-[0.56rem] font-semibold uppercase tracking-[0.17em]">
                Com carinho, Juvenal & Amina
              </span>
            </div>
          </div>
          <div className="mx-auto flex max-w-[90rem] items-center justify-between border-t border-border px-5 py-3.5 text-[0.52rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground sm:px-8 sm:py-4 sm:text-[0.58rem] sm:tracking-[0.2em] lg:px-14">
            <span>Wedding Memories</span>
            <span>12 · 12 · 2026</span>
            <span className="hidden sm:inline">Uma celebração, muitas memórias</span>
          </div>
        </section>

        <section id="historia" className="scroll-mt-20 bg-secondary text-secondary-foreground">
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

        <section id="galeria" className="scroll-mt-20">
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
                  className={index % 2 === 1 ? "lg:translate-y-8" : ""}
                />
              ))}
            </div>
          </div>
        </section>

        <section id="memorias" className="border-t border-border bg-accent/45">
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
