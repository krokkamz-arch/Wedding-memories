import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

const navigationLinkClass =
  "text-[0.65rem] font-bold uppercase tracking-[0.17em] text-foreground/60 transition-colors hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[4.6rem] max-w-[90rem] items-center justify-between gap-4 px-5 sm:px-8 lg:px-14">
        <Link to="/" aria-label="Wedding Memories — página inicial" className="group flex min-w-0 items-center gap-3 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-display text-sm text-primary-foreground transition-transform group-hover:rotate-[-8deg]">J<span className="mx-0.5 text-primary-foreground/60">&</span>A</span>
          <span className="min-w-0">
            <span className="block truncate text-[0.55rem] font-bold uppercase tracking-[0.25em] text-muted-foreground">Wedding Memories</span>
            <span className="block truncate font-display text-lg leading-tight text-foreground">Juvenal & Amina</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex" aria-label="Navegação principal">
          <Link to="/" className={navigationLinkClass}>Início</Link>
          <Link to="/" hash="historia" className={navigationLinkClass}>História</Link>
          <Link to="/" hash="memorias" className={navigationLinkClass}>Memórias</Link>
          <Link to="/galeria" className={navigationLinkClass}>Galeria</Link>
        </nav>
        <Link to="/galeria" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-[0.6rem] font-bold uppercase tracking-[0.13em] text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/20 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:px-5">
          Abrir álbum <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </Link>
      </div>
    </header>
  );
}
