"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode, type RefObject } from "react";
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
import { useMotionLevel } from "@/lib/motion/hooks";
import { cn } from "@/lib/utils";
import { scenarios, type ModeId } from "./console-data";

/** Index of `scene` in a run's scene order; -1 before the run starts, order.length once it is complete. */
const reached = (order: string[], scene: string) => (scene === "idle" ? order.length : order.indexOf(scene));
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const deg = (r: number) => (r * 180) / Math.PI;
const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/* ── Robotics: a pick-and-place cell ───────────────────────────────────────────────────────────────────────────
   A two-link arm on a pedestal with a parallel-jaw gripper that always points down. Inverse kinematics (elbow up)
   places the wrist; motion is planned in task space, so the gripper travels in straight approach, lift and carry
   moves. The part is a real object: it rides the belt in, is held between the jaws, and drops to whatever surface is
   under it when released. Visitors can steer the arm with the pointer and click to grip. */

type Pt = { x: number; y: number };
type PartMode = "belt" | "held" | "bin" | "floor" | "gone";
/** x is the part's centre, y its bottom edge, o its opacity. */
type Part = { mode: PartMode; x: number; y: number; o: number };
type Sim = { ee: Pt; grip: number; part: Part; belt: boolean; flash: number; aim: Pt | null };
type ArmSeg = { k: "move"; to: Pt; ms: number } | { k: "grip"; to: 0 | 1; ms: number };
type PartSeg = { k: "enter"; ms: number } | { k: "fade"; to: 0 | 1; ms: number } | { k: "set"; part: Part };

// Layout like a real cell: belt and bin on the same side of the robot, so one elbow-up solution covers the whole
// workspace and the elbow never has to flip over the shoulder mid-move.
const S = { x: 452, y: 226 }; // shoulder
const L1 = 170; // upper arm
const L2 = 160; // forearm
const HANG = 20; // wrist centre → palm (the held part's top)
const BOX = 22; // part size
const FINGER = HANG + BOX; // wrist centre → fingertips (the held part's bottom)
const BELT = { x0: 40, x1: 230, top: 266 };
const BIN = { x0: 262, x1: 354, top: 236, floor: 298 };
const FLOOR = 300;
const PICK = 140;
const DROP = 308;
const SAFE = 176; // travel height of the wrist
const HOME: Pt = { x: 300, y: 110 }; // ready pose: elbow straight up, gripper over the bin side
const REACH_X = S.x - 44; // the workspace stays left of the shoulder (where the elbow-up solution holds)
const BEFORE_PICK = ["order", "calibrate", "scan", "plan"];

/** Joint positions and link angles for a wrist position (elbow-up, clamped to the arm's reach). */
function arm(w: Pt) {
  const dx = w.x - S.x;
  const dy = w.y - S.y;
  const raw = Math.hypot(dx, dy) || 1;
  const d = clamp(raw, Math.abs(L1 - L2) + 1, L1 + L2 - 1);
  const phi = Math.atan2(dy, dx);
  const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  // For targets left of the shoulder, phi + a is the elbow-up branch everywhere, so motion is continuous.
  const upper = phi + a;
  const E = { x: S.x + L1 * Math.cos(upper), y: S.y + L1 * Math.sin(upper) };
  const W = { x: S.x + (dx / raw) * d, y: S.y + (dy / raw) * d };
  return { E, W, upper, fore: Math.atan2(W.y - E.y, W.x - E.x) };
}

const onBelt = (o = 1): Part => ({ mode: "belt", x: PICK, y: BELT.top, o });
const inBin = (o = 1): Part => ({ mode: "bin", x: DROP, y: BIN.floor, o });
const heldBy = (ee: Pt, o = 1): Part => ({ mode: "held", x: ee.x, y: ee.y + FINGER, o });

/** The settled frame at the end of a scene (server render, reduced motion, and the first frame). */
function settled(scene: string): Sim {
  const base = { grip: 0, belt: false, flash: 0, aim: null };
  if (BEFORE_PICK.includes(scene)) return { ...base, ee: { ...HOME }, part: onBelt() };
  if (scene === "pick") {
    const ee = { x: PICK, y: SAFE };
    return { ...base, ee, grip: 1, part: heldBy(ee) };
  }
  if (scene === "place") return { ...base, ee: { x: DROP, y: SAFE }, part: inBin() };
  return { ...base, ee: { ...HOME }, part: inBin() };
}

