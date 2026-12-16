"use client";

import Link from "next/link";
import { ChevronDown, CircleCheck } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label, SegmentedControl, Textarea } from "@/components/ui/field";
import type { ContactInput } from "@/lib/validation/contact";
import { contactClientSchema } from "@/lib/validation/contact-client";
import { BUDGET_RANGES, SERVICE_INTERESTS } from "@/lib/validation/contact-options";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { contactFormUi as t } from "./strings";
import { TurnstileSlot } from "./turnstile-slot";

export type EnquiryType = "message" | "discovery";
type ServiceValue = (typeof SERVICE_INTERESTS)[number];
type Errors = Partial<Record<string, string>>;
type Status = "idle" | "submitting" | "success";

/** DOM order, so "focus the first invalid field" lands where the eye starts. */
const FIELD_ORDER = ["name", "email", "company", "service", "budget", "message", "preferredTimes"] as const;

/** Client-only: the server cannot know the visitor's zone, so the field is filled on mount (and left alone after). */
const prefillZone = (el: HTMLInputElement | null) => {
  if (!el || el.value) return;
  try {
    el.value = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {}
};

const selectCls = cn(
  "h-12 w-full appearance-none rounded-field border border-line bg-paper-sunk pr-10 pl-4 text-small text-ink sm:text-body transition-colors duration-(--dur-hover)",
  "focus:bg-surface aria-invalid:border-accent-ink",
);

function Field({ id, label, optional, error, hint, children }: { id: string; label: string; optional?: boolean; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>
        {label} {optional && <span className="font-normal text-graphite">{t.optional}</span>}
      </Label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-caption text-graphite">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

/**
 * Contact + discovery-call form (DESIGN.md). Posts JSON to /api/contact matching lib/validation/contact.ts.
 * The shared Zod schema gives field-level errors before the request; the server stays the authority.
 */
export function ContactForm({
  defaultType = "message",
  services,
  contactEmail,
  nextSteps,
  bookingUrl,
}: {
  defaultType?: EnquiryType;
  /** Labels for the CMS services, keyed by slug; "not-sure" is added here. */
  services: Partial<Record<ServiceValue, string>>;
  contactEmail: string;
  nextSteps: string[];
  /** Optional booking page; shown in the discovery-call panel only when set. */
  bookingUrl?: string;
}) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const attempt = useRef<{ key: string; body: string } | null>(null);
  const [type, setType] = useState<EnquiryType>(defaultType);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [reference, setReference] = useState<string | null>(null);
  const [token, setToken] = useState("");
  const onToken = useCallback((v: string) => setToken(v), []);
  const discovery = type === "discovery";

  useEffect(() => {
    if (status === "success") heading.current?.focus();
  }, [status]);

  const fid = (name: string) => `${id}-${name}`;
  const a11y = (name: string, hint?: boolean) => ({
    id: fid(name),
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${fid(name)}-error` : hint ? `${fid(name)}-hint` : undefined,
  });

  const focusFirst = (errs: Errors) => {
    const first = FIELD_ORDER.find((f) => errs[f]);
    if (first) form.current?.querySelector<HTMLElement>(`#${CSS.escape(fid(first))}`)?.focus();
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    const fd = new FormData(e.currentTarget);
    const str = (k: string) => String(fd.get(k) ?? "");
    const days = fd.getAll("days").map(String);
    const tz = str("timezone").trim();

    const fields = {
      name: str("name"),
      email: str("email"),
      company: str("company"),
      service: str("service") as ServiceValue,
      budget: str("budget") as ContactInput["budget"],
      message: str("message"),
      discoveryCall: discovery,
      preferredTimes: discovery ? [days.length ? days.join(", ") : t.anyDay, tz].filter(Boolean).join(" · ") : "",
      company_website: str("company_website"),
    };
    // Same payload as the last failed try → same key, so a retry after a lost response cannot create a duplicate.
    const body = JSON.stringify(fields);
    if (attempt.current?.body !== body) attempt.current = { key: crypto.randomUUID(), body };
    const payload: ContactInput = { ...fields, turnstileToken: token || undefined, idempotencyKey: attempt.current.key };

    const parsed = contactClientSchema.safeParse(payload);
    if (!parsed.success) {
      const errs: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        errs[key] ??= issue.message;
      }
      setErrors(errs);
      setFormError(t.checkFields);
      focusFirst(errs);
      return;
    }

    setErrors({});
    setFormError("");
    setStatus("submitting");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; id?: string; error?: string; fields?: string[] } | null;
      if (res.ok && data?.ok) {
        setReference(data.id ? data.id.slice(0, 8).toUpperCase() : null);
        attempt.current = null;
        trackEvent("Contact sent", { type: discovery ? "discovery" : "message", service: fields.service || "unspecified" });
        setStatus("success");
        return;
      }
      setStatus("idle");
      if (res.status === 400 && data?.fields?.length) {
        const errs: Errors = {};
        for (const f of data.fields) errs[f] = t.fieldFallback[f] ?? t.checkFields;
        setErrors(errs);
        setFormError(t.checkFields);
        focusFirst(errs);
      } else if (res.status === 429) setFormError(t.rateLimited(contactEmail));
      else if (res.status === 403) setFormError(t.forbidden(contactEmail));
      else setFormError(t.error(contactEmail));
    } catch {
      setStatus("idle");
      setFormError(t.network(contactEmail));
    }
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-start gap-6 py-4" role="status">
        <span className="grid size-12 place-items-center rounded-full bg-steel text-steel-ink">
          <CircleCheck aria-hidden className="size-6" strokeWidth={1.75} />
        </span>
        <h2 ref={heading} tabIndex={-1} className="face-h2 text-h2 outline-none">
          {t.success[type]}
        </h2>
        <p className="max-w-[46ch] text-graphite">{t.success.body}</p>
        {nextSteps.length > 0 && (
          <div className="flex w-full flex-col gap-3">
            <h3 className="text-small font-[560] text-graphite">{t.success.next}</h3>
            <ol className="flex flex-col gap-2">
              {nextSteps.map((s, i) => (
                <li key={s} className="flex items-center gap-3 border-t border-line pt-2 text-small">
                  <span className="font-mono text-caption text-graphite tabular">{String(i + 1).padStart(2, "0")}</span>
                  {s}
                </li>
              ))}
            </ol>
          </div>
        )}
        {reference && (
          <p className="text-small text-graphite">
            {t.success.reference}: <span className="font-mono text-ink">{reference}</span>
          </p>
        )}
        <Button
          variant="secondary"
          onClick={() => {
            setReference(null);
            setStatus("idle");
          }}
        >
          {t.success.again}
        </Button>
      </div>
    );
  }

  const serviceOptions = SERVICE_INTERESTS.map((v) => ({ value: v, label: v === "not-sure" ? t.notSure : (services[v] ?? v) }));

  return (
    <form ref={form} onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <SegmentedControl
        name="enquiry-type"
        legend={t.typeLegend}
        value={type}
        onValueChange={(v) => setType(v as EnquiryType)}
        options={[
          { value: "message", label: t.types.message },
          { value: "discovery", label: t.types.discovery },
        ]}
        className="self-start max-sm:w-full max-sm:flex-col max-sm:rounded-card-sm [&_label>span]:justify-center"
      />

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id={fid("name")} label={t.name} error={errors.name}>
          <Input {...a11y("name")} autoComplete="name" required maxLength={120} />
        </Field>
        <Field id={fid("email")} label={t.email} error={errors.email}>
          <Input {...a11y("email")} type="email" inputMode="email" autoComplete="email" required maxLength={254} />
        </Field>
      </div>

      <Field id={fid("company")} label={t.company} optional error={errors.company}>
        <Input {...a11y("company")} autoComplete="organization" maxLength={160} />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id={fid("service")} label={t.service} error={errors.service}>
          <div className="relative">
            <select {...a11y("service")} defaultValue="not-sure" className={selectCls}>
              {serviceOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-graphite" />
          </div>
        </Field>
        <Field id={fid("budget")} label={t.budget} optional error={errors.budget}>
          <div className="relative">
            <select {...a11y("budget")} defaultValue="undisclosed" className={selectCls}>
              {BUDGET_RANGES.map((b) => (
                <option key={b} value={b}>
                  {t.budgets[b]}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-graphite" />
          </div>
        </Field>
      </div>

      <Field id={fid("message")} label={t.message} error={errors.message} hint={t.messageHint}>
        <Textarea {...a11y("message", true)} required rows={5} maxLength={4000} placeholder={t.messagePlaceholder} className="resize-y" />
      </Field>

      {discovery && (
        <div className="flex flex-col gap-6 rounded-card-sm bg-paper-sunk p-5">
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3 text-caption font-[560] text-ink">{t.daysLegend}</legend>
            <div className="flex flex-wrap gap-2">
              {t.days.map((d) => (
                <label key={d} className="relative">
                  <input type="checkbox" name="days" value={d} className="peer sr-only" />
                  <span
                    className={cn(
                      "press flex h-10 cursor-pointer items-center rounded-pill bg-surface px-4 text-small font-[560] text-ink shadow-1 transition-colors duration-(--dur-hover) select-none",
                      "peer-checked:bg-ink peer-checked:text-paper peer-checked:shadow-btn-ink",
                      "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-ink in-data-[surface=ink]:peer-focus-visible:outline-steel",
                    )}
                  >
                    {d}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <Field id={fid("preferredTimes")} label={t.timezone} error={errors.preferredTimes} hint={t.timezoneHint}>
            <Input
              id={fid("preferredTimes")}
              name="timezone"
              defaultValue=""
              ref={prefillZone}
              autoComplete="off"
              maxLength={80}
              aria-invalid={errors.preferredTimes ? true : undefined}
              aria-describedby={errors.preferredTimes ? `${fid("preferredTimes")}-error` : `${fid("preferredTimes")}-hint`}
              className="bg-surface"
            />
          </Field>
          {bookingUrl && (
            <p className="text-caption text-graphite">
              {t.bookingLead}{" "}
              <a href={bookingUrl} target="_blank" rel="noopener noreferrer" className="text-accent-ink underline underline-offset-4">
                {t.bookingLink}
                <span className="sr-only"> {t.opensNewTab}</span>
              </a>
            </p>
          )}
        </div>
      )}

      {/* Honeypot: hidden from people and assistive tech; the API answers "ok" and stores nothing when it is filled. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor={fid("hp")}>{t.honeypot}</label>
        <input id={fid("hp")} name="company_website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <TurnstileSlot onToken={onToken} />

      <div id={`${id}-status`} role="alert" className="empty:hidden">
        {formError && <FieldError id={`${id}-form-error`}>{formError}</FieldError>}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-caption text-graphite">
          {t.privacy}{" "}
          <Link href="/privacy" className="text-accent-ink underline underline-offset-4">
            {t.privacyLink}
          </Link>
        </p>
        <Button type="submit" arrow loading={status === "submitting"} className="max-sm:w-full">
          {status === "submitting" ? t.submitting : t.submit[type]}
        </Button>
      </div>
    </form>
  );
}
