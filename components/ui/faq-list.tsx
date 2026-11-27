import { Minus, Plus } from "lucide-react";
import { Accordion } from "radix-ui";
import type { Faq } from "@/lib/content/types";
import { cn } from "@/lib/utils";

/**
 * FAQ as stacked pill rows (DESIGN.md §5.9) on Radix Accordion. The row shape cross-fades pill → card radius
 * via two opacity layers; content opens with the single allowed grid-rows transition (instant under reduced motion).
 */
export function FaqList({ items, className }: { items: Pick<Faq, "question" | "answer">[]; className?: string }) {
  return (
    <Accordion.Root type="single" collapsible className={cn("flex flex-col gap-3", className)}>
      {items.map((item, i) => (
        <Accordion.Item key={item.question} value={`faq-${i}`} className="faq-item">
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full items-center justify-between gap-6 rounded-pill py-3 pr-3 pl-6 text-left text-small font-[560] text-ink md:pl-7">
              {item.question}
              <span
                aria-hidden
                className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-paper transition-transform duration-(--dur-ui) ease-out group-hover:scale-105"
              >
                <Plus className="size-4 group-data-[state=open]:hidden" strokeWidth={2} />
                <Minus className="hidden size-4 group-data-[state=open]:block" strokeWidth={2} />
              </span>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="faq-content">
            <div className="min-h-0 overflow-hidden">
              <div className="flex max-w-[68ch] flex-col gap-3 px-6 pb-6 text-small text-graphite md:px-7">
                {item.answer.split(/\n{2,}/).map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </div>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
