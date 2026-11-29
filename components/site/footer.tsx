import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Keycap } from "@/components/ui/keycap";
import { getSiteSettings } from "@/lib/content";
import { ui } from "@/lib/i18n";
import { MotionToggle } from "./motion-toggle";
import { NewsletterForm } from "./newsletter-form";
import { PaletteTrigger } from "./palette-trigger";

const linkCls = "text-small text-fog transition-colors duration-(--dur-hover) hover:text-paper";

/** Ink slab footer (DESIGN.md) closing on the ghost ORBACT wordmark. */
export async function Footer() {
  const s = await getSiteSettings();
  return (
    <footer data-surface="ink" className="relative mx-3 mt-(--section-y) overflow-hidden rounded-t-panel bg-ink text-paper max-md:pb-[calc(84px+env(safe-area-inset-bottom))] md:mx-4">
      <div className="container-site grid gap-14 pt-16 md:pt-24 lg:grid-cols-12 lg:gap-6">
        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="flex flex-col gap-2">
            <h2 className="face-h3 text-h3">{ui.footer.newsletterTitle}</h2>
            <p className="text-small text-fog">{ui.footer.newsletterBody}</p>
          </div>
          <NewsletterForm />
        </div>

        <nav aria-label={ui.footer.columnsLabel} className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:col-span-6 lg:col-start-7">
          {s.footerColumns.map((col) => (
            <div key={col.title} className="flex flex-col gap-4">
              <h2 className="text-caption font-[560] text-paper">{col.title}</h2>
              <ul className="flex flex-col gap-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={linkCls}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="flex flex-col gap-4">
            <h2 className="text-caption font-[560] text-paper">{ui.footer.social}</h2>
            <ul className="flex flex-col gap-2.5">
              {s.socials.map((so) => (
                <li key={so.platform}>
                  <a href={so.url} rel="me noopener" className={linkCls}>
                    {ui.social[so.platform]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>

      <div className="container-site mt-16 md:mt-24">
        <div className="flex flex-col gap-6 border-t border-ink-line pt-6 md:flex-row md:flex-wrap md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href={`mailto:${s.contactEmail}`} className={linkCls}>
              {s.contactEmail}
            </a>
            <MotionToggle />
            <PaletteTrigger className={`${linkCls} hidden md:inline-flex`}>
              {ui.palette.hint}
              <Keycap>⌘K</Keycap>
            </PaletteTrigger>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <p className="text-small text-fog">
              © {new Date().getFullYear()} {s.name}. {ui.footer.rights}
            </p>
            <Button href="#main" variant="ghost">
              {ui.footer.backToTop}
            </Button>
          </div>
        </div>
      </div>

      {/* Pure decoration (WCAG 1.4.3 exempts it): drawn via CSS content so it isn't text in the document. */}
      <div aria-hidden="true" className="ghost-wordmark" data-text="ORBACT" />
    </footer>
  );
}