/** Where a released part comes to rest: on the belt, inside the bin, or on the floor. */
function landing(x: number): Part {
  if (x > BELT.x0 && x < BELT.x1) return { mode: "belt", x, y: BELT.top, o: 1 };
  if (x > BIN.x0 - BOX / 2 && x < BIN.x1 + BOX / 2) return { mode: "bin", x: clamp(x, BIN.x0 + BOX / 2 + 3, BIN.x1 - BOX / 2 - 3), y: BIN.floor, o: 1 };
  return { mode: "floor", x, y: FLOOR, o: 1 };
}

/** Keeps a steered wrist target inside the reach and above whatever is under the jaws. */
function reachable(p: Pt): Pt {
  const half = 23; // open jaws, outer edge
  const x = clamp(p.x, 36, REACH_X);
  let low = FLOOR - FINGER;
  if (x + half > BELT.x0 && x - half < BELT.x1) low = Math.min(low, BELT.top - FINGER);
  const inside = x - half > BIN.x0 + 2 && x + half < BIN.x1 - 2;
  if (inside) low = Math.min(low, BIN.floor - FINGER);
  else if (x + half > BIN.x0 - 2 && x - half < BIN.x1 + 2) low = Math.min(low, BIN.top - FINGER);
  if (x + half > S.x - 16) low = Math.min(low, S.y - 20 - FINGER); // clear of the shoulder housing
  let t = { x, y: clamp(p.y, 56, low) };
  const dx = t.x - S.x;
  const dy = t.y - S.y;
  const d = Math.hypot(dx, dy) || 1;
  if (d > L1 + L2 - 6) t = { x: S.x + (dx / d) * (L1 + L2 - 6), y: S.y + (dy / d) * (L1 + L2 - 6) };
  else if (d < 48) t = { x: S.x + (dx / d) * 48, y: S.y + (dy / d) * 48 };
  return t;
}

/** The choreography for a scene, from wherever the cell is now. `k` scales durations (0 = jump to the end). */
function plan(scene: string, s: Sim, k: number): { arm: ArmSeg[]; part: PartSeg[] } {
  const t = (ms: number) => ms * k;
  const home: ArmSeg[] = [
    { k: "grip", to: 0, ms: t(150) },
    { k: "move", to: HOME, ms: t(650) },
  ];
  const ready = s.part.mode === "belt" && s.part.x === PICK && s.part.o === 1;
  // A fresh part rides in on the belt (the previous one fades out of the bin or wherever it was left).
  const refill: PartSeg[] = ready ? [] : [{ k: "fade", to: 0, ms: t(250) }, { k: "set", part: { ...onBelt(), x: -24 } }, { k: "enter", ms: t(1100) }];
  if (BEFORE_PICK.includes(scene)) return { arm: home, part: refill };
  if (scene === "pick") {
    return {
      arm: [
        { k: "grip", to: 0, ms: t(120) },
        { k: "move", to: { x: PICK, y: SAFE }, ms: t(650) },
        { k: "move", to: { x: PICK, y: BELT.top - FINGER }, ms: t(420) },
        { k: "grip", to: 1, ms: t(220) },
        { k: "move", to: { x: PICK, y: SAFE }, ms: t(420) },
      ],
      part: ready ? [] : [{ k: "fade", to: 0, ms: t(120) }, { k: "set", part: onBelt(0) }, { k: "fade", to: 1, ms: t(160) }],
    };
  }
  if (scene === "place") {
    const holding = s.part.mode === "held";
    return {
      arm: [
        ...(holding ? [] : [{ k: "grip", to: 1, ms: t(150) } as ArmSeg]),
        { k: "move", to: { x: DROP, y: SAFE }, ms: t(780) },
        { k: "move", to: { x: DROP, y: BIN.floor - FINGER }, ms: t(420) },
        { k: "grip", to: 0, ms: t(220) },
        { k: "move", to: { x: DROP, y: SAFE }, ms: t(380) },
      ],
      // Jumped straight here: the part appears in the jaws instead of on the belt.
      part: holding ? [] : [{ k: "set", part: heldBy(s.ee, 0) }, { k: "fade", to: 1, ms: t(200) }],
    };
  }
  const binned = s.part.mode === "bin";
  return { arm: home, part: binned ? [] : [{ k: "set", part: inBin(0) }, { k: "fade", to: 1, ms: t(250) }] };
}

