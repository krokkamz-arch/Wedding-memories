import { Image as ImageIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type PhotoPlaceholderProps = {
  label: string;
  className?: string;
};

export function PhotoPlaceholder({ label, className }: PhotoPlaceholderProps) {
  return (
    <div className={cn("relative isolate overflow-hidden border border-border bg-card", className)}>
      <div aria-hidden="true" className="absolute inset-3 border border-foreground/10 sm:inset-4" />
      <div className="relative z-10 flex h-full flex-col items-center justify-center gap-3 px-6 py-10 text-center">
        <span className="flex size-11 items-center justify-center rounded-full border border-primary/35 text-primary">
          <ImageIcon aria-hidden="true" className="size-5" strokeWidth={1.25} />
        </span>
        <p className="text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-foreground/50">
          Espaço reservado
        </p>
        <p className="max-w-64 font-display text-lg leading-snug text-foreground/85">{label}</p>
        <p className="text-xs leading-5 text-foreground/45">Fotografia a adicionar</p>
      </div>
    </div>
  );
}
