import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

const navigationLinkClass =
  "text-xs font-medium uppercase tracking-[0.18em] text-foreground/60 transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <Link
          to="/"
          aria-label="Wedding Memories — página inicial"
          className="flex min-w-0 items-center gap-3 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex size-10 shrink-0 items-center justify-center border border-primary/45 font-display text-base text-primary">
            J<span className="mx-0.5 text-foreground/45">&</span>A
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[0.58rem] font-semibold uppercase tracking-[0.28em] text-foreground/45">
              Wedding Memories
            </span>
            <span className="block truncate font-display text-lg text-foreground">
              Juvenal & Amina
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Navegação principal">
          <Link to="/" className={navigationLinkClass}>
            Início
          </Link>
          <Link to="/" hash="historia" className={navigationLinkClass}>
            História
          </Link>
          <Link to="/" hash="memorias" className={navigationLinkClass}>
            Memórias
          </Link>
          <Link to="/galeria" className={navigationLinkClass}>
            Galeria
          </Link>
        </nav>

        <Link
          to="/galeria"
          className="inline-flex shrink-0 items-center gap-2 border border-primary/40 px-3 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:px-4"
        >
          Galeria
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </Link>
      </div>
    </header>
  );
}
