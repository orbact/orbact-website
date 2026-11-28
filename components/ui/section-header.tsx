import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionHeaderProps = {
  tag?: string;
  title: ReactNode;
  intro?: ReactNode;
  /** split: title 5 cols / intro 7 cols at ≥1024 (default). center: hero, statement and CTA stacks only. */
  align?: "split" | "center" | "start";
  as?: "h1" | "h2";
  tone?: "light" | "ink";
  className?: string;
};

// `tag` is accepted for CMS compatibility but not rendered: an eyebrow above a heading is a banned pattern (impeccable).
export function SectionHeader({ title, intro, align = "split", as: H = "h2", tone = "light", className }: SectionHeaderProps) {
  const muted = tone === "ink" ? "text-fog" : "text-graphite";
  return (
    <header
      className={cn(
        align === "split" && "grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-6",
        align === "center" && "mx-auto flex max-w-[46rem] flex-col items-center gap-5 text-center",
        align === "start" && "flex max-w-[46rem] flex-col items-start gap-5",
        className,
      )}
    >
      <div className={cn("flex flex-col gap-5", align !== "center" && "items-start", align === "split" && "lg:col-span-5", align === "center" && "items-center")}>
        <H className={cn(H === "h1" ? "display-face text-display" : "face-h2 text-h2")}>{title}</H>
      </div>
      {intro && (
        <div className={cn("text-lead max-w-[46ch]", muted, align === "split" && "lg:col-span-6 lg:col-start-7")}>{intro}</div>
      )}
    </header>
  );
}
