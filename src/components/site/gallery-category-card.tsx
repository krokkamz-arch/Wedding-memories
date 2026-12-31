import { ArrowUpRight } from "lucide-react";

import { PhotoPlaceholder } from "@/components/site/photo-placeholder";
import type { GalleryCategory } from "@/lib/wedding-content";
import { cn } from "@/lib/utils";

type GalleryCategoryCardProps = GalleryCategory & {
  className?: string;
  tone?: number;
  selected?: boolean;
  coverUrl?: string;
  photoCount?: number;
  onSelect?: () => void;
};

export function GalleryCategoryCard({
  number,
  title,
  description,
  className,
  tone = 0,
  selected = false,
  coverUrl,
  photoCount = 0,
  onSelect,
}: GalleryCategoryCardProps) {
  return (
    <article
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect?.();
        }
      }}
      className={cn("gallery-chapter group min-w-0 cursor-pointer rounded-xl focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4", selected && "is-selected", className)}
    >
      <div className="relative">
        <div className={cn("gallery-chapter-image relative aspect-[4/4.7] overflow-hidden rounded-[0.9rem] border-0 bg-card shadow-[0_18px_48px_-30px_rgba(20,35,27,0.42)] transition duration-700 ease-out group-hover:-translate-y-2 group-hover:scale-[1.015] group-hover:shadow-[0_28px_58px_-30px_rgba(20,35,27,0.48)] sm:rounded-xl", tone === 4 && "aspect-[5/3.5] sm:aspect-[5/3.6]")}>
          {coverUrl ? <img src={coverUrl} alt={`Fotografias do capítulo ${title}`} loading="lazy" className="size-full object-cover" /> : <PhotoPlaceholder label={title} tone={tone} className="size-full border-0" />}
          {photoCount > 0 && <span className="absolute bottom-3 left-3 rounded-full border border-white/50 bg-black/45 px-3 py-1 text-[0.58rem] font-semibold uppercase tracking-[0.1em] text-white backdrop-blur-sm">{photoCount} {photoCount === 1 ? "fotografia" : "fotografias"}</span>}
        </div>
        <span className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full border border-white/50 bg-background/85 font-display text-sm text-primary shadow-sm backdrop-blur-sm transition-transform duration-500 group-hover:rotate-12">
          {number}
        </span>
      </div>
      <div className="mt-4 flex items-start justify-between gap-3 sm:mt-5">
        <div className="min-w-0">
          <h2 className="font-display text-[1.55rem] leading-tight tracking-[-0.025em] text-foreground sm:text-[1.8rem]">
            {title}
          </h2>
          <p className="mt-2 max-w-sm text-xs leading-6 text-muted-foreground sm:text-sm sm:leading-6">
            {description}
          </p>
        </div>
        <span className="mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-primary/20 text-primary transition-all duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-[0.55rem] font-bold uppercase tracking-[0.16em] text-primary/75">
        {selected ? "Capítulo seleccionado" : photoCount ? "Explorar fotografias" : "Explorar capítulo"}
      </p>
    </article>
  );
}
