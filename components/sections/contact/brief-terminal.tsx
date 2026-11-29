"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { pagesUi } from "../services/strings";

const t = pagesUi.contact.brief;

type Brief = { type: string; service: string; budget: string; name: boolean; email: boolean; words: number };

/** The option text a select shows, or "" when the field is not on the form (the discovery-call form has no budget). */
const optionText = (form: HTMLFormElement, name: string) => {
  const el = form.elements.namedItem(name);
  return el instanceof HTMLSelectElement ? (el.selectedOptions[0]?.text ?? "") : "";
};

function readBrief(form: HTMLFormElement): Brief {
  const data = new FormData(form);
  const radio = form.querySelector<HTMLInputElement>('input[name="enquiry-type"]:checked');
  return {
    type: radio?.value ?? "",
    service: optionText(form, "service"),
    budget: optionText(form, "budget"),
    name: String(data.get("name") ?? "").trim().length > 0,
    email: /\S+@\S+\.\S+/.test(String(data.get("email") ?? "")),
    words: String(data.get("message") ?? "").trim().split(/\s+/).filter(Boolean).length,
  };
}

/**
 * A live terminal mirror of the contact form: as the visitor fills it in, the brief they are writing prints here.
 * Browser-only (nothing is sent or stored), and it shows that a name and email are present rather than echoing them.
 * Decorative for assistive tech: the form itself is the accessible source.
 */
export function BriefTerminal({ panelId }: { panelId: string }) {
  const [brief, setBrief] = useState<Brief | null>(null);

  useEffect(() => {
    const panel = document.getElementById(panelId);
    if (!panel) return;
    const read = () => {
      const form = panel.querySelector("form");
      setBrief(form ? readBrief(form) : null);
    };
    read();
    panel.addEventListener("input", read);
    panel.addEventListener("change", read);
    // The form swaps for the success panel and back after sending; re-read when that happens.
    const mo = new MutationObserver(read);
    mo.observe(panel, { childList: true, subtree: true });
    return () => {
      panel.removeEventListener("input", read);
      panel.removeEventListener("change", read);
      mo.disconnect();
    };
  }, [panelId]);

  const missing = brief
    ? [!brief.name && t.fields.name, !brief.email && t.fields.email, brief.words < 5 && t.fields.message].filter(Boolean).join(", ")
    : "";
  const ready = Boolean(brief) && !missing;
  const rows: [string, string][] = brief
    ? [
        [t.fields.service, brief.service],
        [t.fields.budget, brief.budget],
        [t.fields.contact, `${brief.name ? "✓" : "·"} ${t.fields.name}  ${brief.email ? "✓" : "·"} ${t.fields.email}`],
        [t.fields.message, t.words(brief.words)],
      ].filter((r): r is [string, string] => Boolean(r[1]))
    : [];

  return (
    <div className="flex flex-col gap-3 max-md:hidden">
      <div aria-hidden data-surface="ink" className="overflow-hidden rounded-card bg-ink text-paper shadow-ink-card">
        <div className="flex items-center justify-between gap-3 border-b border-ink-line px-5 py-3">
          <span className="text-small font-[560]">{t.title}</span>
          <span className="flex items-center gap-2 text-caption text-fog">
            <span className={cn("size-1.5 rounded-pill transition-colors duration-(--dur-ui)", ready ? "bg-accent" : "bg-fog")} />
            {ready ? t.ready : t.draft}
          </span>
        </div>
        <div className="flex min-h-[12.5rem] flex-col justify-end gap-1 px-5 py-4 font-mono text-[0.75rem] leading-[1.6]">
          {brief ? (
            <>
              <p className="truncate">
                <span className="text-accent">brief $</span> new --type {brief.type}
              </p>
              {rows.map(([k, v]) => (
                <p key={k} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-2">
                  <span className="text-fog">{`  ${k}`}</span>
                  <span className="truncate">{v}</span>
                </p>
              ))}
              <p className={cn("truncate", ready ? "text-accent" : "text-fog")}>{ready ? `  ✓ ${t.readyLine}` : `  … ${t.waiting(missing)}`}</p>
            </>
          ) : (
            <p className="text-fog">{t.idle}</p>
          )}
        </div>
      </div>
      <p className="text-caption text-graphite">{t.note}</p>
    </div>
  );
}
