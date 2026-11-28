"use client";

import { usePathname } from "next/navigation";
import { ViewTransition } from "react";
import "./page-transition.css";

/**
 * Page transitions (DESIGN.md §6.5). A new <ViewTransition> fiber placed in a navigation commit makes React start
 * a document view transition even with default="none", so keying an empty one by pathname animates the root
 * snapshot (globals.css: cross-fade + 8px rise) while the page itself stays unnamed and never remounts.
 * Search-param changes keep the pathname and do not animate; unsupported browsers swap instantly.
 */
export function PageTransition() {
  return <ViewTransition key={usePathname()} default="none" />;
}
