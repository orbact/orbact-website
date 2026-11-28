"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { SmartImage } from "@/components/ui/smart-image";
import { VideoLoop } from "@/components/ui/video-loop";
import { images } from "@/lib/content/media";
import type { ImageRef, Service, ServiceSlug } from "@/lib/content/types";
import { homeUi } from "./strings";

/**
 * The three services as one large media card (the reference's grow-on-scroll "gateway" card): it scales up as it
 * enters (CSS view timeline, full motion only), with service tabs, the service's own tagline as the caption, and
 * arrows. Content comes from the CMS; the video keeps its own pause control.
 */
// Stills for services without a loop whose own photo the bento above already shows.
const REEL_STILL: Partial<Record<ServiceSlug, ImageRef>> = { robotics: images.roboticsArm };

export function MediaReel({ services }: { services: Service[] }) {
  const items = services.filter((s) => s.slug !== "custom-ai-engineering" && (s.video || s.image)).slice(0, 3);
  const [index, setIndex] = useState(0);
  const item = items[index];
  if (!item) return null;
  const go = (d: number) => setIndex((i) => (i + d + items.length) % items.length);

  return (
    <section aria-label={items.map((s) => s.shortTitle).join(", ")} className="px-3 md:px-4">
      <div className="reel reel-grow mx-auto max-w-[1600px]">
        <div className="media-mono absolute inset-0">
          {item.video ? (
            <VideoLoop key={item.slug} video={item.video} control sizes="100vw" className="size-full" />
          ) : item.image ? (
            <SmartImage key={item.slug} image={REEL_STILL[item.slug] ?? item.image} fill sizes="100vw" className="object-cover" />
          ) : null}
        </div>
        <div aria-hidden className="reel-shade" />
        <div className="absolute inset-x-0 top-0 z-2 flex items-start justify-between gap-3 p-5 md:p-8">
          <div className="flex flex-wrap gap-2">
          {items.map((s, i) => (
            <button key={s.slug} type="button" aria-pressed={i === index} onClick={() => setIndex(i)} className="reel-tab">
              {s.shortTitle}
            </button>
          ))}
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => go(-1)} aria-label="Previous service" className="btn btn-icon press">
              <ArrowLeft aria-hidden className="size-4" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next service" className="btn btn-icon press">
              <ArrowRight aria-hidden className="size-4" />
            </button>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 z-2 flex flex-col gap-5 p-5 md:p-8 md:pr-24">
          <div className="flex max-w-[34rem] flex-col items-start gap-4">
            <p className="display-face text-h2 text-surface">{item.tagline}</p>
            <Link href={`/services#${item.slug}`} className="btn btn-secondary btn-sm press">
              {homeUi.explore(item.shortTitle)}
              <ArrowUpRight aria-hidden className="size-4" />
            </Link>
          </div>
          <div aria-hidden className="flex w-full max-w-[34rem] gap-1.5">
            {items.map((s, i) => (
              <span key={s.slug} className="reel-seg" data-on={i <= index || undefined} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
