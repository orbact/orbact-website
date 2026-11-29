"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { SmartImage } from "@/components/ui/smart-image";
import { VideoLoop } from "@/components/ui/video-loop";
import type { Service, VideoRef } from "@/lib/content/types";
import { homeUi } from "./strings";

/**
 * The three services as one large media card (the reference's grow-on-scroll "gateway" card): it scales up as it
 * enters (CSS view timeline, full motion only), with service tabs, the service's own tagline as the caption, and
 * arrows. Content comes from the CMS; the video keeps its own pause control.
 */
export function MediaReel({ services, roboticsVideo }: { services: Service[]; roboticsVideo?: VideoRef }) {
  const items = services.filter((s) => s.slug !== "custom-ai-engineering" && (s.video || s.image)).slice(0, 3);
  const [index, setIndex] = useState(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const item = items[index];
  if (!item) return null;
  // The robotics service has no loop of its own; it plays the home robotics loop, not the bento's photo again.
  const video = item.video ?? (item.slug === "robotics" ? roboticsVideo : undefined);
  const go = (d: number) => setIndex((i) => (i + d + items.length) % items.length);

  return (
    <section aria-label={items.map((s) => s.shortTitle).join(", ")} className="px-3 md:px-4">
      <div
        className="reel reel-grow mx-auto max-w-[1600px]"
        // Phones: swipe the card to change service.
        onPointerDown={(e) => {
          swipe.current = e.pointerType === "touch" && window.matchMedia("(max-width: 767px)").matches ? { x: e.clientX, y: e.clientY } : null;
        }}
        onPointerUp={(e) => {
          const s = swipe.current;
          swipe.current = null;
          if (!s) return;
          const dx = e.clientX - s.x;
          if (Math.abs(dx) < 50 || Math.abs(e.clientY - s.y) > 40) return;
          go(dx < 0 ? 1 : -1);
          navigator.vibrate?.(8);
        }}
        onPointerCancel={() => {
          swipe.current = null;
        }}
      >
        <div className="absolute inset-0">
          {video ? (
            <VideoLoop key={item.slug} video={video} control sizes="100vw" className="size-full" />
          ) : item.image ? (
            <SmartImage key={item.slug} image={item.image} fill sizes="100vw" className="object-cover" />
          ) : null}
        </div>
        <div aria-hidden className="reel-shade" />
        <div className="absolute inset-x-0 top-0 z-2 flex items-start justify-between gap-3 p-5 md:p-8">
          <div className="flex flex-wrap gap-2 max-md:min-w-0 max-md:flex-nowrap max-md:overflow-x-auto max-md:[scrollbar-width:none]">
          {items.map((s, i) => (
            <button key={s.slug} type="button" aria-pressed={i === index} onClick={() => setIndex(i)} className="reel-tab">
              {s.shortTitle}
            </button>
          ))}
          </div>
          <div className="flex shrink-0 gap-2 max-md:hidden">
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
