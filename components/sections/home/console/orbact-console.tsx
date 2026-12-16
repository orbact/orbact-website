"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BrainCircuit, Check, Cpu, Play, Wifi, Workflow, Bot } from "lucide-react";
import { RING_PATH } from "@/components/site/logo";
import { useMotionLevel } from "@/lib/motion/hooks";
import { cn } from "@/lib/utils";
import { scenarios, type ModeId, type StepGroup } from "./console-data";
import { AgentStage, FlowStage, RoboticsStage } from "./stages";

const MODE_ICON = { robotics: Bot, agents: BrainCircuit, automation: Workflow } as const;
const TYPE_MS = 26; // one glyph per ~26 ms at 1x: commands land well inside their step
const TERMINAL_LINES = 8;

function useClock() {
  const [now, setNow] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat(undefined, { weekday: "short", hour: "2-digit", minute: "2-digit" });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 20_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

/**
 * The hero's Orbact Console (a desktop-style demo after Klack's hero): pick a service, and one illustrative run plays
 * step by step. Each step lights its row, types its command into the terminal and acts itself out on the stage; the run
 * waits at the human step for Approve. It plays only on screen under full motion; the server render and reduced motion
 * show the finished run, and every control still works (as jumps instead of animation).
 */
export function OrbactConsole() {
  const reduced = useMotionLevel() === "reduced";
  const root = useRef<HTMLDivElement>(null);
  const stepList = useRef<HTMLOListElement>(null);
  const swipe = useRef<{ x: number; y: number; t: number } | null>(null);
  const [modeId, setModeId] = useState<ModeId>("automation");
  const scenario = scenarios.find((s) => s.id === modeId)!;
  const total = scenario.steps.length;
  const [step, setStep] = useState(total); // the finished run until the console comes on screen
  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [typing, setTyping] = useState({ key: "", n: 0 });
  const [approved, setApproved] = useState(false);
  const [visible, setVisible] = useState(false);
  const [telemetry, setTelemetry] = useState<string[]>([]);
  // True while the visitor steers the robot arm: the run holds its step until they let go.
  const [held, setHeld] = useState(false);
  const clock = useClock();
  const animate = !reduced && visible && running && !held;

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)), { threshold: 0.3 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  // First time on screen with full motion: start the run from the top.
  const started = useRef(false);
  useEffect(() => {
    if (!animate || started.current) return;
    started.current = true;
    setStep(0);
  }, [animate]);

  const current = step < total ? scenario.steps[step] : undefined;
  const awaiting = Boolean(current?.approval && !approved);

  // Type the current command (progress is keyed to the step, so a new step starts from zero), then the step dwells;
  // the human step waits for Approve (or approves itself in the demo). Without animation the command shows whole.
  const stepKey = `${modeId}:${step}`;
  useEffect(() => {
    if (!current || !animate) return;
    const len = current.cmd.length;
    const id = window.setInterval(
      () => setTyping((t) => (t.key === stepKey ? { key: stepKey, n: Math.min(t.n + 1, len) } : { key: stepKey, n: 1 })),
      TYPE_MS / speed,
    );
    return () => window.clearInterval(id);
  }, [current, animate, speed, stepKey]);
  const typed = !animate ? Infinity : typing.key === stepKey ? typing.n : 0;

  useEffect(() => {
    if (!animate) return;
    const next = () => {
      setApproved(false);
      setStep((s) => (s >= total ? 0 : s + 1));
    };
    if (!current) {
      const id = window.setTimeout(next, 2600 / speed);
      return () => window.clearTimeout(id);
    }
    if (awaiting) {
      const id = window.setTimeout(() => setApproved(true), current.ms / speed);
      return () => window.clearTimeout(id);
    }
    const id = window.setTimeout(next, (current.approval ? 900 : current.ms) / speed);
    return () => window.clearTimeout(id);
  }, [animate, current, awaiting, total, speed]);

  // Phones: the step list is a horizontal scroller, so keep the active step in view.
  useEffect(() => {
    const list = stepList.current;
    if (!list || !window.matchMedia("(max-width: 767px)").matches) return;
    const el = list.querySelector<HTMLElement>('[aria-current="step"]');
    if (!el) return;
    const left = list.scrollLeft + el.getBoundingClientRect().left - list.getBoundingClientRect().left - 8;
    list.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
  }, [step, modeId, reduced]);

  const jumpTo = (i: number) => {
    setApproved(false);
    setStep(i);
    setRunning(true);
  };
  const switchMode = (id: ModeId) => {
    if (id === modeId) return;
    setModeId(id);
    setApproved(false);
    setStep(reduced ? scenarios.find((s) => s.id === id)!.steps.length : 0);
  };
  const onTelemetry = useCallback((t: string[]) => setTelemetry(t), []);
  const jumpToScene = (sc: string) => {
    const i = scenario.steps.findIndex((s) => s.scene === sc);
    if (i >= 0) jumpTo(i);
  };
  const approve = () => setApproved(true);

  // Terminal: every finished step prints its command and output; the current one types.
  const lines: { kind: "cmd" | "out" | "wait"; text: string }[] = [];
  scenario.steps.forEach((s, i) => {
    if (i < step) lines.push({ kind: "cmd", text: s.cmd }, { kind: "out", text: s.out });
    else if (i === step) {
      lines.push({ kind: "cmd", text: s.cmd.slice(0, typed) });
      if (typed >= s.cmd.length) lines.push(awaiting ? { kind: "wait", text: "waiting for a person to approve…" } : { kind: "out", text: s.out });
    }
  });
  const shown = lines.slice(-TERMINAL_LINES);

  const scene = current?.scene ?? "idle";
  const status = current ? (awaiting ? "Waiting for a person to approve" : current.note) : scenario.idle;
  const groups = [...new Set(scenario.steps.map((s) => s.group))] as StepGroup[];
  const groupDone = (g: StepGroup) => scenario.steps.every((s, i) => s.group !== g || i < step || (s.approval && i === step && approved));
  const humanDone = !awaiting && groupDone("Human");

  return (
    <div ref={root} className="console" role="region" aria-label="Orbact Console: an illustrative run of a robotics cell, an AI agent and an automation workflow">
      <div className="console-bar">
        <p className="flex items-center gap-2 text-caption font-[560] text-surface">
          <svg viewBox="0 0 192 192" aria-hidden className="size-4 fill-accent">
            <path d={RING_PATH} />
          </svg>
          Orbact Console
        </p>
        <div className="console-tabs" role="group" aria-label="Service">
          {scenarios.map((s) => {
            const Icon = MODE_ICON[s.id];
            return (
              <button key={s.id} type="button" aria-pressed={s.id === modeId} onClick={() => switchMode(s.id)} className="console-tab">
                <Icon aria-hidden className="size-4" />
                {s.label}
              </button>
            );
          })}
        </div>
        <p className="hidden items-center gap-3 text-caption text-fog tabular md:flex">
          <Cpu aria-hidden className="size-4" />
          <Wifi aria-hidden className="size-4" />
          <span className="font-mono">{clock || " "}</span>
        </p>
      </div>

      <div className="console-body">
        <div className="console-steps">
          <p className="flex items-center justify-between gap-3 text-caption text-fog">
            <span className="font-mono">{scenario.host}</span>
            <span className="flex items-center gap-1.5">
              <span aria-hidden className={cn("size-1.5 rounded-pill", current ? "bg-accent" : "bg-fog")} />
              {!running ? "Paused" : held ? "Manual" : current ? "Running" : "Complete"}
            </span>
          </p>
          {/* Focusable: on phones this list scrolls sideways, and a finished run has no buttons inside it. */}
          <ol ref={stepList} tabIndex={0} className="console-step-list" aria-label={`${scenario.label} run steps`}>
            {scenario.steps.map((s, i) => {
              const done = i < step;
              const active = i === step;
              return (
                <li key={s.title} className="console-step" data-state={active ? "active" : done ? "done" : "pending"} aria-current={active ? "step" : undefined}>
                  <span className="console-group">{s.group}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-small font-[560]">{s.title}</span>
                    <span className="console-note text-caption text-fog">{s.note}</span>
                  </span>
                  {done ? (
                    <Check aria-label="Done" className="size-4 shrink-0 text-fog" />
                  ) : (
                    <button type="button" onClick={() => jumpTo(i)} aria-label={`Play from: ${s.title}`} className="console-play">
                      <Play aria-hidden className="size-3" />
                    </button>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        <div className="console-main">
          <div
            className="console-stage"
            // Phones: a horizontal swipe on the stage switches service.
            onPointerDown={(e) => {
              swipe.current =
                e.pointerType === "touch" && window.matchMedia("(max-width: 767px)").matches ? { x: e.clientX, y: e.clientY, t: e.timeStamp } : null;
            }}
            onPointerUp={(e) => {
              const s = swipe.current;
              swipe.current = null;
              if (!s) return;
              const dx = e.clientX - s.x;
              if (Math.abs(dx) < 60 || Math.abs(e.clientY - s.y) > 45 || e.timeStamp - s.t > 650) return;
              const i = scenarios.findIndex((x) => x.id === modeId);
              switchMode(scenarios[(i + (dx < 0 ? 1 : -1) + scenarios.length) % scenarios.length]!.id);
              navigator.vibrate?.(8);
            }}
            onPointerCancel={() => {
              swipe.current = null;
            }}
          >
            <p className="console-status" aria-live="polite">
              <span aria-hidden className={cn("size-1.5 shrink-0 rounded-pill", awaiting ? "bg-accent console-blink" : current ? "bg-accent" : "bg-fog")} />
              <span className="truncate">{status}</span>
            </p>
            <div className="console-visual">
              {modeId === "robotics" ? (
                <RoboticsStage scene={scene} speed={speed} onTelemetry={onTelemetry} onSteer={setHeld} />
              ) : modeId === "agents" ? (
                <AgentStage scene={scene} onNode={jumpToScene} awaiting={awaiting} onApprove={approve} />
              ) : (
                <FlowStage scene={scene} onNode={jumpToScene} awaiting={awaiting} onApprove={approve} />
              )}
            </div>
            {modeId === "robotics" && (
              <dl aria-hidden className="console-telemetry">
                {["J1", "J2", "J3", "Grip"].map((k, i) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{telemetry[i] ?? "–"}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <div className="console-term" role="log" aria-label="Console output">
            {shown.map((l, i) => (
              <p key={`${step}-${i}-${l.kind}`} className={`console-line console-line-${l.kind}`}>
                {l.kind === "cmd" ? (
                  <>
                    <span className="text-accent">{scenario.host} $</span> {l.text}
                    {i === shown.length - 1 && current && typed < current.cmd.length && <span aria-hidden className="console-caret" />}
                  </>
                ) : l.kind === "out" ? (
                  <>
                    <span className="text-fog">  ✓</span> {l.text}
                  </>
                ) : (
                  <span className="text-accent">  … {l.text}</span>
                )}
              </p>
            ))}
            {!current && (
              <p className="console-line">
                <span className="text-accent">{scenario.host} $</span>
                <span aria-hidden className="console-caret" />
              </p>
            )}
          </div>
        </div>

        <div className="console-agent">
          <div className="flex items-center justify-between gap-3">
            <p className="text-small font-[620]">Supervisor</p>
            <button type="button" role="switch" aria-checked={running} onClick={() => setRunning((r) => !r)} className="console-switch">
              <span className="sr-only">Run the demo</span>
            </button>
          </div>
          <label className="console-field">
            <span className="flex justify-between text-caption text-graphite">
              Speed <span className="font-mono tabular">{speed.toFixed(2).replace(/0$/, "")}×</span>
            </span>
            <input
              type="range"
              min={0.5}
              max={2}
              step={0.25}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="console-range"
            />
          </label>
          <ul className="console-checklist">
            {groups.map((g) => (
              <li key={g} data-done={groupDone(g) || undefined}>
                <span className="console-check" aria-hidden>
                  <Check className="size-3" />
                </span>
                {g === "Human" ? "Person approved" : `${g} step${scenario.steps.filter((s) => s.group === g).length > 1 ? "s" : ""} done`}
              </li>
            ))}
          </ul>
          <button type="button" disabled={!awaiting} data-done={humanDone || undefined} onClick={() => setApproved(true)} className="console-approve">
            {awaiting ? "Approve" : humanDone ? "Approved by a person" : "Approval step not reached"}
          </button>
          <p className="text-caption text-graphite">A person stays in charge of the step that matters.</p>
        </div>
      </div>
    </div>
  );
}
