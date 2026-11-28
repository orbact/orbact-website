"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import { Button } from "@/components/ui/button";
import type { Link as NavLink } from "@/lib/content/types";
import { ui } from "@/lib/i18n";
import { Logo } from "./logo";
import { isActivePath } from "./nav-links";

/** <768px: full-screen sheet on Radix Dialog (focus trap, Esc closes, focus returns to the trigger). */
export function MobileMenu({ links, cta }: { links: NavLink[]; cta: NavLink }) {
  const pathname = usePathname();
  return (
    <Dialog.Root>
      <Dialog.Trigger className="btn btn-icon press md:hidden" aria-label={ui.nav.openMenu}>
        <Menu aria-hidden className="size-5" strokeWidth={1.75} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          data-lenis-prevent=""
          className="mobile-sheet fixed inset-0 z-80 flex flex-col overflow-y-auto bg-paper px-3 pt-3 pb-8"
        >
          <Dialog.Title className="sr-only">{ui.nav.menuTitle}</Dialog.Title>
          <div className="flex h-14 items-center justify-between rounded-pill bg-surface pr-2 pl-4 shadow-1">
            <Dialog.Close asChild>
              <Link href="/" aria-label={ui.nav.home} className="flex items-center rounded-pill">
                <Logo size={26} />
              </Link>
            </Dialog.Close>
            <Dialog.Close className="btn btn-icon press" aria-label={ui.nav.closeMenu}>
              <X aria-hidden className="size-5" strokeWidth={1.75} />
            </Dialog.Close>
          </div>
          <nav aria-label={ui.nav.label} className="mt-10 px-3">
            <ul className="flex flex-col gap-2">
              {links.map((l) => {
                const active = isActivePath(pathname, l.href);
                return (
                  <li key={l.href}>
                    <Dialog.Close asChild>
                      <Link
                        href={l.href}
                        aria-current={active ? "page" : undefined}
                        className="face-h2 flex items-center gap-3 py-1 text-h2 text-ink"
                      >
                        {l.label}
                        {active && <span aria-hidden className="size-2 rounded-full bg-accent" />}
                      </Link>
                    </Dialog.Close>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="mt-auto px-3 pt-10">
            <Dialog.Close asChild>
              <Button href={cta.href} arrow className="w-full">
                {cta.label}
              </Button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
