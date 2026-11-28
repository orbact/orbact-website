"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUp, Square, X } from "lucide-react";
import { TurnstileSlot } from "@/components/forms/turnstile-slot";
import { ui } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { CHAT_MAX_INPUT } from "@/lib/validation/chat";

type Msg = { role: "user" | "assistant"; content: string; error?: boolean };

const t = ui.chat;
const SESSION_KEY = "orbact-chat-session";
const HISTORY_KEY = "orbact-chat-history";
const COUNTER_FROM = 800;

function sessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) sessionStorage.setItem(SESSION_KEY, (id = crypto.randomUUID()));
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

function errorText(body: { error?: string; reason?: string }) {
  const key = (body.reason ?? body.error) as keyof typeof t.errors | undefined;
  return (key && t.errors[key]) || t.errors.error;
}

/** Minimal, safe formatting: paragraphs, "- " bullets and **bold**, rendered as React nodes, never as HTML. */
function Formatted({ text }: { text: string }) {
  const inline = (line: string) =>
    line.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>,
    );
  return (
    <>
      {text
        .trim()
        .split(/\n{2,}/)
        .map((block, i) => {
          const lines = block.split("\n");
          if (lines.every((l) => /^\s*[-*•]\s+/.test(l))) {
            return (
              <ul key={i} className="my-1 list-disc pl-5">
                {lines.map((l, j) => (
                  <li key={j}>{inline(l.replace(/^\s*[-*•]\s+/, ""))}</li>
                ))}
              </ul>
            );
          }
          return (
            <p key={i} className="not-first:mt-2">
              {lines.map((l, j) => (
                <span key={j}>
                  {inline(l)}
                  {j < lines.length - 1 && <br />}
                </span>
              ))}
            </p>
          );
        })}
    </>
  );
}

const Caret = () => <span aria-hidden className="ml-0.5 inline-block h-[1.1em] w-0.5 translate-y-0.5 animate-pulse bg-ink" />;

