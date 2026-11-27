import type { HTMLAttributes } from "react";
import { CursorGlow } from "@/components/motion/cursor-glow";
import { cn } from "@/lib/utils";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  tone?: "light" | "dark";
  size?: "md" | "lg";
  /** Pointer-following radial glow (bento and service cards, fine pointer only). */
  glow?: boolean;
};

/** Soft-surface card (DESIGN.md §5.4). Dark cards set data-surface="ink" for focus and child styling. */
export function Card({ tone = "light", size = "md", glow, className, ...rest }: CardProps) {
  const props = {
    ...rest,
    "data-surface": tone === "dark" ? "ink" : undefined,
    className: cn(
      "rounded-card p-6 md:p-8",
      size === "lg" && "lg:p-10",
      tone === "dark" ? "bg-ink-raised bg-(image:--grad-ink-sheen) text-paper shadow-ink-card" : "bg-surface text-ink shadow-2",
      className,
    ),
  };
  return glow ? <CursorGlow {...props} /> : <div {...props} />;
}
