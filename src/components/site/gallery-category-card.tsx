import { PhotoPlaceholder } from "@/components/site/photo-placeholder";
import type { GalleryCategory } from "@/lib/wedding-content";
import { cn } from "@/lib/utils";

type GalleryCategoryCardProps = GalleryCategory & {
  className?: string;
};

export function GalleryCategoryCard({
  number,
  title,
  description,
  className,
}: GalleryCategoryCardProps) {
  return (
    <article className={cn("group", className)}>
      <PhotoPlaceholder
        label={title}
        className="aspect-[4/5] transition-transform duration-500 group-hover:-translate-y-1"
      />
      <div className="mt-5 flex items-start gap-4">
        <span className="pt-1 text-xs font-medium tracking-[0.16em] text-primary">{number}</span>
        <div>
          <h3 className="font-display text-2xl leading-tight text-foreground">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-foreground/60">{description}</p>
        </div>
      </div>
    </article>
  );
}
