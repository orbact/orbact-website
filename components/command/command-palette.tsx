"use client";

import { Command } from "cmdk";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CalendarDays,
  CirclePause,
  CornerDownLeft,
  FileText,
  FolderOpen,
  Layers,
  MessageCircle,
  Search,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import { useEffect, type RefObject } from "react";
import { Keycap } from "@/components/ui/keycap";
import { ui } from "@/lib/i18n";
import { useMotionForced, useMotionLevel } from "@/lib/motion/hooks";
import { setMotionPreference } from "@/lib/motion/level";
import { getLenis } from "@/lib/motion/scroll";
import type { PaletteData } from "./command-listener";

const DISCOVERY_HREF = "/contact?type=discovery";
const icon = "size-[18px] shrink-0 text-graphite group-data-[selected=true]:text-ink";

/**
 * Command palette (DESIGN.md §5.12): cmdk inside a Radix Dialog. Keyboard-initiated and high frequency, so it
 * opens and closes with no animation. Arrow keys, Home/End and Enter come from cmdk; Esc and the focus trap from Radix.
 */
export default function CommandPalette({
  open,
  onOpenChange,
  data,
  returnFocus,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: PaletteData;
  returnFocus: RefObject<HTMLElement | null>;
}) {
  const router = useRouter();
  const reduced = useMotionLevel() === "reduced";
  const forced = useMotionForced();

  // Lenis would keep scrolling the page under the scrim; native scroll inside the list is all we want.
  useEffect(() => {
    if (!open) return;
    const lenis = getLenis();
    lenis?.stop();
    return () => lenis?.start();
  }, [open]);

  const go = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };
  // Close first so focus returns to the trigger, then let the target (e.g. the chat panel) take it.
  const run = (fn: () => void) => {
    onOpenChange(false);
    requestAnimationFrame(fn);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-90 bg-ink/30" />
        <Dialog.Content
          aria-describedby={undefined}
          onCloseAutoFocus={(e) => {
            // Opened by shortcut or event, there is no Radix trigger: hand focus back to what had it.
            const el = returnFocus.current;
            if (!el?.isConnected) return;
            e.preventDefault();
            el.focus({ preventScroll: true });
          }}
          className="fixed top-[12svh] left-1/2 z-90 w-[min(40rem,calc(100vw-24px))] -translate-x-1/2 overflow-hidden rounded-card-sm border border-line bg-surface text-ink shadow-3 outline-none"
        >
          <Dialog.Title className="sr-only">{ui.palette.title}</Dialog.Title>
          <Command label={ui.palette.title} loop>
            <div className="flex h-14 items-center gap-3 border-b border-line px-4">
              <Search aria-hidden className="size-5 shrink-0 text-graphite" strokeWidth={1.75} />
              <Command.Input
                placeholder={ui.palette.placeholder}
                className="h-full min-w-0 flex-1 bg-transparent text-body text-ink caret-accent outline-none placeholder:text-graphite"
              />
            </div>
            <Command.List
              data-lenis-prevent=""
              className="max-h-[min(26rem,58svh)] scroll-py-2 overflow-y-auto overscroll-contain p-2 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:text-caption [&_[cmdk-group-heading]]:font-[560] [&_[cmdk-group-heading]]:text-graphite"
            >
              <Command.Empty className="px-3 py-10 text-center text-small text-graphite">{ui.palette.empty}</Command.Empty>

              <Command.Group heading={ui.palette.groups.pages}>
                {data.pages.map((p) => (
                  <Row key={p.href} Icon={FileText} label={p.label} keywords={p.keywords} onSelect={() => go(p.href)} />
                ))}
              </Command.Group>

              <Command.Group heading={ui.palette.groups.services}>
                {data.services.map((s) => (
                  <Row key={s.href} Icon={Layers} label={s.label} keywords={s.keywords} onSelect={() => go(s.href)} />
                ))}
              </Command.Group>

              {data.works.length > 0 && (
                <Command.Group heading={ui.palette.groups.works}>
                  {data.works.map((w) => (
                    <Row key={w.href} Icon={FolderOpen} label={w.label} meta={w.meta} keywords={w.keywords} onSelect={() => go(w.href)} />
                  ))}
                </Command.Group>
              )}

              <Command.Group heading={ui.palette.groups.actions}>
                <Row Icon={ArrowRight} label={data.primaryCta.label} onSelect={() => go(data.primaryCta.href)} />
                <Row Icon={CalendarDays} label={ui.palette.discovery} onSelect={() => go(DISCOVERY_HREF)} />
                <Row
                  Icon={MessageCircle}
                  label={ui.palette.assistant}
                  keywords={["chat", "help", "ai"]}
                  onSelect={() => run(() => window.dispatchEvent(new CustomEvent("orbact:open-chat")))}
                />
                {/* A switch, so it stays open and shows the new state. */}
                <Row
                  Icon={CirclePause}
                  label={ui.palette.reduceMotion}
                  meta={forced ? ui.palette.forced : reduced ? ui.palette.on : ui.palette.off}
                  keywords={["animation", "accessibility", "pause"]}
                  disabled={forced}
                  onSelect={() => setMotionPreference(reduced ? "full" : "reduced")}
                />
              </Command.Group>
            </Command.List>

            <div aria-hidden="true" className="hidden h-11 items-center justify-end gap-5 border-t border-line px-4 text-caption text-graphite md:flex">
              <span className="flex items-center gap-1.5">
                <Keycap>
                  <ArrowUp className="size-3" strokeWidth={2} />
                </Keycap>
                <Keycap>
                  <ArrowDown className="size-3" strokeWidth={2} />
                </Keycap>
                {ui.palette.navigate}
              </span>
              <span className="flex items-center gap-1.5">
                <Keycap>
                  <CornerDownLeft className="size-3" strokeWidth={2} />
                </Keycap>
                {ui.palette.select}
              </span>
              <span className="flex items-center gap-1.5">
                <Keycap>Esc</Keycap>
                {ui.palette.close}
              </span>
            </div>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Row({
  Icon,
  label,
  meta,
  keywords,
  disabled,
  onSelect,
}: {
  Icon: LucideIcon;
  label: string;
  meta?: string;
  keywords?: string[];
  disabled?: boolean;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      value={label}
      keywords={keywords}
      disabled={disabled}
      onSelect={onSelect}
      className="group flex min-h-11 cursor-pointer items-center gap-3 rounded-field px-3 text-small font-[520] text-ink select-none data-[disabled=true]:cursor-default data-[disabled=true]:opacity-50 data-[selected=true]:bg-paper-sunk"
    >
      <Icon aria-hidden className={icon} strokeWidth={1.75} />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {meta && <span className="shrink-0 text-caption text-graphite">{meta}</span>}
      {/* Wrapper carries the visibility: Keycap's own inline-flex would beat a `hidden` passed to it. */}
      <span className="hidden md:group-data-[selected=true]:flex">
        <Keycap>
          <CornerDownLeft aria-hidden className="size-3" strokeWidth={2} />
        </Keycap>
      </span>
    </Command.Item>
  );
}
