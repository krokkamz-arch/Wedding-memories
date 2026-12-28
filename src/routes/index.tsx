import { createFileRoute } from "@tanstack/react-router";

import { HomePage } from "@/components/site/home-page";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Juvenal & Amina — 12 de Dezembro de 2026" },
      {
        name: "description",
        content:
          "Wedding Memories: o álbum digital de Juvenal Nandza e Amina Cassela. Explore a história e a estrutura da galeria do casamento.",
      },
      { property: "og:title", content: "Juvenal & Amina — Wedding Memories" },
      {
        property: "og:description",
        content:
          "Um álbum digital para guardar os momentos do casamento de 12 de Dezembro de 2026.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});