export function RoboticsStage({
  scene,
  speed = 1,
  onTelemetry,
  onSteer,
}: {
  scene: string;
  /** Matches the console's speed control, so the choreography fits the step. */
  speed?: number;
  onTelemetry?: (t: string[]) => void;
  /** True while the visitor steers the arm (the console pauses its run), false when they let go. */
  onSteer?: (steering: boolean) => void;
}) {
  const reduced = useMotionLevel() === "reduced";
  const svgRef = useRef<SVGSVGElement>(null);
  const tap = useRef<{ x: number; y: number; t: number } | null>(null);
  const [view, setView] = useState<Sim>(() => settled(scene));
  const sim = useRef<Sim>(view);
  const live = useRef({ scene, speed, reduced, onSteer });
  const engine = useRef({
    armQ: [] as ArmSeg[],
    partQ: [] as PartSeg[],
    arm: null as { seg: ArmSeg; t0: number; from: Sim } | null,
    part: null as { seg: PartSeg; t0: number; from: Sim } | null,
    fall: null as { from: number; to: number; t0: number; ms: number } | null,
    target: null as Pt | null,
    act: false,
    touch: false,
    manual: false,
    raf: 0,
    last: 0,
    letGo: 0,
    kick: () => {},
  });

  useEffect(() => {
    live.current = { scene, speed, reduced, onSteer };
  });

  // The frame loop: runs only while something moves, then stops.
  useEffect(() => {
    const e = engine.current;
    const tick = (now: number) => {
      const s = sim.current;
      const dt = e.last ? Math.min(64, now - e.last) : 16;
      e.last = now;
      const instant = live.current.reduced;
      let busy = false;

      if (!e.arm && e.armQ.length) e.arm = { seg: e.armQ.shift()!, t0: now, from: structuredClone(s) };
      if (e.arm) {
        busy = true;
        const { seg, t0, from } = e.arm;
        const p = seg.ms <= 0 ? 1 : clamp((now - t0) / seg.ms, 0, 1);
        if (seg.k === "move") {
          const q = easeInOut(p);
          s.ee = { x: from.ee.x + (seg.to.x - from.ee.x) * q, y: from.ee.y + (seg.to.y - from.ee.y) * q };
        } else s.grip = from.grip + (seg.to - from.grip) * p;
        if (p >= 1) {
          e.arm = null;
          if (seg.k === "grip" && seg.to === 1) {
            // The jaws closed: a part between them is now held.
            const near = Math.abs(s.part.x - s.ee.x) < 12 && Math.abs(s.part.y - (s.ee.y + FINGER)) < 8;
            if (near && s.part.mode !== "held" && s.part.mode !== "gone") s.part = heldBy(s.ee, s.part.o);
          }
          if (seg.k === "grip" && seg.to === 0 && s.part.mode === "held") {
            // The jaws opened: the part drops onto whatever is below.
            const rest = landing(s.ee.x);
            const from = s.ee.y + FINGER;
            s.part = { ...rest, y: from, o: s.part.o };
            e.fall = { from, to: rest.y, t0: now, ms: instant ? 0 : 110 + Math.sqrt(Math.max(0, rest.y - from)) * 24 };
          }
        }
      }

      if (e.target) {
        const k = instant ? 1 : 1 - Math.exp(-dt / 70);
        s.ee = { x: s.ee.x + (e.target.x - s.ee.x) * k, y: s.ee.y + (e.target.y - s.ee.y) * k };
        const dist = Math.hypot(e.target.x - s.ee.x, e.target.y - s.ee.y);
        if (dist > 0.3) busy = true;
        if (e.act && dist < 3) {
          e.act = false;
          if (e.touch) navigator.vibrate?.(10);
          e.armQ.push({ k: "grip", to: s.grip > 0.5 ? 0 : 1, ms: instant ? 0 : 160 });
          busy = true;
        }
      }

      if (!e.part && e.partQ.length) e.part = { seg: e.partQ.shift()!, t0: now, from: structuredClone(s) };
      if (e.part) {
        busy = true;
        const { seg, t0, from } = e.part;
        const p = seg.k === "set" || seg.ms <= 0 ? 1 : clamp((now - t0) / seg.ms, 0, 1);
        if (seg.k === "enter") {
          s.part = { mode: "belt", x: -24 + (PICK + 24) * easeOut(p), y: BELT.top, o: 1 };
          s.belt = p < 1;
        } else if (seg.k === "fade") s.part = { ...s.part, o: from.part.o + (seg.to - from.part.o) * p };
        else s.part = { ...seg.part };
        if (p >= 1) e.part = null;
      }

      if (e.fall) {
        busy = true;
        const p = e.fall.ms <= 0 ? 1 : clamp((now - e.fall.t0) / e.fall.ms, 0, 1);
        s.part = { ...s.part, y: e.fall.from + (e.fall.to - e.fall.from) * p * p };
        if (p >= 1) {
          e.fall = null;
          if (s.part.mode === "bin") s.flash = 1;
        }
      }

      if (s.part.mode === "held") s.part = { ...s.part, x: s.ee.x, y: s.ee.y + FINGER };
      if (s.flash > 0) {
        s.flash = instant ? 0 : Math.max(0, s.flash - dt / 700);
        busy = busy || s.flash > 0;
      }
      s.aim = e.target;
      setView(structuredClone(s));
      e.raf = busy ? requestAnimationFrame(tick) : 0;
      if (!busy) e.last = 0;
    };
    e.kick = () => {
      if (!e.raf) e.raf = requestAnimationFrame(tick);
    };
    return () => {
      cancelAnimationFrame(e.raf);
      e.raf = 0;
      window.clearTimeout(e.letGo);
      if (e.manual) live.current.onSteer?.(false);
    };
  }, []);

  // Each scene re-plans from wherever the cell is (so step jumps and speed changes stay continuous).
  useEffect(() => {
    const e = engine.current;
    if (e.manual) return; // the visitor is steering; the cell resyncs when they let go
    const next = plan(scene, sim.current, reduced ? 0 : 1 / speed);
    e.armQ = next.arm;
    e.partQ = next.part;
    e.arm = null;
    e.part = null;
    e.kick();
  }, [scene, speed, reduced]);

  // Telemetry for the console, at most every 120ms while the arm moves.
  const g = arm(view.ee);
  const telemetry = [
    `${Math.round(-deg(g.upper))}°`,
    `${Math.round((deg(g.fore - g.upper) + 720) % 360)}°`,
    `${Math.round(wrap(90 - deg(g.fore)))}°`,
    view.part.mode === "held" ? "Holding" : view.grip > 0.5 ? "Closed" : "Open",
  ].join("|");
  const report = useRef({ timer: 0, value: telemetry });
  useEffect(() => {
    const r = report.current;
    r.value = telemetry;
    if (r.timer) return;
    r.timer = window.setTimeout(() => {
      r.timer = 0;
      onTelemetry?.(r.value.split("|"));
    }, 120);
  }, [telemetry, onTelemetry]);
  useEffect(() => () => window.clearTimeout(report.current.timer), []);

  const local = (ev: PointerEvent<SVGSVGElement>) => {
    const m = svgRef.current?.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
    // The pointer marks where the part's centre should go; the wrist sits above it.
    return reachable({ x: p.x, y: p.y - HANG - BOX / 2 });
  };
  const steer = (to: Pt, act: boolean) => {
    const e = engine.current;
    window.clearTimeout(e.letGo);
    if (!e.manual) {
      e.manual = true;
      e.armQ = [];
      e.arm = null;
      live.current.onSteer?.(true);
    }
    e.target = to;
    if (act) e.act = true;
    e.kick();
  };
  const release = (after: number) => {
    const e = engine.current;
    window.clearTimeout(e.letGo);
    e.letGo = window.setTimeout(() => {
      e.manual = false;
      e.target = null;
      e.act = false;
      live.current.onSteer?.(false);
      const { scene: sc, speed: sp, reduced: rd } = live.current;
      const next = plan(sc, sim.current, rd ? 0 : 1 / sp);
      e.armQ = next.arm;
      e.partQ = next.part;
      e.arm = null;
      e.part = null;
      e.kick();
    }, after);
  };

  const steering = view.aim !== null;
  const inner = 18 - 7 * view.grip; // jaw inner faces: open 18, closed on the part 11
  const cue = !steering;
  const binLit = (scene === "approve" && cue) || view.flash > 0;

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
      onPointerMove={(ev) => {
        if (ev.pointerType !== "mouse") return;
        const p = local(ev);
        if (p) steer(p, false);
      }}
      onPointerLeave={(ev) => ev.pointerType === "mouse" && release(900)}
      onPointerDown={(ev) => {
        if (ev.pointerType !== "mouse") {
          tap.current = { x: ev.clientX, y: ev.clientY, t: ev.timeStamp };
          return;
        }
        const p = local(ev);
        if (p) steer(p, true);
      }}
      onPointerUp={(ev) => {
        const t = tap.current;
        tap.current = null;
        if (ev.pointerType === "mouse" || !t) return;
        if (Math.hypot(ev.clientX - t.x, ev.clientY - t.y) > 10 || ev.timeStamp - t.t > 500) return;
        const p = local(ev);
        if (!p) return;
        engine.current.touch = true;
        steer(p, true);
        release(4000);
      }}
      onPointerCancel={() => {
        tap.current = null;
      }}
    >
      {/* Floor, conveyor (rollers turn while a part rides in) and the bin */}
      <path d="M16 300H544" className="stroke-ink-line" strokeWidth="1.5" />
      <path d={`M${BELT.x0 + 16} 292V300M${BELT.x1 - 16} 292V300`} className="stroke-fog/30" strokeWidth="1.5" />
      <rect x={BELT.x0} y={BELT.top} width={BELT.x1 - BELT.x0} height="26" rx="13" className="fill-ink-raised stroke-fog/30" strokeWidth="1.5" />
      {[58, 96, 134, 172, 210].map((x) => (
        <circle key={x} cx={x} cy="279" r="6" className="console-roller stroke-fog/50" strokeWidth="1.5" strokeDasharray="4 3.4" data-on={view.belt || undefined} />
      ))}
      <path
        d={`M${BIN.x0} ${BIN.top}V300H${BIN.x1}V${BIN.top}`}
        className={cn("arm-fade", binLit ? "stroke-accent" : "stroke-fog/70")}
        strokeWidth="1.5"
      />
      <text x={BIN.x0 + 8} y={BIN.top + 14} className="fill-fog/60 font-mono text-[8px]">
        BIN 3
      </text>

      {/* Camera over the belt: field of view, calibration flash, detection box and the planned path */}
      <path d={`M${PICK} 14V32`} className="stroke-fog/30" strokeWidth="1.5" />
      <rect x={PICK - 16} y="32" width="32" height="20" rx="6" className="fill-ink-raised stroke-fog/70" strokeWidth="1.5" />
      <circle cx={PICK} cy="52" r="4.5" className={cn("arm-fade fill-accent", cue && (scene === "calibrate" || scene === "scan") ? "opacity-100" : "opacity-30")} />
      <path d={`M${PICK} 58L${PICK - 41} 262M${PICK} 58L${PICK + 41} 262`} className="stroke-fog/20" strokeWidth="1.2" strokeDasharray="3 6" />
      <path d={`M${PICK} 58L${PICK - 41} 262H${PICK + 41}Z`} className={cn("arm-fade fill-accent/10", cue && scene === "calibrate" ? "opacity-100" : "opacity-0")} />
      <g className={cn("arm-fade", cue && scene === "scan" ? "opacity-100" : "opacity-0")}>
        <rect x={PICK - 18} y={BELT.top - BOX - 7} width="36" height={BOX + 10} rx="4" className="stroke-accent" strokeWidth="1.5" strokeDasharray="6 4" />
        <text x={PICK - 18} y={BELT.top - BOX - 12} className="fill-accent font-mono text-[9px]">
          A-14 · 0.97
        </text>
      </g>
      <path
        d={`M${PICK} ${BELT.top - BOX / 2}V${SAFE + HANG + BOX / 2}H${DROP}V${BIN.floor - BOX / 2}`}
        pathLength={1}
        className={cn("arm-path stroke-accent", cue && scene === "plan" && "arm-path-on")}
        strokeWidth="1.5"
        strokeDasharray="1 1"
      />

      {/* The part: a taped box */}
      {view.part.mode !== "gone" && view.part.o > 0 && (
        <g transform={`translate(${view.part.x - BOX / 2} ${view.part.y - BOX})`} opacity={view.part.o}>
          <rect width={BOX} height={BOX} rx="3" className="fill-surface" />
          <path d={`M0 7H${BOX}M${BOX / 2} 0V7`} className="stroke-line" strokeWidth="1.5" />
        </g>
      )}

      {/* The controller cabinet beside the robot, cabled to its base */}
      <path d={`M${S.x + 28} 286C${S.x + 36} 286 ${S.x + 38} 280 ${S.x + 42} 280`} className="stroke-fog/40" strokeWidth="1.5" />
      <rect x={S.x + 42} y="250" width="44" height="50" rx="5" className="fill-ink-raised stroke-fog/50" strokeWidth="1.5" />
      <path d={`M${S.x + 50} 262H${S.x + 70}M${S.x + 50} 270H${S.x + 64}`} className="stroke-fog/40" strokeWidth="1.5" />
      <circle cx={S.x + 76} cy="262" r="2.5" className={view.part.mode === "held" || steering ? "fill-accent" : "fill-fog/50"} />

      {/* The arm: pedestal, tapered upper arm and forearm, joint housings, and a jaw gripper that points down */}
      <rect x={S.x - 28} y="292" width="56" height="8" rx="3" className="fill-ink-raised stroke-fog/60" strokeWidth="1.5" />
      <path d={`M${S.x - 14} 292V${S.y + 18}a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6V292`} className="fill-ink-raised stroke-fog/60" strokeWidth="1.5" />
      <g transform={`translate(${S.x} ${S.y}) rotate(${deg(g.upper)})`}>
        <path d={`M0 -14L${L1} -10A10 10 0 0 1 ${L1} 10L0 14A14 14 0 0 1 0 -14Z`} className="fill-ink-raised stroke-fog" strokeWidth="1.5" />
        <path d={`M24 0H${L1 - 18}`} className="stroke-ink-line" strokeWidth="3" />
      </g>
      <g transform={`translate(${g.E.x} ${g.E.y}) rotate(${deg(g.fore)})`}>
        <path d={`M0 -10L${L2} -7A7 7 0 0 1 ${L2} 7L0 10A10 10 0 0 1 0 -10Z`} className="fill-ink-raised stroke-fog" strokeWidth="1.5" />
        <path d={`M18 0H${L2 - 14}`} className="stroke-ink-line" strokeWidth="2.5" />
      </g>
      <circle cx={S.x} cy={S.y} r="17" className="fill-ink-raised stroke-fog" strokeWidth="1.5" />
      <circle cx={S.x} cy={S.y} r="7" className="stroke-fog/60" strokeWidth="1.5" />
      <circle cx={S.x} cy={S.y} r="3.5" className="fill-accent" />
      <circle cx={g.E.x} cy={g.E.y} r="12" className="fill-ink-raised stroke-fog" strokeWidth="1.5" />
      <circle cx={g.E.x} cy={g.E.y} r="4" className="fill-fog" />
      <g transform={`translate(${g.W.x} ${g.W.y})`}>
        <rect x="-6" y="0" width="12" height="8" rx="2" className="fill-ink-raised stroke-fog" strokeWidth="1.5" />
        <rect x="-20" y="8" width="40" height={HANG - 8} rx="3" className="fill-ink-raised stroke-fog" strokeWidth="1.5" />
        <rect x={-inner - 5} y={HANG - 4} width="5" height={BOX + 4} rx="2" className="fill-accent" />
        <rect x={inner} y={HANG - 4} width="5" height={BOX + 4} rx="2" className="fill-accent" />
      </g>
      <circle cx={g.W.x} cy={g.W.y} r="8" className="fill-ink-raised stroke-fog" strokeWidth="1.5" />
      <circle cx={g.W.x} cy={g.W.y} r="2.5" className="fill-accent" />

      {/* While steering: where the part's centre is headed */}
      {view.aim && (
        <g transform={`translate(${view.aim.x} ${view.aim.y + HANG + BOX / 2})`}>
          <circle r="15" className="stroke-accent" strokeWidth="1.25" strokeDasharray="3 4" />
          <circle r="2.5" className="fill-accent" />
        </g>
      )}
    </svg>
  );
}