export default function ChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<Msg[]>(() => {
    try {
      return JSON.parse(sessionStorage.getItem(HISTORY_KEY) ?? "[]") as Msg[];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  // Verified by the server only on a session's first message.
  const [token, setToken] = useState("");
  const onToken = useCallback((value: string) => setToken(value), []);
  const abort = useRef<AbortController | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(HISTORY_KEY, JSON.stringify(messages.slice(-40)));
    } catch {}
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages]);

  useEffect(() => {
    if (!open) return;
    // On touch screens, focusing pops the keyboard over the conversation; let the visitor tap in.
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setInput("");
    setBusy(true);
    setMessages((m) => [...m, { role: "user", content: message }, { role: "assistant", content: "" }]);
    const controller = new AbortController();
    abort.current = controller;
    const patchLast = (fn: (last: Msg) => Msg) => setMessages((m) => [...m.slice(0, -1), fn(m[m.length - 1]!)]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: sessionId(), message, turnstileToken: token || undefined }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) throw new Error(errorText(await res.json().catch(() => ({}))));
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        patchLast((last) => ({ ...last, content: last.content + chunk }));
      }
      // An empty stream means both models failed after the response started.
      patchLast((last) => (last.content.trim() ? last : { role: "assistant", content: t.errors.error, error: true }));
    } catch (error) {
      if ((error as Error).name === "AbortError") patchLast((last) => ({ ...last, content: last.content || t.stopped }));
      else patchLast(() => ({ role: "assistant", content: (error as Error).message || t.errors.error, error: true }));
    } finally {
      setBusy(false);
      abort.current = null;
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(input);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send(input);
    }
  };

  return (
    <div
      id="orbact-chat"
      role="dialog"
      aria-modal="false"
      aria-labelledby="orbact-chat-title"
      inert={!open}
      data-open={open || undefined}
      className={cn(
        "fixed inset-0 z-95 flex flex-col bg-surface text-ink md:inset-auto md:right-6 md:bottom-24 md:h-[min(640px,calc(100dvh-8rem))] md:w-100 md:rounded-card md:border md:border-line md:shadow-3",
        "transition-[opacity,translate,visibility] duration-(--dur-panel) ease-(--ease-drawer) [html[data-motion=reduced]_&]:translate-y-0",
        !open && "invisible translate-y-3 opacity-0",
      )}
    >
      <header className="flex items-start gap-3 border-b border-line px-5 py-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 id="orbact-chat-title" className="text-body font-[560]">
              {t.title}
            </h2>
            <span className="rounded-pill bg-steel px-2 py-0.5 text-caption font-[560] text-steel-ink">{t.ai}</span>
          </div>
          <p className="mt-1 font-mono text-caption text-graphite">{t.disclosure}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="grid size-10 shrink-0 place-items-center rounded-pill text-graphite transition-colors duration-(--dur-hover) hover:bg-paper-sunk hover:text-ink"
        >
          <X className="size-4" aria-hidden />
        </button>
      </header>

      <div ref={logRef} role="log" aria-live="polite" className="flex-1 overflow-y-auto overscroll-contain px-5 py-5" data-lenis-prevent>
        {messages.length === 0 ? (
          <div className="flex flex-col gap-4">
            <p className="text-small text-graphite">{t.intro}</p>
            <div className="flex flex-wrap gap-2">
              {t.suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void send(s)}
                  className="rounded-pill border border-line bg-paper px-3.5 py-2 text-left text-small transition-[background-color,scale] duration-(--dur-press) hover:bg-paper-sunk active:scale-[0.97]"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <ul className="flex flex-col gap-4">
            {messages.map((m, i) => {
              const streaming = busy && i === messages.length - 1 && m.role === "assistant";
              return (
                <li
                  key={i}
                  className={cn(
                    "text-small",
                    m.role === "user" ? "max-w-[88%] self-end rounded-card-sm bg-ink px-4 py-2.5 text-paper" : "max-w-full self-start",
                    m.error && "text-accent-ink",
                  )}
                >
                  <span className="sr-only">{m.role === "user" ? t.you : t.assistant}</span>
                  {m.content ? <Formatted text={m.content} /> : <span className="sr-only">{t.thinking}</span>}
                  {streaming && <Caret />}
                  {m.error && (
                    <Link href="/contact" onClick={onClose} className="mt-2 block font-[560] text-ink underline underline-offset-4">
                      {t.contact}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <form onSubmit={onSubmit} className="border-t border-line p-3">
        <TurnstileSlot onToken={onToken} />
        <label htmlFor="orbact-chat-input" className="sr-only">
          {t.inputLabel}
        </label>
        <div className="flex items-end gap-2 rounded-field bg-paper-sunk p-2 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink">
          <textarea
            id="orbact-chat-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value.slice(0, CHAT_MAX_INPUT))}
            onKeyDown={onKeyDown}
            rows={1}
            maxLength={CHAT_MAX_INPUT}
            placeholder={t.placeholder}
            className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-small caret-accent outline-none placeholder:text-graphite"
          />
          {busy ? (
            <button type="button" onClick={() => abort.current?.abort()} aria-label={t.stop} className="grid size-10 shrink-0 place-items-center rounded-pill bg-ink text-paper">
              <Square className="size-3.5" aria-hidden />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label={t.send}
              className="grid size-10 shrink-0 place-items-center rounded-pill bg-ink text-paper transition-[opacity,scale] duration-(--dur-press) active:scale-[0.96] disabled:opacity-40"
            >
              <ArrowUp className="size-4" aria-hidden />
            </button>
          )}
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 px-2 text-caption text-graphite">
          <p>
            {t.retention}{" "}
            <Link href="/privacy" onClick={onClose} className="underline underline-offset-2">
              {t.privacy}
            </Link>
          </p>
          {input.length >= COUNTER_FROM && (
            <span className="font-mono tabular" aria-live="polite">
              {input.length}/{CHAT_MAX_INPUT}
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
