"use client";

import { useRef, useState, type CSSProperties } from "react";
import { Check, RotateCcw } from "lucide-react";
import { Play } from "./play";
import { homeUi } from "./strings";

const i = (n: number) => ({ "--i": n }) as CSSProperties;

/**
 * Illustrative agent run with the human checkpoint in the visitor's hands: the tool calls tick in and stop on
 * "Awaiting approval"; Approve sends the reply (a new row ticks in), and Run again replays it. The newest rows sit at
 * the bottom and older ones give way at the top when the card is short.
 */
export function AgentRun() {
  const t = homeUi.agentRun;
  const [approved, setApproved] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const replay = () => {
    setApproved(false);
    const log = box.current?.querySelector(".agent-log");
    if (!log) return;
    log.removeAttribute("data-play");
    void (log as HTMLElement).offsetWidth; // restart the CSS sequence from its first frame
    log.setAttribute("data-play", "");
  };

  return (
    <div
      ref={box}
      role="group"
      aria-label={t.label}
      className="agent-run flex min-h-0 flex-col gap-2.5 border-t border-line pt-4"
    >
      <div aria-hidden className="flex items-center justify-between font-mono text-[0.75rem] text-graphite">
        <span>{t.title}</span>
        <span className="illus">{homeUi.illustrative}</span>
      </div>
      <Play
        restartOnHover={!approved}
        className="agent-log flex flex-col gap-2.5 font-mono text-[0.75rem] leading-tight"
      >
        {t.rows.map((row, n) => (
          <div key={row.tool} className="log-row" style={i(n)}>
            <Check aria-hidden className="size-4 text-steel-ink" strokeWidth={2} />
            <span className="text-graphite">{row.tool}</span>
            <span className="truncate text-right text-ink">{row.result}</span>
          </div>
        ))}
        {approved ? (
          <>
            <div className="log-row" style={i(0)}>
              <Check aria-hidden className="size-4 text-accent-ink" strokeWidth={2.5} />
              <span className="text-graphite">{t.done.tool}</span>
              <span className="truncate text-right text-ink">{t.done.result}</span>
            </div>
            <button type="button" onClick={replay} className="log-replay press">
              <RotateCcw aria-hidden className="size-3.5" />
              {t.replay}
            </button>
          </>
        ) : (
          <div className="log-wait rounded-pill bg-paper py-1.5 pr-1.5 pl-1" style={i(t.rows.length)}>
            <span aria-hidden className="wait-dot" />
            <span className="font-sans text-[0.8125rem] font-[560] text-ink">{t.awaiting}</span>
            <button type="button" onClick={() => setApproved(true)} className="log-approve press">
              {t.approve}
            </button>
          </div>
        )}
      </Play>
      <p className="sr-only" aria-live="polite">
        {approved ? t.announce : ""}
      </p>
    </div>
  );
}
