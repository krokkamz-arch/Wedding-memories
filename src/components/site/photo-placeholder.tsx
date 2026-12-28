import { Image as ImageIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type PhotoPlaceholderProps = {
  label: string;
  className?: string;
  tone?: number;
};

const photoToneClasses = [
  "photo-tone-0",
  "photo-tone-1",
  "photo-tone-2",
  "photo-tone-3",
  "photo-tone-4",
];

export function PhotoPlaceholder({ label, className, tone = 0 }: PhotoPlaceholderProps) {
  return (
    <div className={cn("relative isolate overflow-hidden border border-border bg-card", className)}>
      <div
        aria-hidden="true"
        className={cn("absolute inset-0 photo-placeholder-surface", photoToneClasses[tone] ?? photoToneClasses[0])}
      />
      <div aria-hidden="true" className="absolute inset-0 opacity-50 photo-placeholder-frame" />
      <div className="absolute inset-x-0 bottom-0 z-10 flex items-center gap-2.5 bg-gradient-to-t from-foreground/65 via-foreground/15 to-transparent px-4 pb-4 pt-14 text-primary-foreground sm:px-5 sm:pb-5">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-white/45 bg-black/10">
          <ImageIcon aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
        </span>
        <p className="text-[0.55rem] font-semibold uppercase tracking-[0.16em]">{label}</p>
      </div>
    </div>
  );
}
