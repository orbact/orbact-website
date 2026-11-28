import { Link2Off, MailX } from "lucide-react";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { getSiteSettings } from "@/lib/content";
import { ui } from "@/lib/i18n";
import { verifyUnsubscribe } from "@/lib/security/unsubscribe";
import { noindex, StatusPanel } from "../status-panel";

export const metadata: Metadata = { title: ui.newsletterPages.unsubscribeTitle, robots: noindex };

const t = ui.newsletterPages;

/**
 * The signed List-Unsubscribe link (?id=&sig=, see lib/security/unsubscribe). Unsubscribing is a POST behind a
 * button, like confirming, so link scanners never unsubscribe anyone. The route redirects to /newsletter.
 */
export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ id?: string | string[]; sig?: string | string[] }> }) {
  const { id, sig } = await searchParams;
  if (!verifyUnsubscribe(id, sig) || typeof sig !== "string") {
    const { contactEmail } = await getSiteSettings();
    return (
      <StatusPanel Icon={Link2Off} title={t.states.invalid.heading}>
        <p className="text-lead text-graphite">
          {t.unsubscribeInvalid}{" "}
          <a href={`mailto:${contactEmail}`} className="text-accent-ink underline decoration-1 underline-offset-4 hover:decoration-2">
            {contactEmail}
          </a>
        </p>
        <Button href="/" variant="secondary">
          {t.home}
        </Button>
      </StatusPanel>
    );
  }
  return (
    <StatusPanel Icon={MailX} title={t.unsubscribeHeading}>
      <p className="text-lead text-graphite">{t.unsubscribeBody}</p>
      <form method="post" action="/api/newsletter/unsubscribe">
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="sig" value={sig} />
        <Button type="submit">{t.unsubscribeSubmit}</Button>
      </form>
    </StatusPanel>
  );
}
