import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  tone?: "dark" | "light";
  align?: "left" | "center";
  as?: "h1" | "h2";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  tone = "dark",
  align = "left",
  as = "h2",
  className,
}: SectionHeadingProps) {
  const isLight = tone === "light";
  const Heading = as;

  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <p
        className={cn(
          "text-[0.68rem] font-semibold uppercase tracking-[0.28em]",
          isLight ? "text-bronze-ink" : "text-primary",
        )}
      >
        {eyebrow}
      </p>
      <Heading
        className={cn(
          "mt-4 font-display text-4xl leading-[1.08] tracking-[-0.02em] sm:text-5xl",
          isLight ? "text-secondary-foreground" : "text-foreground",
        )}
      >
        {title}
      </Heading>
      {description ? (
        <p
          className={cn(
            "mt-5 text-base leading-8",
            isLight ? "text-secondary-foreground/70" : "text-foreground/65",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
