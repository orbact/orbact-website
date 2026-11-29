"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Building2, Circle, FolderKanban, Layers, Mail, MessageSquareText, type LucideIcon } from "lucide-react";
import type { Link as NavLink } from "@/lib/content/types";
import { ui } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = { "/services": Layers, "/works": FolderKanban, "/about": Building2, "/contact": Mail };

/**
 * Phones only (<768, hidden by CSS above that): a thumb-reach dock with the main sections and the assistant, which
 * replaces the floating chat button there. It slides away while scrolling down, while a form field has focus (the
 * keyboard is up) and while the chat is open, and returns on scroll up.
 */
export function MobileDock({ links }: { links: NavLink[] }) {
  const path = usePathname();
  const [hidden, setHidden] = useState(false);
  const ask = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    let typing = false;
    let chat = false;
    let down = false;
    const sync = () => setHidden(typing || chat || down);
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      down = y > last && y > 160;
      last = y;
      sync();
    };
    const onFocusIn = (e: FocusEvent) => {
      typing = e.target instanceof Element && e.target.matches("input, textarea, select, [contenteditable='true']");
      sync();
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!e.relatedTarget) {
        typing = false;
        sync();
      }
    };
    const onChatOpen = () => {
      chat = true;
      sync();
    };
    const onChatClosed = () => {
      chat = false;
      sync();
      // The floating launcher is hidden on phones, so focus comes back to the dock's own Ask button.
      if (window.matchMedia("(max-width: 767px)").matches && (!document.activeElement || document.activeElement === document.body)) {
        ask.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    window.addEventListener("orbact:open-chat", onChatOpen);
    window.addEventListener("orbact:chat-closed", onChatClosed);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("orbact:open-chat", onChatOpen);
      window.removeEventListener("orbact:chat-closed", onChatClosed);
    };
  }, []);

  return (
    <nav aria-label={ui.dock.label} className={cn("mobile-dock", hidden && "mobile-dock-hidden")}>
      <ul className="flex items-center gap-1">
        {links.slice(0, 4).map((l) => {
          const Icon = ICONS[l.href] ?? Circle;
          const on = path === l.href || path.startsWith(`${l.href}/`);
          return (
            <li key={l.href} className="min-w-0 flex-1">
              <Link href={l.href} aria-current={on ? "page" : undefined} className="dock-link press">
                <span className="dock-icon">
                  <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                  {on && <span aria-hidden className="dock-dot" />}
                </span>
                <span className="dock-label">{l.label}</span>
              </Link>
            </li>
          );
        })}
        <li>
          <button
            ref={ask}
            type="button"
            className="dock-ask press"
            aria-label={ui.dock.ask}
            onClick={() => window.dispatchEvent(new CustomEvent("orbact:open-chat"))}
          >
            <MessageSquareText aria-hidden className="size-5" strokeWidth={1.75} />
          </button>
        </li>
      </ul>
    </nav>
  );
}
