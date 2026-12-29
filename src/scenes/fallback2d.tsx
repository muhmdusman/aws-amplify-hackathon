"use client";
/**
 * 2D fallbacks. Same src/sim kernels, same lesson store, same controls: only
 * the drawing changes. Used when WebGL is missing, disabled, or lost.
 */
import { useEffect, useRef } from "react";
import { methodOf, PENDULUM_LENGTH, PENDULUM_THETA0, RULES } from "@/lessons/models";
import { useLessonStoreApi, type LessonState } from "@/lessons/store";
import { CUBIC, disks, secantSlope, VASE } from "@/sim/calculus";
import { createFixedStepper } from "@/sim/fixedStep";
import { stepMechanical, type Vec } from "@/sim/integrators";
import { runOrbit } from "@/sim/orbit";
import { pendulumAccel, pendulumEnergy } from "@/sim/oscillators";
import { simulateTrajectory } from "@/sim/projectile";
import { usePalette, type Palette } from "./palette";

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number, s: LessonState, dt: number, pal: Palette) => void;

function Canvas2D({ draw, label, animate = false }: { draw: Draw; label: string; animate?: boolean }) {
  const api = useLessonStoreApi();
  const pal = usePalette();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();
    let dirty = true;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dirty = true;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    const unsub = api.subscribe(() => (dirty = true));
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if ((animate && !document.hidden) || dirty) {
        const r = canvas.getBoundingClientRect();
        ctx.clearRect(0, 0, r.width, r.height);
        draw(ctx, r.width, r.height, api.getState(), dt, pal);
        dirty = false;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      unsub();
    };
  }, [api, draw, animate, pal]);

  return <canvas ref={ref} className="h-full w-full" role="img" aria-label={label} data-testid="scene-2d" />;
}

