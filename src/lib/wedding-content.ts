export const wedding = {
  projectName: "Wedding Memories",
  coupleNames: "Juvenal Nandza & Amina Cassela",
  displayNames: "Juvenal & Amina",
  date: "12 de Dezembro de 2026",
  compactDate: "12 · 12 · 2026",
} as const;

export type GalleryCategory = {
  number: string;
  title: string;
  description: string;
};

export const galleryCategories: GalleryCategory[] = [
  {
    number: "01",
    title: "Preparativos",
    description: "A expectativa, os detalhes e os instantes antes da celebração.",
  },
  {
    number: "02",
    title: "Nikah",
    description: "A cerimónia e os gestos que marcam a união.",
  },
  {
    number: "03",
    title: "Civíl",
    description: "O momento oficial, guardado com simplicidade e emoção.",
  },
  {
    number: "04",
    title: "Jardim",
    description: "Retratos e encontros ao ar livre, entre luz e natureza.",
  },
  {
    number: "05",
    title: "Salão",
    description: "A festa, os abraços e as memórias partilhadas.",
  },
];

export const featuredMemories = [
  {
    number: "Memória 01",
    title: "Um instante para guardar",
    description:
      "Um espaço para uma imagem que conte, sem pressa, aquilo que as palavras não alcançam.",
  },
  {
    number: "Memória 02",
    title: "Detalhes com significado",
    description: "Para os gestos, objectos e pequenos detalhes que fazem parte da história.",
  },
  {
    number: "Memória 03",
    title: "Alegria partilhada",
    description:
      "Um futuro registo dos sorrisos e das pessoas que tornam o dia ainda mais especial.",
  },
] as const;