/* ── Flow stages: HTML nodes in % of a fixed-aspect box over SVG beams in the same 560×300 space ───────────── */

type NodeState = "pending" | "active" | "done";
type StageProps = {
  scene: string;
  /** Click a node to replay the run from that step. */
  onNode?: (scene: string) => void;
  /** The run waits at the human step; clicking that node approves. */
  awaiting?: boolean;
  onApprove?: () => void;
};

const stateOf = (i: number, at: number): NodeState => (i < at ? "done" : i === at ? "active" : "pending");

/** Hover text for a node: what happens there, or what came out once it has run. */
function tip(mode: ModeId, scene: string, state: NodeState) {
  const step = scenarios.find((s) => s.id === mode)?.steps.find((s) => s.scene === scene);
  if (!step) return undefined;
  return state === "done" ? `✓ ${step.out}` : step.note;
}

function FlowNode({
  x,
  y,
  label,
  Icon,
  state,
  hint,
  onPick,
  awaiting,
  children,
}: {
  x: number;
  y: number;
  label: string;
  Icon: LucideIcon;
  state: NodeState;
  hint?: string;
  onPick?: () => void;
  awaiting?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      className="console-node"
      data-state={state}
      data-awaiting={awaiting || undefined}
      data-pick={onPick ? "" : undefined}
      data-align={x < 120 ? "start" : x > 440 ? "end" : undefined}
      style={{ left: `${(x / 560) * 100}%`, top: `${(y / 300) * 100}%` }}
      onClick={onPick}
    >
      <span className="console-node-tile">
        <Icon aria-hidden className="size-4" />
      </span>
      <span className="console-node-label">{label}</span>
      {children}
      {hint && <span className="console-tip">{hint}</span>}
    </div>
  );
}

