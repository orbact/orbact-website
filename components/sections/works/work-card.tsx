import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ClipReveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { SmartImage } from "@/components/ui/smart-image";
import type { Work } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { pagesUi } from "../services/strings";
import "../services/inner.css";

const t = pagesUi.works;

/** Work card (DESIGN.md): 16:10 media with the mandatory status badge, title, then a Service · Industry · Deliverables meta row. */
export function WorkCard({
  work,
  serviceLabels,
  aboveFold,
  className,
}: {
  work: Work;
  serviceLabels: Record<string, string>;
  /** First-row cards: CSS clip on load and a priority image instead of the on-view ClipReveal (never hide LCP until hydration). */
  aboveFold?: boolean;
  className?: string;
}) {
  const meta = [
    { label: t.service, value: work.services.map((s) => serviceLabels[s] ?? s).join(" · ") },
    { label: t.industry, value: work.industry },
    { label: t.deliverables, value: work.deliverables.slice(0, 2).join(", ") },
  ];
  // Wrapper takes the reveal scale; the img inside takes the hover zoom.
  const media = (priority: boolean) => (
    <>
      <div className="absolute inset-0">
        <SmartImage image={work.hero} fill priority={priority} sizes="(min-width: 1024px) 46vw, 100vw" className="object-cover" data-color="" />
      </div>
      {/* Fine pointers: the build's system outline slides up over the picture on hover or keyboard focus (inner.css). */}
      <div aria-hidden className="work-spec absolute inset-x-2 bottom-2 z-2 rounded-card-sm bg-ink p-4 text-paper shadow-ink-card">
        <p className="mb-2 text-caption text-fog">{t.sections.system}</p>
        <ol className="flex flex-col gap-1.5">
          {work.system.slice(0, 3).map((s, i) => (
            <li key={s} className="flex items-start gap-2.5 text-small">
              <span className={cn("mt-2 size-1.5 shrink-0 rounded-full", i === 0 ? "bg-accent" : "bg-fog")} />
              <span className="line-clamp-1">{s}</span>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
  return (
    // Container query: a card given the full row (odd count) lays out media left, details right.
    <article
      className={cn(
        "stretched-host zoom-host lift-host group relative flex flex-col gap-5 rounded-card @4xl:grid @4xl:grid-cols-12 @4xl:items-center @4xl:gap-6",
        className,
      )}
    >
      <div className="relative @4xl:col-span-7">
        {aboveFold ? (
          <div className="media-enter zoom-media relative aspect-16/10 overflow-hidden rounded-card-sm bg-paper-sunk [--clip-r:var(--radius-card-sm)]">
            {media(true)}
          </div>
        ) : (
          <ClipReveal className="zoom-media relative aspect-16/10 rounded-card-sm bg-paper-sunk">{media(false)}</ClipReveal>
        )}
        <Badge status={work.status} className="absolute top-4 left-4 z-2" />
      </div>
      <div className="flex flex-col gap-5 @4xl:col-span-5">
        <div className="flex items-start justify-between gap-6">
          <h2 className="face-h3 text-h3 line-clamp-2 min-h-[2lh] @4xl:min-h-0">
            <Link href={`/works/${work.slug}`} className="stretched-link rounded-[4px]">
              {work.title}
            </Link>
          </h2>
          <span
            aria-hidden
            className="btn-icon btn grid shrink-0 place-items-center transition-transform duration-(--dur-hover) ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          >
            <ArrowUpRight className="size-4" strokeWidth={1.75} />
          </span>
        </div>
        <dl className="grid gap-3 border-t border-line pt-4 sm:grid-cols-3 sm:gap-4 max-md:flex max-md:flex-wrap max-md:items-baseline max-md:gap-x-4 max-md:gap-y-1.5 max-md:pt-3 @4xl:grid-cols-1">
          {meta.map((m) => (
            <div key={m.label} className="flex flex-col gap-1 max-md:flex-row max-md:items-baseline max-md:gap-1.5">
              <dt className="text-caption text-graphite">{m.label}</dt>
              <dd className="text-small">{m.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
