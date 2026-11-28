"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";

export type PaletteLink = { label: string; href: string; meta?: string; keywords?: string[] };
export type PaletteData = {
  pages: PaletteLink[];
  services: PaletteLink[];
  works: PaletteLink[];
  primaryCta: PaletteLink;
};

// The palette (cmdk + Radix Dialog) is its own chunk, fetched on the first open only.
const CommandPalette = lazy(() => import("./command-palette"));

/**
 * Always mounted and tiny: listens for ⌘K / Ctrl+K and the "orbact:open-palette" event (PaletteTrigger),
 * remembers what had focus so the palette can hand it back on close, and only then loads the palette.
 */
export function CommandListener({ data }: { data: PaletteData }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const openRef = useRef(false);
  const returnTo = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const show = () => {
      if (openRef.current) return;
      returnTo.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      openRef.current = true;
      setLoaded(true);
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || e.repeat) return;
      e.preventDefault();
      if (!openRef.current) return show();
      openRef.current = false;
      setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("orbact:open-palette", show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("orbact:open-palette", show);
    };
  }, []);

  if (!loaded) return null;
  return (
    <Suspense fallback={null}>
      <CommandPalette
        open={open}
        onOpenChange={(next) => {
          openRef.current = next;
          setOpen(next);
        }}
        data={data}
        returnFocus={returnTo}
      />
    </Suspense>
  );
}