/** A beam: a hairline track, the accent stroke that draws on as data passes, and a packet riding it while active. */
function Beam({ d, state, moving }: { d: string; state: NodeState; moving: boolean }) {
  return (
    <>
      <path d={d} className="stroke-ink-line" strokeWidth="1.5" />
      <path d={d} pathLength={100} className="console-beam" data-state={state} strokeWidth="2" />
      {moving && state === "active" && <circle r="4" className="console-packet fill-accent" />}
    </>
  );
}

/** Moves each packet along its beam's track while the stage is on screen (full motion only). */
function usePackets(root: RefObject<HTMLDivElement | null>, on: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!on || !el) return;
    let raf = 0;
    let visible = false;
    const t0 = performance.now();
    const tick = (now: number) => {
      el.querySelectorAll<SVGCircleElement>(".console-packet").forEach((c, i) => {
        const track = c.previousElementSibling?.previousElementSibling as SVGPathElement | null;
        if (!track) return;
        const len = track.getTotalLength();
        const pt = track.getPointAtLength(((((now - t0) / 1100 + i * 0.37) % 1) + 1) % 1 * len);
        c.setAttribute("cx", String(pt.x));
        c.setAttribute("cy", String(pt.y));
      });
      raf = visible ? requestAnimationFrame(tick) : 0;
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible && !raf) raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [root, on]);
}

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

