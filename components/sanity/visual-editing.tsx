"use client";

import type { HistoryAdapter, HistoryAdapterNavigate } from "@sanity/visual-editing/react";
import dynamic from "next/dynamic";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef } from "react";

// Loaded only when this island renders (draft mode), so the overlay code never ships to visitors.
const SanityVisualEditing = dynamic(() => import("@sanity/visual-editing/react").then((m) => m.VisualEditing), {
  ssr: false,
});

/** Click-to-edit overlays for Sanity Presentation. Mount in the root layout only when draftMode().isEnabled. */
export function VisualEditing() {
  return (
    <Suspense fallback={null}>
      <Overlays />
    </Suspense>
  );
}

function Overlays() {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const navigate = useRef<HistoryAdapterNavigate | undefined>(undefined);

  // Lets the Studio drive navigation inside the preview iframe, and tells it where the page went.
  const history = useMemo<HistoryAdapter>(
    () => ({
      subscribe: (fn) => {
        navigate.current = fn;
        return () => {
          navigate.current = undefined;
        };
      },
      update: (u) => {
        if (u.type === "push") router.push(u.url);
        else if (u.type === "replace") router.replace(u.url);
        else if (u.type === "pop") router.back();
      },
    }),
    [router],
  );

  useEffect(() => {
    navigate.current?.({ type: "push", url: search ? `${pathname}?${search}` : pathname });
  }, [pathname, search]);

  return (
    <SanityVisualEditing
      portal
      history={history}
      // shortcut: re-renders the route on Studio refresh/mutation events; add a live loader if edits must stream in.
      refresh={() => {
        router.refresh();
        return Promise.resolve();
      }}
    />
  );
}
