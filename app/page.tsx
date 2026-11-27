import { RING_PATH } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { getSiteSettings } from "@/lib/content";

// shortcut: placeholder home that exercises the shell primitives; replaced by the real Home sections later.
export default async function Home() {
  const s = await getSiteSettings();
  const services = s.footerColumns[0]?.links.slice(0, 3).map((l) => l.label).join(" · ");
  const explore = s.nav[0];
  const [first, ...rest] = s.tagline.split(" ");

  return (
    <section className="relative mx-3 mt-3 grid min-h-[calc(100svh-24px)] place-items-center overflow-hidden rounded-panel bg-paper-sunk md:mx-4 md:mt-4 md:min-h-[calc(100svh-32px)]">
      <div aria-hidden className="absolute inset-0 bg-(image:--grad-hero) opacity-70 blur-[60px]" />
      <svg
        aria-hidden="true"
        viewBox="0 0 200 200"
        className="pointer-events-none absolute top-1/2 left-1/2 w-[150vw] max-w-[760px] -translate-1/2 text-rose/15 md:w-[70vw]"
      >
        <path d={RING_PATH} fill="currentColor" />
      </svg>
      <div className="container-site relative flex flex-col items-center gap-7 py-32 text-center">
        {services && <Tag>{services}</Tag>}
        <h1 className="display-face-xl text-display-xl">
          {first}
          <br />
          {rest.join(" ")}
        </h1>
        <p className="text-lead max-w-[46ch] text-graphite">{s.seo.description ?? s.description}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button href={s.primaryCta.href} magnetic arrow>
            {s.primaryCta.label}
          </Button>
          {explore && (
            <Button href={explore.href} variant="secondary">
              {explore.label}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