export function AgentStage({ scene, onNode, awaiting, onApprove }: StageProps) {
  const moving = useMotionLevel() === "full";
  const root = useRef<HTMLDivElement>(null);
  usePackets(root, moving);
  const at = reached(AGENT_ORDER, scene);
  const node = (id: string) => stateOf(AGENT_ORDER.indexOf(id), at);
  const thinking = scene === "classify" || scene === "kb" || scene === "draft";
  const pick = (id: string) => (onNode ? () => (id === "approve" && awaiting && onApprove ? onApprove() : onNode(id)) : undefined);
  return (
    <div ref={root} className="console-flow" aria-hidden>
      <svg viewBox="0 0 560 300" className="absolute inset-0 h-full w-full" fill="none" strokeLinecap="round">
        {AGENT_IN.map((n) => (
          <Beam key={n.id} d={`M96 ${n.y}C180 ${n.y} 190 150 236 150`} state={node(n.id)} moving={moving} />
        ))}
        {AGENT_OUT.map((n) => (
          <Beam key={n.id} d={`M324 150C370 150 380 ${n.y} 464 ${n.y}`} state={node(n.id)} moving={moving} />
        ))}
        <g transform="translate(280 150)">
          <circle r="44" className="fill-ink stroke-ink-line" strokeWidth="1.5" />
          <circle r="44" className={cn("console-core-ring stroke-accent", thinking && "console-core-on")} strokeWidth="1.5" />
          {/* Thinking: three sparks orbit the core */}
          <g className="console-orbit" data-on={thinking || undefined}>
            {[0, 120, 240].map((a) => (
              <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 56} cy={Math.sin((a * Math.PI) / 180) * 56} r="2.5" className="fill-accent" />
            ))}
          </g>
          <g transform="translate(-22 -22) scale(0.229)">
            <path d={RING_PATH} className={thinking ? "fill-accent" : "fill-fog"} />
          </g>
        </g>
      </svg>
      {AGENT_IN.map((n) => (
        <FlowNode key={n.id} x={70} y={n.y} label={n.label} Icon={n.Icon} state={node(n.id)} hint={tip("agents", n.id, node(n.id))} onPick={pick(n.id)}>
          {n.id === "in" && scene === "in" && <span className="console-badge">1</span>}
        </FlowNode>
      ))}
      {AGENT_OUT.map((n) => (
        <FlowNode
          key={n.id}
          x={490}
          y={n.y}
          label={n.label}
          Icon={n.Icon}
          state={node(n.id)}
          hint={n.id === "approve" && awaiting ? "Click to approve" : tip("agents", n.id, node(n.id))}
          onPick={pick(n.id)}
          awaiting={n.id === "approve" && awaiting}
        />
      ))}
      {/* The agent core: hover for what it is doing, click to replay from classification */}
      <div className="console-core-hit console-node" data-pick={onNode ? "" : undefined} style={{ left: "50%", top: "50%" }} onClick={pick("classify")}>
        <span className="console-tip">{tip("agents", "classify", node("classify"))}</span>
      </div>
      <div className={cn("console-draft", at >= AGENT_ORDER.indexOf("draft") && "console-draft-on")}>
        {["w-[88%]", "w-[70%]", "w-[80%]"].map((w, i) => (
          <span key={w} className={cn("console-draft-line", w)} style={{ "--i": i } as CSSProperties} />
        ))}
      </div>
    </div>
  );
}

