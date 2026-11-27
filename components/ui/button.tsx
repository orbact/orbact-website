import Link from "next/link";
import { ArrowRight, LoaderCircle } from "lucide-react";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";
import { Magnetic } from "@/components/motion/magnetic";
import { cn } from "@/lib/utils";

type Base = {
  variant?: "primary" | "secondary" | "ghost" | "icon";
  size?: "sm" | "md";
  /** Trailing arrow that nudges 2px on hover. Ghost links get one by default. */
  arrow?: boolean;
  /** Pull toward the pointer (primary CTAs only, DESIGN.md §6.5). */
  magnetic?: boolean;
  loading?: boolean;
  className?: string;
  children?: ReactNode;
};
type LinkButtonProps = Base & Omit<ComponentProps<typeof Link>, keyof Base> & { href: string };
type NativeButtonProps = Base & Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof Base> & { href?: undefined };
export type ButtonProps = LinkButtonProps | NativeButtonProps;

/** Pill button (DESIGN.md §5.2). Pass `href` to render a next/link. Icon buttons need an aria-label. */
export function Button(props: ButtonProps) {
  const { variant = "primary", size = "md", arrow, magnetic, loading, className, children, ...rest } = props;
  const showArrow = arrow ?? variant === "ghost";
  const cls = cn("btn press", `btn-${variant}`, variant !== "ghost" && variant !== "icon" && `btn-${size}`, className);
  const inner = (
    <>
      <span className="btn-label">{children}</span>
      {showArrow && <ArrowRight aria-hidden className="btn-arrow size-4" strokeWidth={1.75} />}
      {loading && <LoaderCircle aria-hidden className="btn-spinner animate-spin" strokeWidth={2} />}
    </>
  );

  let el: ReactNode;
  if (rest.href?.startsWith("#")) {
    // In-page anchors stay native so the browser (or MotionProvider) moves focus to the target.
    const { href, ...anchorProps } = rest as Omit<LinkButtonProps, keyof Base>;
    el = (
      <a href={href} {...(anchorProps as ComponentProps<"a">)} className={cls}>
        {inner}
      </a>
    );
  } else if (rest.href !== undefined) {
    const linkProps = rest as Omit<LinkButtonProps, keyof Base>;
    el = (
      <Link {...linkProps} className={cls} data-loading={loading || undefined}>
        {inner}
      </Link>
    );
  } else {
    const { type = "button", disabled, ...btnProps } = rest as Omit<NativeButtonProps, keyof Base>;
    el = (
      <button
        type={type}
        {...btnProps}
        disabled={disabled}
        aria-disabled={loading || undefined}
        aria-busy={loading || undefined}
        data-loading={loading || undefined}
        className={cls}
      >
        {inner}
      </button>
    );
  }
  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}
