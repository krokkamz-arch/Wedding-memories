import { Image as ImageIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type PhotoPlaceholderProps = {
  label: string;
  className?: string;
};

export function PhotoPlaceholder({ label, className }: PhotoPlaceholderProps) {
  return (
    <div className={cn("relative isolate overflow-hidden border border-border bg-card", className)}>
      <div aria-hidden="true" className="absolute inset-0 photo-placeholder-surface" />
      <div className="absolute inset-x-0 bottom-0 z-10 flex items-center gap-2.5 bg-gradient-to-t from-foreground/55 to-transparent px-4 pb-4 pt-12 text-primary-foreground sm:px-5 sm:pb-5">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-white/45 bg-black/10">
          <ImageIcon aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
        </span>
        <p className="text-[0.55rem] font-semibold uppercase tracking-[0.16em]">{label}</p>
      </div>
    </div>
  );
}
