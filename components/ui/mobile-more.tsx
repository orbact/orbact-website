"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { ui } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Phones only: a long list shows its first `show` items (2–4) and a "Show all" toggle. CSS hides the rest below
 * 768px, so wider screens render the full list unchanged and never see the button. The list is the wrapper's
 * ul/ol/dl child, or any child marked `data-more-list`. A link to an anchor inside a hidden item opens the list.
 */
export function MobileMore({
  total,
  show = 3,
  label,
  className,
  children,
}: {
  total: number;
  show?: 2 | 3 | 4;
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reveal = () => {
      const target = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      if (target && root.current?.contains(target) && !target.checkVisibility()) {
        setOpen(true);
        requestAnimationFrame(() => target.scrollIntoView());
      }
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);

  return (
    <div ref={root} id={id} className={cn("mobile-more", className)} data-show={show} data-open={open || undefined}>
      {children}
      {total > show && (
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className="mobile-more-toggle press md:hidden">
          {open ? ui.more.less : (label ?? ui.more.all(total))}
          <ChevronDown aria-hidden className={cn("size-4 transition-transform duration-(--dur-ui)", open && "rotate-180")} />
        </button>
      )}
    </div>
  );
}
