import { Link2Off, Mail } from "lucide-react";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { ui } from "@/lib/i18n";
import { confirmTokenSchema } from "@/lib/validation/newsletter";
import { noindex, StatusPanel } from "../status-panel";

export const metadata: Metadata = { title: ui.newsletterPages.confirmTitle, robots: noindex };

const t = ui.newsletterPages;

/**
 * The link n8n emails. Confirming is a POST behind a button (app/api/newsletter/confirm), because mail link
 * scanners fetch GET links and would confirm subscriptions nobody asked for. The route redirects to /newsletter.
 */
export default async function ConfirmPage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const token = confirmTokenSchema.safeParse((await searchParams).token);
  if (!token.success) {
    return (
      <StatusPanel Icon={Link2Off} title={t.states.invalid.heading}>
        <p className="text-lead text-graphite">{t.states.invalid.body}</p>
        <Button href="/" variant="secondary">
          {t.home}
        </Button>
      </StatusPanel>
    );
  }
  return (
    <StatusPanel Icon={Mail} title={t.confirmHeading}>
      <p className="text-lead text-graphite">{t.confirmBody}</p>
      <form method="post" action="/api/newsletter/confirm">
        <input type="hidden" name="token" value={token.data} />
        <Button type="submit" arrow>
          {t.confirmSubmit}
        </Button>
      </form>
    </StatusPanel>
  );
}
