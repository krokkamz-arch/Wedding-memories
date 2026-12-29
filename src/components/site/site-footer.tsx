import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";

import { wedding } from "@/lib/wedding-content";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-secondary text-secondary-foreground">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.28em] text-accent">
              {wedding.projectName}
            </p>
            <h2 className="mt-3 font-display text-3xl text-secondary-foreground sm:text-4xl">
              {wedding.displayNames}
            </h2>
            <p className="mt-3 text-sm text-foreground/60">{wedding.date}</p>
          </div>
          <div className="flex max-w-sm items-start gap-3 text-foreground/55">
            <Heart aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
            <p className="text-sm leading-6">
              Um lugar para guardar os momentos que queremos recordar, hoje e sempre.
            </p>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-4 border-t border-secondary-foreground/20 pt-6 text-xs text-foreground/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {wedding.coupleNames}</p>
          <Link
            to="/galeria"
            className="w-fit uppercase tracking-[0.18em] text-secondary-foreground/70 transition-colors hover:text-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            Explorar galeria
          </Link>
        </div>
      </div>
    </footer>
  );
}
