"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useMotionLevel } from "@/lib/motion/hooks";
import { cn } from "@/lib/utils";
import { scenarios, type ModeId } from "../home/console/console-data";
import { AgentStage, FlowStage, RoboticsStage } from "../home/console/stages";
import { pagesUi } from "./strings";
import "../home/console/console.css";

const t = pagesUi.services.instrument;
const STEP_MS = 1600;
const TERMINAL_LINES = 4;

/**
 * A service's own instrument: the hero console's scenario for that layer plays step by step while it is on screen
 * (stage + terminal), and the foundation layer runs a terminal-only build. Illustrative and labelled so. Reduced
 * motion shows the finished run's last step; the button pauses the loop.
 */
export function ServiceInstrument({ mode, title, checkpoint }: { mode: ModeId | "engineering"; title: string; checkpoint: string }) {
  const reduced = useMotionLevel() === "reduced";
  const scenario = mode === "engineering" ? undefined : scenarios.find((s) => s.id === mode);
  const steps: readonly { cmd: string; out: string; note: string }[] = scenario?.steps ?? t.engineering.steps;
  const host = scenario?.host ?? t.engineering.host;
  const total = steps.length;
  // Settled state: the run's last step, so the panel reads complete before it ever plays.
  const [step, setStep] = useState(total - 1);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLElement>(null);
  const run = !reduced && visible && !paused;

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)), { threshold: 0.35 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  // One extra beat past the last step is the idle pause before the run starts over.
  useEffect(() => {
    if (!run) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % (total + 1)), STEP_MS);
    return () => window.clearInterval(id);
  }, [run, total]);

  const current = step < total ? steps[step] : undefined;
  const status = current ? current.note : scenario ? scenario.idle : t.engineering.idle;
  const scene = scenario && current ? scenario.steps[step]!.scene : "idle";
  const lines = steps
    .slice(0, Math.min(step + 1, total))
    .flatMap((s) => [
      { kind: "cmd" as const, text: s.cmd },
      { kind: "out" as const, text: s.out },
    ])
    // The terminal-only build shows its whole log; with a stage above, the terminal keeps the last few lines.
    .slice(scenario ? -TERMINAL_LINES : 0);

  return (
    <figure ref={root} aria-label={t.label(title)} className="svc-instrument">
      <div className="flex items-center justify-between gap-3 px-2 pt-1 pb-2.5">
        <span className="flex min-w-0 items-center gap-2 font-mono text-caption text-fog">
          <span aria-hidden className={cn("size-1.5 shrink-0 rounded-pill", run ? "bg-accent" : "bg-fog")} />
          <span className="truncate">{host}</span>
        </span>
        <span className="flex items-center gap-2">
          <span className="text-caption text-fog">{t.illustrative}</span>
          {!reduced && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? t.play : t.pause}
              className="press grid size-9 place-items-center rounded-pill bg-ink-raised text-paper shadow-ink-card transition-colors duration-(--dur-ui) hover:bg-accent hover:text-ink"
            >
              {paused ? <Play aria-hidden className="size-3.5" /> : <Pause aria-hidden className="size-3.5" />}
            </button>
          )}
        </span>
      </div>

      {scenario && (
        <div aria-hidden className="console-stage">
          <p className="console-status">
            <span className={cn("size-1.5 shrink-0 rounded-pill", current ? "bg-accent" : "bg-fog")} />
            <span className="truncate">{status}</span>
          </p>
          <div className="console-visual">
            {mode === "robotics" ? <RoboticsStage scene={scene} speed={1.25} /> : mode === "agents" ? <AgentStage scene={scene} /> : <FlowStage scene={scene} />}
          </div>
        </div>
      )}

      <div aria-hidden className={cn("console-term", scenario ? "mt-2.5 min-h-0!" : "svc-term-tall")}>
        {!scenario && <p className="console-line console-line-out">{status}</p>}
        {lines.map((l, i) => (
          <p key={`${step}-${i}`} className={`console-line console-line-${l.kind}`}>
            {l.kind === "cmd" ? (
              <>
                <span className="text-accent">{host} $</span> {l.text}
              </>
            ) : (
              <span className="text-fog">{"  ✓"} {l.text}</span>
            )}
          </p>
        ))}
      </div>

      <figcaption className="flex items-center gap-2 px-2 pt-3 pb-1 text-caption text-fog">
        <span aria-hidden className="size-1.5 rounded-pill bg-accent" />
        {checkpoint}
      </figcaption>
    </figure>
  );
}
