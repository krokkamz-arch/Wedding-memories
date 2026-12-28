import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Menu, X } from "lucide-react";

const navigationLinkClass =
  "text-[0.65rem] font-bold uppercase tracking-[0.17em] text-foreground/60 transition-colors hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

const mobileNavigationLinkClass =
  "flex min-h-12 items-center justify-between border-b border-border/70 py-3 text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[4.15rem] max-w-[90rem] items-center justify-between gap-3 px-4 sm:h-[4.6rem] sm:gap-4 sm:px-8 lg:px-14">
        <Link
          to="/"
          aria-label="Wedding Memories — página inicial"
          onClick={closeMenu}
          className="group flex min-w-0 items-center gap-2.5 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:gap-3"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary font-display text-[0.78rem] text-primary-foreground transition-transform group-hover:rotate-[-8deg] sm:size-10 sm:text-sm">
            J<span className="mx-0.5 text-primary-foreground/60">&</span>A
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[0.48rem] font-bold uppercase tracking-[0.2em] text-muted-foreground sm:text-[0.55rem] sm:tracking-[0.25em]">
              Wedding Memories
            </span>
            <span className="block truncate font-display text-[0.98rem] leading-tight text-foreground sm:text-lg">
              Juvenal & Amina
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Navegação principal">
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

        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/galeria"
            onClick={closeMenu}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-3.5 text-[0.55rem] font-bold uppercase tracking-[0.1em] text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/20 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:h-10 sm:gap-2 sm:px-5 sm:text-[0.6rem] sm:tracking-[0.13em]"
          >
            Ver álbum <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </Link>
          <button
            type="button"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex size-9 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring md:hidden"
          >
            {menuOpen ? (
              <X aria-hidden="true" className="size-4" />
            ) : (
              <Menu aria-hidden="true" className="size-4" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Navegação móvel"
          className="border-t border-border/70 bg-background px-5 pb-4 pt-2 shadow-xl shadow-foreground/5 md:hidden"
        >
          <Link to="/" onClick={closeMenu} className={mobileNavigationLinkClass}>
            Início <ArrowUpRight aria-hidden="true" className="size-4 text-primary" />
          </Link>
          <Link to="/" hash="historia" onClick={closeMenu} className={mobileNavigationLinkClass}>
            A nossa história <ArrowUpRight aria-hidden="true" className="size-4 text-primary" />
          </Link>
          <Link to="/" hash="memorias" onClick={closeMenu} className={mobileNavigationLinkClass}>
            Memórias <ArrowUpRight aria-hidden="true" className="size-4 text-primary" />
          </Link>
          <Link to="/galeria" onClick={closeMenu} className={mobileNavigationLinkClass}>
            Galeria <ArrowUpRight aria-hidden="true" className="size-4 text-primary" />
          </Link>
        </nav>
      )}
    </header>
  );
}
