import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const noindex = { index: false, follow: false } as const;

/** Calm, centred status layout shared by the newsletter pages. Mint marks a confirmed (approved) state only. */
export function StatusPanel({
  Icon,
  tone = "plain",
  title,
  children,
}: {
  Icon: LucideIcon;
  tone?: "steel" | "plain";
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="container-site flex min-h-[72svh] flex-col items-center justify-center pt-32 pb-8 text-center">
      <div className="flex max-w-[34rem] flex-col items-center gap-6">
        <span
          className={cn("grid size-14 place-items-center rounded-full text-ink", tone === "steel" ? "bg-steel" : "bg-surface shadow-1")}
        >
          <Icon aria-hidden className="size-6" strokeWidth={1.75} />
        </span>
        <h1 className="face-h2 text-h2">{title}</h1>
        {children}
      </div>
    </section>
  );
}
