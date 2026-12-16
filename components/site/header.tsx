import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Keycap } from "@/components/ui/keycap";
import { getSiteSettings } from "@/lib/content";
import { ui } from "@/lib/i18n";
import { HeaderShell } from "./header-shell";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { PaletteTrigger } from "./palette-trigger";

/** Floating pill nav (DESIGN.md). Server-rendered; behaviour lives in small client islands. */
export async function Header() {
  const { nav, primaryCta } = await getSiteSettings();
  return (
    <HeaderShell>
      <nav aria-label={ui.nav.label} className="nav-pill">
        <div className="flex h-14 items-center justify-between gap-2 pr-2 pl-4 md:grid md:grid-cols-[1fr_auto_1fr]">
          <Link href="/" aria-label={ui.nav.home} className="group flex items-center justify-self-start rounded-pill">
            {/* The ring turns 70° clockwise on hover or keyboard focus; reduced motion makes the turn instant. */}
            <Logo
              size={26}
              wordmarkClassName="nav-wordmark"
              markClassName="transition-transform duration-(--dur-ui) ease-(--ease-out) group-hover:rotate-[70deg] group-focus-visible:rotate-[70deg]"
            />
          </Link>
          <NavLinks links={nav} className="hidden md:flex" />
          <div className="flex items-center justify-self-end gap-1.5">
            {/* Named by its content, so the visible "⌘K" is part of the name (WCAG 2.5.3, Label in Name). */}
            <PaletteTrigger className="hidden h-10 px-2 md:inline-flex">
              <span className="sr-only">{ui.palette.open}</span>
              <Keycap>⌘K</Keycap>
            </PaletteTrigger>
            <Button href={primaryCta.href} size="sm" className="hidden md:inline-flex">
              {primaryCta.label}
            </Button>
            <MobileMenu links={nav} cta={primaryCta} />
          </div>
        </div>
      </nav>
    </HeaderShell>
  );
}
