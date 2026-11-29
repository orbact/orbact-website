"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A footer link column. On phones the title becomes a full-width toggle and the links stay folded until opened
 * (the dock already carries the main sections); from 768px it renders as a plain titled list.
 */
export function FooterGroup({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="foot-group flex flex-col gap-4" data-open={open || undefined}>
      <h2 className="text-caption font-[560] text-paper">
        <span className="max-md:hidden">{title}</span>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className="foot-toggle md:hidden">
          {title}
          <ChevronDown aria-hidden className={cn("size-4 text-fog transition-transform duration-(--dur-ui)", open && "rotate-180")} />
        </button>
      </h2>
      <ul id={id} className="flex flex-col gap-2.5">
        {children}
      </ul>
    </div>
  );
}
