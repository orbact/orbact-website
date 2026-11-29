"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Database,
  FileSpreadsheet,
  FileText,
  Inbox,
  ListChecks,
  NotebookPen,
  Printer,
  RefreshCw,
  ScanText,
  Send,
  UserCheck,
} from "lucide-react";
import { RING_PATH } from "@/components/site/logo";
import { cn } from "@/lib/utils";

/** Index of `scene` in a run's scene order; -1 before the run starts, order.length once it is complete. */
const reached = (order: string[], scene: string) => (scene === "idle" ? order.length : order.indexOf(scene));

/* ── Robotics: a pick-and-place cell. Two-link arm with a wrist that keeps the gripper pointing down; the angles
   come from inverse kinematics (elbow-up), so the gripper really reaches the part and the bin. Ported from V1. ── */

const BASE = { x: 310, y: 280 };
const L1 = 130;
const L2 = 120;
function ik(x: number, y: number) {
  const dx = x - BASE.x;
  const dy = y - BASE.y;
  const c2 = Math.max(-1, Math.min(1, (dx * dx + dy * dy - L1 * L1 - L2 * L2) / (2 * L1 * L2)));
  const [a, b] = [1, -1].map((s) => {
    const t2 = s * Math.acos(c2);
    const t1 = Math.atan2(dy, dx) - Math.atan2(L2 * Math.sin(t2), L1 + L2 * Math.cos(t2));
    return { t1, t2, elbowY: L1 * Math.sin(t1) };
  });
  const { t1, t2 } = a!.elbowY < b!.elbowY ? a! : b!;
  const deg = (r: number) => (r * 180) / Math.PI;
  return [deg(t1), deg(t2), ((90 - deg(t1 + t2) + 540) % 360) - 180] as const;
}
const POSE = { home: ik(338, 150), pick: ik(161, 232), place: ik(450, 236) };
const ARM_ORDER = ["order", "calibrate", "scan", "plan", "pick", "place", "approve", "done"];