function polyline(ctx: CanvasRenderingContext2D, pts: ArrayLike<number>, map: (x: number, y: number) => [number, number]) {
  ctx.beginPath();
  for (let i = 0; i + 1 < pts.length; i += 2) {
    const [x, y] = map(pts[i], pts[i + 1]);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function Orbit2D() {
  const phase = useRef(0);
  const cache = useRef<{ key: string; path: Float32Array }>({ key: "", path: new Float32Array() });
  const draw: Draw = (ctx, w, h, s, dt, pal) => {
    const key = `${s.params.dt}-${s.params.method}`;
    if (cache.current.key !== key) cache.current = { key, path: runOrbit(methodOf(s.params.method), s.params.dt, 1, 2000).path };
    // Fit the exact circle and the whole simulated path into view.
    const path = cache.current.path;
    let minX = -1.1, maxX = 1.1, minY = -1.1, maxY = 1.1;
    for (let i = 0; i + 1 < path.length; i += 2) {
      minX = Math.min(minX, path[i]); maxX = Math.max(maxX, path[i]);
      minY = Math.min(minY, path[i + 1]); maxY = Math.max(maxY, path[i + 1]);
    }
    const pad = 36;
    const scale = Math.min((w - 2 * pad) / (maxX - minX), (h - 2 * pad - 30) / (maxY - minY));
    const cx = w / 2 - ((minX + maxX) / 2) * scale;
    const cy = h / 2 + 15 + ((minY + maxY) / 2) * scale;
    const map = (x: number, y: number): [number, number] => [cx + x * scale, cy - y * scale];
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = pal.exact;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = pal.sim;
    ctx.lineWidth = 3;
    polyline(ctx, cache.current.path, map);
    dot(ctx, cx, cy, 10, pal.accent);
    if (s.running) phase.current = (phase.current + dt / 5) % 1;
    const n = cache.current.path.length / 2;
    const i = Math.floor(phase.current * (n - 1));
    const [sx, sy] = map(cache.current.path[2 * i], cache.current.path[2 * i + 1]);
    dot(ctx, sx, sy, 6, pal.grab);
  };
  return <Canvas2D draw={draw} animate label="2D orbit: exact circle and simulated path" />;
}

export function Projectile2D() {
  const t = useRef(0);
  const draw: Draw = (ctx, w, h, s, dt, pal) => {
    const traj = simulateTrajectory({ speed: s.params.v, angleDeg: s.params.theta }, s.params.k);
    const maxX = Math.max(45, traj.range * 1.1);
    const scale = Math.min((w - 40) / maxX, (h - 120) / Math.max(10, traj.apex * 1.2));
    const ox = 20;
    const oy = h - 40;
    const map = (x: number, y: number): [number, number] => [ox + x * scale, oy - y * scale];
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, oy);
    ctx.lineTo(w, oy);
    ctx.stroke();
    ctx.fillStyle = pal.grab;
    const [px] = map(30 - 0.75, 0);
    ctx.fillRect(px, oy - 3, 1.5 * scale, 6);
    ctx.strokeStyle = pal.sim;
    ctx.lineWidth = 3;
    polyline(ctx, traj.points, map);
    if (s.running) {
      t.current += dt;
      if (t.current > traj.flightTime + 0.8) t.current = 0;
    }
    const i = Math.min(traj.points.length / 2 - 1, Math.floor(Math.min(t.current, traj.flightTime) * 240));
    const [bx, by] = map(traj.points[2 * i], traj.points[2 * i + 1]);
    dot(ctx, bx, by, 7, pal.force);
    ctx.fillStyle = pal.ink;
    ctx.font = "14px system-ui";
    ctx.fillText(`R = ${traj.range.toFixed(2)} m`, ox, 28);
  };
  return <Canvas2D draw={draw} animate label="2D projectile trajectory toward a pad at 30 metres" />;
}

export function Secant2D() {
  const draw: Draw = (ctx, w, h, s, _dt, pal) => {
    const { x, h: hh } = s.params;
    const scale = Math.min(w / 6.4, h / 5.5);
    const cx = w / 2;
    const cy = h / 2 + 10;
    const map = (px: number, py: number): [number, number] => [cx + px * scale, cy - py * scale * 0.5];
    ctx.strokeStyle = pal.line;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();
    const pts: number[] = [];
    for (let i = 0; i <= 120; i++) {
      const xx = -2.6 + (5.4 * i) / 120;
      pts.push(xx, CUBIC.f(xx));
    }
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 3;
    polyline(ctx, pts, map);
    const y = CUBIC.f(x);
    const line = (m: number, color: string, dash: number[]) => {
      ctx.setLineDash(dash);
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(...map(x - 2, y - 2 * m));
      ctx.lineTo(...map(x + 2, y + 2 * m));
      ctx.stroke();
      ctx.setLineDash([]);
    };
    line(CUBIC.df(x), pal.exact, [8, 5]);
    line(secantSlope(CUBIC, x, hh), pal.sim, []);
    dot(ctx, ...map(x, y), 7, pal.grab);
    dot(ctx, ...map(x + hh, CUBIC.f(x + hh)), 6, pal.sim);
  };
  return <Canvas2D draw={draw} label="2D graph with secant and tangent lines" />;
}

export function Disks2D() {
  const draw: Draw = (ctx, w, h, s, _dt, pal) => {
    const n = Math.round(s.params.n);
    const rule = RULES[Math.round(s.params.rule)] ?? "left";
    const scale = Math.min((w - 40) / 4.4, (h - 80) / 4.4);
    const ox = (w - 4 * scale) / 2;
    const cy = h / 2 + 10;
    ctx.fillStyle = pal.sim;
    for (const d of disks(VASE, n, rule)) {
      ctx.globalAlpha = 0.75;
      ctx.fillRect(ox + d.x0 * scale + 0.5, cy - d.radius * scale, (d.x1 - d.x0) * scale - 1, 2 * d.radius * scale);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2;
    for (const sign of [1, -1]) {
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const x = (4 * i) / 80;
        const px = ox + x * scale;
        const py = cy - sign * VASE.r(x) * scale;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  };
  return <Canvas2D draw={draw} label="2D side view of the vase and its disks" />;
}

export function Sandbox2D() {
  const sim = useRef<{ key: string; y: Vec; t: number; stepper: ReturnType<typeof createFixedStepper> } | null>(null);
  const draw: Draw = (ctx, w, h, s, dt, pal) => {
    const key = `${s.params.dt}-${s.params.method}-${s.params.c}-${s.epoch}`;
    if (!sim.current || sim.current.key !== key) {
      sim.current = { key, y: [PENDULUM_THETA0, 0], t: 0, stepper: createFixedStepper(s.params.dt, { maxStepsPerFrame: 400 }) };
    }
    const p = { length: PENDULUM_LENGTH, damping: s.params.c };
    const accel = pendulumAccel(p);
    const st = sim.current;
    if (s.running) {
      st.stepper.advance(dt, (hh) => {
        st.y = stepMechanical(methodOf(s.params.method), 1, accel, st.t, st.y, hh);
        st.t += hh;
      });
    }
    const L = Math.min(w, h) * 0.38;
    const px = w / 2;
    const py = h * 0.25;
    const bx = px + Math.sin(st.y[0]) * L;
    const by = py + Math.cos(st.y[0]) * L;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(bx, by);
    ctx.stroke();
    dot(ctx, bx, by, 12, pal.force);
    const ratio = pendulumEnergy(p, st.y) / pendulumEnergy(p, [PENDULUM_THETA0, 0]);
    const barH = Math.min(ratio, 3) * (h * 0.2);
    ctx.fillStyle = ratio > 1.02 ? pal.warn : pal.exact;
    ctx.fillRect(w - 50, h - 30 - barH, 20, barH);
    ctx.fillStyle = pal.ink;
    ctx.font = "14px system-ui";
    ctx.fillText(`E/E₀ = ${ratio.toFixed(2)}`, w - 150, h - 10);
  };
  return <Canvas2D draw={draw} animate label="2D pendulum with an energy bar" />;
}
