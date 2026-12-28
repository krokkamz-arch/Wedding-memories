import { ArrowLeft, Settings2 } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Administração — Wedding Memories" },
      { name: "description", content: "Área reservada para uma fase futura do Wedding Memories." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Administração — Wedding Memories" },
      { property: "og:description", content: "Área reservada para uma fase futura." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto flex min-h-[65vh] max-w-7xl items-center px-5 py-20 sm:px-8 lg:px-12">
        <div className="max-w-2xl">
          <span className="flex size-12 items-center justify-center border border-primary/35 text-primary">
            <Settings2 aria-hidden="true" className="size-5" strokeWidth={1.4} />
          </span>
          <p className="mt-8 text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-primary">
            Fase futura
          </p>
          <h1 className="mt-4 font-display text-5xl leading-tight tracking-[-0.02em] sm:text-6xl">
            Administração
          </h1>
          <p className="mt-6 text-base leading-8 text-foreground/65">
            Esta área está reservada para a futura gestão do álbum. A Fase 1 não inclui
            autenticação, carregamento de fotografias ou ferramentas de administração.
          </p>
          <Link
            to="/"
            className="mt-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Voltar ao início
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