export function RoboticsStage({ scene, onTelemetry }: { scene: string; onTelemetry?: (t: string[]) => void }) {
  const svgRef = useRef<SVGSVGElement>(null);
  // A point the visitor aims at (pointer or tap); while set, the arm follows it.
  const [target, setTarget] = useState<{ x: number; y: number } | null>(null);
  const release = useRef(0);
  useEffect(() => () => window.clearTimeout(release.current), []);

  function aim(e: PointerEvent<SVGSVGElement>) {
    const m = svgRef.current?.getScreenCTM();
    if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    // Keep the aim inside the arm's reach, clear of its base, and above the floor.
    const dx = p.x - BASE.x;
    const dy = Math.min(p.y, 262) - BASE.y;
    const d = Math.hypot(dx, dy);
    if (d < 1) return;
    const k = Math.min(L1 + L2 - 6, Math.max(70, d)) / d;
    window.clearTimeout(release.current);
    setTarget({ x: BASE.x + dx * k, y: BASE.y + dy * k });
  }
  const letGo = (after: number) => {
    window.clearTimeout(release.current);
    release.current = window.setTimeout(() => setTarget(null), after);
  };

  const at = reached(ARM_ORDER, scene);
  const pick = !target && scene === "pick";
  const place = !target && scene === "place";
  const [a1, a2, a3] = target ? ik(target.x, target.y) : pick ? POSE.pick : place ? POSE.place : POSE.home;
  const holding = pick || place;
  const onBelt = at < 4;
  const inBin = at >= 6;

  useEffect(() => {
    onTelemetry?.([`${Math.round(a1)}°`, `${Math.round(a2)}°`, `${Math.round(a3)}°`, holding ? "Closed" : "Open"]);
  }, [a1, a2, a3, holding, onTelemetry]);

  const grab = { transitionDelay: scene === "pick" ? "850ms" : "0ms" };

  return (
    <svg
      ref={svgRef}
      viewBox="0 14 560 300"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden
      className="console-arm cursor-crosshair touch-pan-y"
      data-scene={scene}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      onPointerMove={(e) => e.pointerType === "mouse" && aim(e)}
      onPointerLeave={(e) => e.pointerType === "mouse" && letGo(600)}
      onPointerDown={(e) => {
        aim(e);
        if (e.pointerType !== "mouse") letGo(1800);
      }}
    >
      {target && (
        <g transform={`translate(${target.x} ${target.y})`}>
          <circle r="16" className="stroke-accent" strokeWidth="1.5" strokeDasharray="3 4" />
          <circle r="3" className="fill-accent" />
        </g>
      )}
      {/* Floor and conveyor */}
      <path d="M16 300H544" className="stroke-ink-line" strokeWidth="1.5" />
      <rect x="24" y="266" width="250" height="28" rx="14" className="fill-ink-raised stroke-fog/30" strokeWidth="1.5" />
      {[44, 84, 124, 164, 204, 244].map((x) => (
        <circle key={x} cx={x} cy="280" r="5" className="console-roller stroke-fog/40" strokeWidth="1.5" />
      ))}

      {/* Camera over the conveyor: its field of view, calibration flash, detection box and planned path */}
      <path d="M161 58L116 238M161 58L206 238" className="stroke-fog/25" strokeWidth="1.5" strokeDasharray="3 6" />
      <path d="M161 58L116 238H206Z" className={cn("arm-fade fill-accent/10", scene === "calibrate" ? "opacity-100" : "opacity-0")} />
      <rect x="145" y="32" width="32" height="22" rx="6" className="fill-ink-raised stroke-fog/70" strokeWidth="1.5" />
      <circle cx="161" cy="54" r="5" className={cn("arm-fade fill-accent", scene === "calibrate" || scene === "scan" ? "opacity-100" : "opacity-30")} />
      <g className={cn("arm-fade", scene === "scan" ? "opacity-100" : "opacity-0")}>
        <rect x="141" y="236" width="40" height="38" rx="4" className="stroke-accent" strokeWidth="1.5" strokeDasharray="6 4" />
        <text x="141" y="229" className="fill-accent font-mono text-[9px]">
          A-14 · 0.97
        </text>
      </g>
      <path
        d="M161 232C210 110 400 110 450 236"
        pathLength={1}
        className={cn("arm-path stroke-accent", scene === "plan" && "arm-path-on")}
        strokeWidth="1.5"
        strokeDasharray="1 1"
      />

      {/* The part on the belt, the bin, and the part once it is in the bin */}
      <rect x="150" y="244" width="22" height="22" rx="3" className={cn("arm-fade fill-surface", onBelt ? "opacity-100" : "opacity-0")} style={grab} />
      <path d="M398 236V300H502V236" className={cn("arm-fade", scene === "approve" ? "stroke-accent" : "stroke-fog/70")} strokeWidth="1.5" />
      <rect x="439" y="276" width="22" height="22" rx="3" className={cn("arm-fade fill-surface", inBin ? "opacity-100" : "opacity-0")} />

      {/* The arm: base, upper arm, forearm, wrist and gripper, each turning about its own joint */}
      <path d="M282 300V288a8 8 0 0 1 8-8h40a8 8 0 0 1 8 8v12" className="fill-ink-raised stroke-fog/70" strokeWidth="1.5" />
      <g transform={`translate(${BASE.x} ${BASE.y})`}>
        <g className={cn("arm-joint", target && "arm-joint-follow")} style={{ transform: `rotate(${a1}deg)` }}>
          <rect x="-11" y="-11" width={L1 + 22} height="22" rx="11" className="fill-ink-raised stroke-fog" strokeWidth="1.5" />
          <circle r="6" className="fill-accent" />
          <g transform={`translate(${L1} 0)`}>
            <g className={cn("arm-joint", target && "arm-joint-follow")} style={{ transform: `rotate(${a2}deg)` }}>
              <rect x="-9" y="-9" width={L2 + 18} height="18" rx="9" className="fill-ink-raised stroke-fog" strokeWidth="1.5" />
              <circle r="5" className="fill-fog" />
              <g transform={`translate(${L2} 0)`}>
                <g className={cn("arm-joint", target && "arm-joint-follow")} style={{ transform: `rotate(${a3}deg)` }}>
                  <circle r="4.5" className="fill-fog" />
                  <rect x="2" y="-14" width="9" height="28" rx="3" className="fill-ink-raised stroke-fog" strokeWidth="1.5" />
                  <rect x="8" y="-11" width="22" height="22" rx="3" className={cn("arm-fade fill-surface", holding ? "opacity-100" : "opacity-0")} style={grab} />
                  {[-1, 1].map((side) => (
                    <rect
                      key={side}
                      x="10"
                      y={side < 0 ? -19 : 13}
                      width="22"
                      height="6"
                      rx="2"
                      className="arm-finger fill-accent"
                      style={{ ...grab, transform: `translateY(${holding ? -side : side * 4}px)` }}
                    />
                  ))}
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

/* ── Shared node for the flow stages: positioned in % of a fixed-aspect box so it lines up with the SVG beams. ── */

type NodeState = "pending" | "active" | "done";
function FlowNode({ x, y, label, Icon, state }: { x: number; y: number; label: string; Icon: LucideIcon; state: NodeState }) {
  return (
    <div className="console-node" data-state={state} style={{ left: `${(x / 560) * 100}%`, top: `${(y / 300) * 100}%` }}>
      <span className="console-node-tile">
        <Icon aria-hidden className="size-4" />
      </span>
      <span className="console-node-label">{label}</span>
    </div>
  );
}

function Beam({ d, state }: { d: string; state: NodeState }) {
  return (
    <>
      <path d={d} className="stroke-ink-line" strokeWidth="1.5" />
      <path d={d} pathLength={100} className="console-beam" data-state={state} strokeWidth="2" />
    </>
  );
}

const stateOf = (i: number, at: number): NodeState => (i < at ? "done" : i === at ? "active" : "pending");

/* ── Agentic AI: tools feed one agent, which drafts and waits for a person. ── */

const AGENT_ORDER = ["in", "classify", "crm", "kb", "draft", "approve", "done"];
const AGENT_IN = [
  { id: "in", label: "Inbox", Icon: Inbox, y: 66 },
  { id: "crm", label: "CRM", Icon: Database, y: 150 },
  { id: "kb", label: "Knowledge", Icon: BookOpen, y: 234 },
];
const AGENT_OUT = [
  { id: "draft", label: "Draft reply", Icon: FileText, y: 66 },
  { id: "approve", label: "You approve", Icon: UserCheck, y: 150 },
  { id: "done", label: "CRM log", Icon: NotebookPen, y: 234 },
];

export function AgentStage({ scene }: { scene: string }) {
  const at = reached(AGENT_ORDER, scene);
  const node = (id: string) => stateOf(AGENT_ORDER.indexOf(id), at);
  const thinking = scene === "classify" || scene === "kb" || scene === "draft";
  return (
    <div className="console-flow" aria-hidden>
      <svg viewBox="0 0 560 300" className="absolute inset-0 h-full w-full" fill="none" strokeLinecap="round">
        {AGENT_IN.map((n) => (
          <Beam key={n.id} d={`M96 ${n.y}C180 ${n.y} 190 150 236 150`} state={node(n.id)} />
        ))}
        {AGENT_OUT.map((n) => (
          <Beam key={n.id} d={`M324 150C370 150 380 ${n.y} 464 ${n.y}`} state={node(n.id)} />
        ))}
        <g transform="translate(280 150)">
          <circle r="44" className="fill-ink stroke-ink-line" strokeWidth="1.5" />
          <circle r="44" className={cn("console-core-ring stroke-accent", thinking && "console-core-on")} strokeWidth="1.5" />
          <g transform="translate(-22 -22) scale(0.229)">
            <path d={RING_PATH} className={thinking ? "fill-accent" : "fill-fog"} />
          </g>
        </g>
      </svg>
      {AGENT_IN.map((n) => (
        <FlowNode key={n.id} x={70} y={n.y} label={n.label} Icon={n.Icon} state={node(n.id)} />
      ))}
      {AGENT_OUT.map((n) => (
        <FlowNode key={n.id} x={490} y={n.y} label={n.label} Icon={n.Icon} state={node(n.id)} />
      ))}
      <div className={cn("console-draft", at >= AGENT_ORDER.indexOf("draft") && "console-draft-on")}>
        <span className="console-draft-line w-[88%]" />
        <span className="console-draft-line w-[70%]" />
        <span className="console-draft-line w-[80%]" />
      </div>
    </div>
  );
}

/* ── AI Automation: one row moves through a workflow, touches three systems and a printer. ── */

const FLOW_ORDER = ["trigger", "validate", "extract", "sync", "print", "approve", "done"];
const FLOW_MAIN = [
  { id: "trigger", label: "Order sheet", Icon: FileSpreadsheet, x: 56 },
  { id: "validate", label: "Validate", Icon: ListChecks, x: 168 },
  { id: "extract", label: "Read invoice", Icon: ScanText, x: 280 },
  { id: "sync", label: "Sync", Icon: RefreshCw, x: 392 },
  { id: "print", label: "Label printer", Icon: Printer, x: 504 },
];
const SYSTEMS = ["ERP", "CRM", "Stock"];

export function FlowStage({ scene }: { scene: string }) {
  const at = reached(FLOW_ORDER, scene);
  const node = (id: string) => stateOf(FLOW_ORDER.indexOf(id), at);
  const pulseIndex = Math.min(Math.max(at, 0), FLOW_MAIN.length - 1);
  const synced = at >= FLOW_ORDER.indexOf("sync");
  return (
    <div className="console-flow" aria-hidden>
      <svg viewBox="0 0 560 300" className="absolute inset-0 h-full w-full" fill="none" strokeLinecap="round">
        {FLOW_MAIN.slice(1).map((n, i) => (
          <Beam key={n.id} d={`M${FLOW_MAIN[i]!.x + 24} 110H${n.x - 24}`} state={node(n.id)} />
        ))}
        <g className="flow-systems">
          {SYSTEMS.map((s, i) => (
            <Beam key={s} d={`M392 134C392 170 ${336 + i * 56} 180 ${336 + i * 56} 208`} state={synced ? (scene === "sync" ? "active" : "done") : "pending"} />
          ))}
        </g>
        <Beam d="M280 134V206" state={node("approve")} />
        <Beam d="M504 134V206" state={node("done")} />
        {at >= 0 && at < FLOW_MAIN.length && (
          <circle r="5" className="console-pulse fill-accent" style={{ transform: `translate(${FLOW_MAIN[pulseIndex]!.x}px, 110px)` }} />
        )}
      </svg>
      {FLOW_MAIN.map((n) => (
        <FlowNode key={n.id} x={n.x} y={110} label={n.label} Icon={n.Icon} state={node(n.id)} />
      ))}
      <FlowNode x={280} y={226} label="Exceptions to you" Icon={UserCheck} state={node("approve")} />
      <FlowNode x={504} y={226} label="Daily report" Icon={Send} state={node("done")} />
      {SYSTEMS.map((s, i) => (
        <span key={s} className="console-chip flow-systems" data-on={synced || undefined} style={{ left: `${((336 + i * 56) / 560) * 100}%`, top: `${(222 / 300) * 100}%` }}>
          {s}
        </span>
      ))}
    </div>
  );
}
