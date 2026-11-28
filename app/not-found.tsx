import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Keycap } from "@/components/ui/keycap";
import { PaletteTrigger } from "@/components/site/palette-trigger";
import { getSiteSettings } from "@/lib/content";
import { ui } from "@/lib/i18n";
import "./not-found.css";

export const metadata: Metadata = { title: ui.notFound.title };

/** The open ring with its gap widened to ~100° and the person's node drifted out through it. */
function BrokenRing() {
  return (
    <svg aria-hidden="true" viewBox="-20 -20 240 240" className="broken-ring w-[min(62vw,280px)]">
      {/* pathLength 100: a 72-long arc and a 28 gap, rotated so the gap centres at 10:30 like the logo's. */}
      <circle
        className="broken-ring-arc"
        cx="100"
        cy="100"
        r="75.4"
        pathLength="100"
        strokeDasharray="72 28"
        transform="rotate(-84.6 100 100)"
      />
      <circle className="broken-ring-node" cx="15" cy="15" r="9" />
    </svg>
  );
}

export default async function NotFound() {
  const s = await getSiteSettings();
  const links = ["/services", "/contact"].flatMap((href) => s.nav.filter((l) => l.href === href));
  return (
    <section className="relative mx-3 mt-3 overflow-hidden rounded-panel bg-paper-sunk md:mx-4 md:mt-4">
      <div aria-hidden className="absolute inset-0 bg-(image:--grad-hero) opacity-35 blur-[60px]" />
      <div className="container-site relative flex min-h-[calc(100svh-24px)] flex-col items-center justify-center gap-10 py-32 text-center md:min-h-[calc(100svh-32px)]">
        <BrokenRing />
        <div className="flex flex-col items-center gap-5">
          <h1 className="display-face max-w-[16ch] text-display">{ui.notFound.heading}</h1>
          <p className="max-w-[46ch] text-lead text-graphite">{ui.notFound.body}</p>
        </div>
        <div className="flex w-full flex-col items-center gap-6">
          <div className="flex w-full max-w-sm flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:justify-center">
            <Button href="/" className="w-full sm:w-auto">
              {ui.notFound.home}
            </Button>
            <PaletteTrigger className="btn btn-secondary btn-md w-full sm:w-auto">
              {ui.notFound.search}
              <Keycap>⌘K</Keycap>
            </PaletteTrigger>
          </div>
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {links.map((l) => (
              <li key={l.href}>
                <Button href={l.href} variant="ghost">
                  {l.label}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
