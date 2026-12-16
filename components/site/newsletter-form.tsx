"use client";

import { CircleCheck } from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/field";
import { trackEvent } from "@/lib/analytics";
import { ui } from "@/lib/i18n";

type Status = "idle" | "submitting" | "success" | "invalid" | "rate_limited" | "error";

const errorText: Partial<Record<Status, string>> = {
  invalid: ui.newsletter.invalid,
  rate_limited: ui.newsletter.rateLimited,
  error: ui.newsletter.error,
};

/** Footer newsletter signup (double opt-in handled by /api/newsletter). */
export function NewsletterForm() {
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");
  const input = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLParagraphElement>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    if (!input.current?.checkValidity()) {
      setStatus("invalid");
      input.current?.focus();
      return;
    }
    setStatus("submitting");
    let next: Status = "error";
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(data.get("email") ?? "").trim(),
          company_website: String(data.get("company_website") ?? ""),
          idempotencyKey: crypto.randomUUID(),
        }),
      });
      const body = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (res.ok && body?.ok) {
        next = "success";
        trackEvent("Newsletter signup");
      }
      else if (res.status === 400 && body?.error === "invalid") next = "invalid";
      else if (res.status === 429) next = "rate_limited";
    } catch {}
    setStatus(next);
    if (next === "success") requestAnimationFrame(() => done.current?.focus());
    else if (next === "invalid") input.current?.focus();
  }

  if (status === "success") {
    return (
      <p ref={done} tabIndex={-1} role="status" className="flex items-center gap-2 text-small text-paper outline-none">
        <CircleCheck aria-hidden className="size-5 shrink-0 text-steel" strokeWidth={1.75} />
        {ui.newsletter.success}
      </p>
    );
  }

  const error = errorText[status];
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-2">
      <Label htmlFor={`${id}-email`}>{ui.newsletter.label}</Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          ref={input}
          id={`${id}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder={ui.newsletter.placeholder}
          shape="pill"
          aria-invalid={status === "invalid" || undefined}
          aria-describedby={`${id}-status ${id}-note`}
          className="sm:flex-1"
        />
        <Button type="submit" loading={status === "submitting"}>
          {status === "submitting" ? ui.newsletter.submitting : ui.newsletter.submit}
        </Button>
      </div>
      {/* Honeypot: hidden from people and assistive tech; bots that fill it are dropped server-side. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor={`${id}-hp`}>{ui.newsletter.honeypot}</label>
        <input id={`${id}-hp`} name="company_website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <div id={`${id}-status`} aria-live="polite">
        <FieldError id={`${id}-error`}>{error}</FieldError>
      </div>
      <p id={`${id}-note`} className="text-caption text-fog">
        {ui.newsletter.note}
      </p>
    </form>
  );
}
