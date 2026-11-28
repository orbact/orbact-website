"use client";

import { Button } from "@/components/ui/button";

/** Opens the chat assistant, which listens for the window event "orbact:open-chat". */
export function AskAssistant({ label }: { label: string }) {
  return (
    <Button variant="ghost" onClick={() => window.dispatchEvent(new CustomEvent("orbact:open-chat"))}>
      {label}
    </Button>
  );
}
