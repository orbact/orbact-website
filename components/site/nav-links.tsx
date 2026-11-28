"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Link as NavLink } from "@/lib/content/types";
import { cn } from "@/lib/utils";

export function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Desktop nav links with aria-current and an orange dot on the active route. */
export function NavLinks({ links, className }: { links: NavLink[]; className?: string }) {
  const pathname = usePathname();
  return (
    <ul className={cn("items-center gap-1", className)}>
      {links.map((l) => {
        const active = isActivePath(pathname, l.href);
        return (
          <li key={l.href}>
            <Link
              href={l.href}
              aria-current={active ? "page" : undefined}
              className="relative flex h-10 items-center rounded-pill px-3 text-small font-[520] text-graphite transition-colors duration-(--dur-hover) hover:text-ink aria-[current=page]:text-ink"
            >
              {l.label}
              {active && <span aria-hidden className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-accent" />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
