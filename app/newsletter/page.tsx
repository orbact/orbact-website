import { CircleCheck, Link2Off, MailX } from "lucide-react";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { ui } from "@/lib/i18n";
import { noindex, StatusPanel } from "./status-panel";

export const metadata: Metadata = { title: ui.newsletterPages.statusTitle, robots: noindex };

const t = ui.newsletterPages;
const states = {
  confirmed: { Icon: CircleCheck, tone: "steel", ...t.states.confirmed },
  unsubscribed: { Icon: MailX, tone: "plain", ...t.states.unsubscribed },
  invalid: { Icon: Link2Off, tone: "plain", ...t.states.invalid },
} as const;

/** Where the confirm and unsubscribe routes redirect: /newsletter?state=confirmed|unsubscribed|invalid. */
export default async function NewsletterStatusPage({ searchParams }: { searchParams: Promise<{ state?: string | string[] }> }) {
  const { state } = await searchParams;
  const s = state === "confirmed" || state === "unsubscribed" ? states[state] : states.invalid;
  return (
    <StatusPanel Icon={s.Icon} tone={s.tone} title={s.heading}>
      <p role="status" className="text-lead text-graphite">
        {s.body}
      </p>
      <Button href="/" variant="secondary">
        {t.home}
      </Button>
    </StatusPanel>
  );
}
