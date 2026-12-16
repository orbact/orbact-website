"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { MessageSquareText, X } from "lucide-react";
import { ui } from "@/lib/i18n";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

// The panel, its logic and Turnstile load on first open (DESIGN.md: chat is lazy on launcher click).
const ChatPanel = dynamic(() => import("./chat-panel"), { ssr: false });

/**
 * Floating launcher; also opened by the "orbact:open-chat" event (⌘K palette, home CTA, phone dock).
 * When the assistant cannot answer here (available=false), the button is hidden and the event leads to /contact.
 */
export function ChatLauncher({ available = true }: { available?: boolean }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  useEffect(() => {
    const show = () => {
      if (!available) {
        router.push("/contact");
        // The dock hides while the chat is open; no panel opens, so tell it once its own listener has run.
        setTimeout(() => window.dispatchEvent(new CustomEvent("orbact:chat-closed")), 0);
        return;
      }
      setLoaded(true);
      setOpen(true);
      trackEvent("Chat opened");
    };
    window.addEventListener("orbact:open-chat", show);
    return () => window.removeEventListener("orbact:open-chat", show);
  }, [available, router]);

  const close = useCallback(() => {
    setOpen(false);
    button.current?.focus();
    // On phones this button is hidden (the dock's Ask opens the chat), so the dock takes focus back.
    window.dispatchEvent(new CustomEvent("orbact:chat-closed"));
  }, []);

  if (!available) return null;

  return (
    <>
      {loaded && <ChatPanel open={open} onClose={close} />}
      <button
        ref={button}
        type="button"
        onClick={() => {
          setLoaded(true);
          if (!open) trackEvent("Chat opened");
          setOpen((o) => !o);
        }}
        // Named by its visible text (WCAG 2.5.3, Label in Name); aria-expanded carries open/closed.
        aria-expanded={open}
        aria-controls={loaded ? "orbact-chat" : undefined}
        className={cn(
          "fixed right-4 bottom-4 z-95 flex h-12 items-center gap-2 rounded-pill bg-accent px-4 text-small font-[560] text-ink shadow-btn-ink transition-[scale] duration-(--dur-press) active:scale-[0.96] max-md:hidden md:right-6 md:bottom-6",
        )}
      >
        {open ? <X className="size-5" aria-hidden /> : <MessageSquareText className="size-5" aria-hidden />}
        <span className="max-md:sr-only">{ui.chat.launcher}</span>
      </button>
    </>
  );
}
