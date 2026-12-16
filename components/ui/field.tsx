import { CircleAlert } from "lucide-react";
import type { ComponentProps, LabelHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Form primitives (DESIGN.md). Labels are always visible; errors are icon + text linked via aria-describedby. */

const fieldBase = cn(
  "w-full border border-line bg-paper-sunk text-body text-ink transition-colors duration-(--dur-hover) placeholder:text-graphite",
  "focus:bg-surface aria-invalid:border-accent-ink",
  "in-data-[surface=ink]:border-ink-line in-data-[surface=ink]:bg-ink-raised in-data-[surface=ink]:text-paper in-data-[surface=ink]:placeholder:text-fog in-data-[surface=ink]:aria-invalid:border-accent",
);

export function Label({ className, ...rest }: LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("text-caption font-[560] text-ink in-data-[surface=ink]:text-paper", className)} {...rest} />;
}

export function Input({
  shape = "field",
  className,
  ...rest
}: ComponentProps<"input"> & { shape?: "field" | "pill" }) {
  return <input className={cn(fieldBase, "h-12 px-4", shape === "pill" ? "rounded-pill px-5" : "rounded-field", className)} {...rest} />;
}

export function Textarea({ className, ...rest }: ComponentProps<"textarea">) {
  return <textarea className={cn(fieldBase, "min-h-36 rounded-field px-4 py-3", className)} {...rest} />;
}

export function FieldError({ id, children, className }: { id: string; children?: ReactNode; className?: string }) {
  if (!children) return null;
  return (
    <p id={id} className={cn("flex items-center gap-1.5 text-small text-accent-ink in-data-[surface=ink]:text-accent", className)}>
      <CircleAlert aria-hidden className="size-4 shrink-0" strokeWidth={1.75} />
      {children}
    </p>
  );
}

type Option = { value: string; label: string };

/**
 * Segmented control on native radios: arrow keys, form submission and labels work without JS.
 * Use it for small exclusive choices (e.g. "Send a message" / "Request a discovery call").
 */
export function SegmentedControl({
  name,
  legend,
  options,
  value,
  defaultValue,
  onValueChange,
  className,
}: {
  name: string;
  legend: string;
  options: Option[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
}) {
  return (
    <fieldset className={cn("inline-flex flex-wrap gap-1 rounded-pill bg-paper-sunk p-1 in-data-[surface=ink]:bg-ink-raised", className)}>
      <legend className="sr-only">{legend}</legend>
      {options.map((o) => (
        <label key={o.value} className="relative">
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={value === undefined ? undefined : value === o.value}
            defaultChecked={defaultValue === undefined ? undefined : defaultValue === o.value}
            onChange={(e) => e.target.checked && onValueChange?.(o.value)}
            className="peer sr-only"
          />
          <span
            className={cn(
              "flex h-10 cursor-pointer items-center rounded-pill px-4 text-small font-[560] text-graphite transition-colors duration-(--dur-hover) select-none",
              "hover:text-ink peer-checked:bg-ink peer-checked:text-paper peer-checked:shadow-btn-ink peer-checked:hover:text-paper",
              "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-ink in-data-[surface=ink]:peer-focus-visible:outline-steel",
              "in-data-[surface=ink]:text-fog in-data-[surface=ink]:peer-checked:bg-paper in-data-[surface=ink]:peer-checked:text-ink",
            )}
          >
            {o.label}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
