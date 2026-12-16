import { cn } from "@/lib/utils";

/** The open-ring mark: an annulus with its gap at ~10 o'clock, where the person sits (DESIGN.md). */
export const RING_PATH = "M67.17 9.79 A96 96 0 1 1 9.23 68.74 L47.32 84.9 A54.8 54.8 0 1 0 85.82 47.07 Z";

type LogoProps = {
  variant?: "mark" | "lockup";
  /** Mark size in px (min 20 for the mark, lockup ≥ 72px wide per DESIGN.md). */
  size?: number;
  className?: string;
  /** Class for the wordmark text, e.g. to fade it when the nav compacts. */
  wordmarkClassName?: string;
  /** Class for the ring mark alone, e.g. to turn it on hover. */
  markClassName?: string;
};

/** Ink on light, paper on dark: colour comes from currentColor. The accessible name is always "Orbact". */
export function Logo({ variant = "lockup", size = 28, className, wordmarkClassName, markClassName }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-[0.32em]", className)} style={{ fontSize: size * 0.78 }}>
      <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden="true" focusable="false" className={cn("shrink-0", markClassName)}>
        <path d={RING_PATH} fill="currentColor" />
      </svg>
      {variant === "lockup" ? (
        <span className={cn("display-face leading-none tracking-[-0.03em]", wordmarkClassName)}>Orbact</span>
      ) : (
        <span className="sr-only">Orbact</span>
      )}
    </span>
  );
}
