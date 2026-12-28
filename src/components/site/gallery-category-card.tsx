import { ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { PhotoPlaceholder } from "@/components/site/photo-placeholder";
import type { GalleryCategory } from "@/lib/wedding-content";
import { cn } from "@/lib/utils";

type GalleryCategoryCardProps = GalleryCategory & {
  className?: string;
  tone?: number;
};

export function GalleryCategoryCard({
  number,
  title,
  description,
  className,
  tone = 0,
}: GalleryCategoryCardProps) {
  return (
    <article className={cn("group min-w-0", className)}>
      <Link
        to="/galeria"
        aria-label={`Ver capítulo ${title}`}
        className="block focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
      >
        <div className="relative">
          <PhotoPlaceholder
            label={title}
            tone={tone}
            className={cn(
              "aspect-[4/4.7] rounded-[0.9rem] border-0 shadow-[0_16px_42px_-28px_rgba(49,24,45,0.38)] transition duration-500 group-hover:-translate-y-1 group-hover:shadow-[0_24px_48px_-26px_rgba(49,24,45,0.38)] sm:rounded-xl",
              tone === 4 && "aspect-[5/3.5] sm:aspect-[5/3.6]",
            )}
          />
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
          <span className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full border border-primary/20 text-primary transition-all duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </span>
        </div>
      </Link>
    </article>
  );
}
