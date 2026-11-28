"use client";

import { useEffect, useRef } from "react";
import { FRAG, ORBIT_SECONDS, STILL_HEIGHT, STILL_LIGHT_ANGLE, VERT } from "./orbit-ring-shader";

const MAX_DPR = 1.5;
const MAX_TILT = (4 * Math.PI) / 180;
const FRAME_MS = 1000 / 60;

/**
 * Live hero ring (DESIGN.md §6.7): raw WebGL2, one full-panel canvas framed exactly like the still
 * ([data-ring-frame]) so it can fade in over it without a seam. The light orbits once every 40s, the ring tilts
 * ≤4° toward the pointer with spring smoothing, DPR is capped at 1.5, and the loop stops off-screen, in a hidden
 * tab, and on context loss (the still stays underneath). Load it only through HeroRing's gate.
 */
export function OrbitRing({ onFail }: { onFail: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const frame = canvas?.parentElement?.querySelector<HTMLElement>("[data-ring-frame]");
    const gl = canvas?.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!canvas || !frame || !gl) {
      onFail();
      return;
    }

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      onFail();
      return;
    }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    const u = (name: string) => gl.getUniformLocation(prog, name);
    const uOrigin = u("uOrigin"), uUnit = u("uUnit"), uLight = u("uLight"), uTilt = u("uTilt"), uTime = u("uTime");

    // Framing: map the still's box onto the canvas so both show the same pixels.
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const c = canvas.getBoundingClientRect();
      const f = frame.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(c.width * dpr));
      canvas.height = Math.max(1, Math.round(c.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      const cx = (f.left + f.width / 2 - c.left) * dpr;
      const cy = (c.bottom - (f.top + f.height / 2)) * dpr; // gl_FragCoord is bottom-up
      gl.uniform2f(uOrigin, cx, cy);
      gl.uniform1f(uUnit, (f.height || STILL_HEIGHT) * dpr);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    // Spring-smoothed tilt toward the pointer.
    const target = { x: 0, y: 0 };
    const tilt = { x: 0, y: 0, vx: 0, vy: 0 };
    const onPointer = (e: PointerEvent) => {
      target.x = -((e.clientY / window.innerHeight) * 2 - 1) * MAX_TILT;
      target.y = ((e.clientX / window.innerWidth) * 2 - 1) * MAX_TILT;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let raf = 0;
    let visible = true;
    let shown = false;
    let last = 0;
    let clock = 0; // seconds of animated time; it only advances while running, so pauses never jump
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const dtMs = last ? now - last : FRAME_MS;
      if (dtMs < FRAME_MS - 1) return; // cap at 60fps on high-refresh screens
      last = now;
      const dt = Math.min(dtMs, 50) / 1000;
      clock += dt;
      for (const k of ["x", "y"] as const) {
        const v = k === "x" ? "vx" : "vy";
        tilt[v] += ((target[k] - tilt[k]) * 40 - tilt[v] * 11) * dt;
        tilt[k] += tilt[v] * dt;
      }
      gl.uniform1f(uLight, STILL_LIGHT_ANGLE + (clock / ORBIT_SECONDS) * Math.PI * 2);
      gl.uniform2f(uTilt, tilt.x, tilt.y);
      gl.uniform1f(uTime, clock);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!shown) {
        shown = true;
        canvas.dataset.ready = "";
      }
    };
    const run = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (visible && document.visibilityState === "visible") raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      run();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", run);

    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      onFail();
    };
    canvas.addEventListener("webglcontextlost", onLost);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", run);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [onFail]);

  return <canvas ref={ref} aria-hidden="true" className="hero-canvas" />;
}
