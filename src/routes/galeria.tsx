import { createFileRoute } from "@tanstack/react-router";

import { GalleryPage } from "@/components/site/gallery-page";

export const Route = createFileRoute("/galeria")({
  head: () => ({
    meta: [
      { title: "Galeria — Juvenal & Amina" },
      {
        name: "description",
        content: "Explore as cinco categorias do álbum de casamento de Juvenal e Amina.",
      },
      { property: "og:title", content: "Galeria — Juvenal & Amina" },
      {
        property: "og:description",
        content: "Preparativos, Nikah, Civíl, Jardim e Salão: a estrutura inicial do álbum.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GalleryPage,
});
