"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { MessageSquareText, X } from "lucide-react";
import { ui } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// The panel, its logic and Turnstile load on first open (DESIGN.md: chat is lazy on launcher click).
const ChatPanel = dynamic(() => import("./chat-panel"), { ssr: false });

/** Always-present launcher; also opened by the "orbact:open-chat" event (⌘K palette, home CTA). */
export function ChatLauncher() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const show = () => {
      setLoaded(true);
      setOpen(true);
    };
    window.addEventListener("orbact:open-chat", show);
    return () => window.removeEventListener("orbact:open-chat", show);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    button.current?.focus();
    // On phones this button is hidden (the dock's Ask opens the chat), so the dock takes focus back.
    window.dispatchEvent(new CustomEvent("orbact:chat-closed"));
  }, []);

  return (
    <>
      {loaded && <ChatPanel open={open} onClose={close} />}
      <button
        ref={button}
        type="button"
        onClick={() => {
          setLoaded(true);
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