/* ── AI Automation: one order row moves through a workflow, touches three systems and a printer. ── */

const FLOW_ORDER = ["trigger", "validate", "extract", "sync", "print", "approve", "done"];
const FLOW_MAIN = [
  { id: "trigger", label: "Order sheet", Icon: FileSpreadsheet, x: 56 },
  { id: "validate", label: "Validate", Icon: ListChecks, x: 168 },
  { id: "extract", label: "Read invoice", Icon: ScanText, x: 280 },
  { id: "sync", label: "Sync", Icon: RefreshCw, x: 392 },
  { id: "print", label: "Label printer", Icon: Printer, x: 504 },
];
const SYSTEMS = ["ERP", "CRM", "Stock"];

export function FlowStage({ scene, onNode, awaiting, onApprove }: StageProps) {
  const moving = useMotionLevel() === "full";
  const root = useRef<HTMLDivElement>(null);
  usePackets(root, moving);
  const at = reached(FLOW_ORDER, scene);
  const node = (id: string) => stateOf(FLOW_ORDER.indexOf(id), at);
  const synced = at >= FLOW_ORDER.indexOf("sync");
  const onRow = at >= 0 && at < FLOW_MAIN.length;
  const chip = scenarios.find((s) => s.id === "automation")?.steps.find((s) => s.scene === scene)?.chip;
  const pick = (id: string) => (onNode ? () => (id === "approve" && awaiting && onApprove ? onApprove() : onNode(id)) : undefined);
  return (
    <div ref={root} className="console-flow" aria-hidden>
      <svg viewBox="0 0 560 300" className="absolute inset-0 h-full w-full" fill="none" strokeLinecap="round">
        {FLOW_MAIN.slice(1).map((n, i) => (
          <Beam key={n.id} d={`M${FLOW_MAIN[i]!.x + 24} 110H${n.x - 24}`} state={node(n.id)} moving={moving} />
        ))}
        <g className="flow-systems">
          {SYSTEMS.map((s, i) => (
            <Beam
              key={s}
              d={`M392 134C392 170 ${336 + i * 56} 180 ${336 + i * 56} 208`}
              state={synced ? (scene === "sync" ? "active" : "done") : "pending"}
              moving={moving}
            />
          ))}
        </g>
        <Beam d="M280 134V206" state={node("approve")} moving={moving} />
        <Beam d="M504 134V206" state={node("done")} moving={moving} />
      </svg>
      {FLOW_MAIN.map((n) => (
        <FlowNode key={n.id} x={n.x} y={110} label={n.label} Icon={n.Icon} state={node(n.id)} hint={tip("automation", n.id, node(n.id))} onPick={pick(n.id)}>
          {n.id === "extract" && <span className="flow-scan" data-on={scene === "extract" || undefined} />}
          {n.id === "print" && <span className="flow-slip" data-on={at >= FLOW_ORDER.indexOf("print") || undefined} />}
        </FlowNode>
      ))}
      <FlowNode
        x={280}
        y={226}
        label="Exceptions to you"
        Icon={UserCheck}
        state={node("approve")}
        hint={awaiting ? "Click to approve" : tip("automation", "approve", node("approve"))}
        onPick={pick("approve")}
        awaiting={awaiting}
      />
      <FlowNode x={504} y={226} label="Daily report" Icon={Send} state={node("done")} hint={tip("automation", "done", node("done"))} onPick={pick("done")} />
      {SYSTEMS.map((s, i) => (
        <span
          key={s}
          className="console-chip flow-systems"
          data-on={synced || undefined}
          style={{ left: `${((336 + i * 56) / 560) * 100}%`, top: `${(222 / 300) * 100}%`, "--i": i } as CSSProperties}
        >
          {s}
        </span>
      ))}
      {/* The order row itself, travelling down the workflow */}
      <span className="flow-doc" data-on={onRow || undefined} style={{ "--x": FLOW_MAIN[onRow ? at : 0]!.x } as CSSProperties}>
        {chip ?? ""}
      </span>
    </div>
  );
}
