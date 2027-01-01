"use client";
/**
 * Canvas renderer. Draws the same primitives as the 3D renderer in a light
 * oblique projection. Used for diagram steps (graphs, free-body diagrams)
 * and as the complete fallback when WebGL is unavailable.
 */
import { useEffect, useRef } from "react";
import { autoView, cueTime, isVisible, matchesAny, project2D } from "../engine";
import { getScene } from "../scenes";
import { useStageApi, type StageState } from "../stage";
import type { Prim, V3, View } from "../types";
import { readColors, type Colors } from "./colors";
import { useLang } from "@/i18n/LangProvider";
import { textDir } from "@/i18n/labels";
import { wireRadius } from "./helix";
import { translatePrims } from "./translate";
import { labelPriority, placeLabels } from "./labels";

interface Cam {
  cx: number;
  cy: number;
  scale: number;
}

/** Canvas can't read CSS variables, so resolve the page's real font family once. */
let family = "";
function fontFamily(): string {
  if (!family) family = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";
  return family;
}
const font = (weight: number, px: number) => `${weight} ${px}px ${fontFamily()}`;

export function Scene2D({ label, pushReadouts = true }: { label: string; pushReadouts?: boolean }) {
  const api = useStageApi();
  const ref = useRef<HTMLCanvasElement>(null);
  // Labels are drawn in the page's language; the draw loop reads the translator through a ref.
  const { tl } = useLang();
  const tlRef = useRef(tl);
  useEffect(() => {
    tlRef.current = tl;
  }, [tl]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let w = 1;
    let h = 1;
    let cam: Cam | null = null;
    let goal: Cam | null = null;
    let lastEpoch = -1;
    let lastPush = 0;
    let last = performance.now();
    const memory = new Map<string, number>();
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lastEpoch = -1;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const s = api.getState();
      const scene = getScene(s.sceneId);
      const cue = scene.cues[s.cue] ?? { duration: Infinity };
      const frame = scene.frame(cueTime(s.t, cue), s.params, s.cue);
      if (s.epoch !== lastEpoch) {
        const view = s.view.auto ? autoView(s.view, frame.prims) : s.view;
        goal = fit2D(view, scene.plane, w, h);
        if (!cam || s.reducedMotion || lastEpoch === -1) cam = { ...goal };
        lastEpoch = s.epoch;
      }
      if (cam && goal) {
        const k = s.reducedMotion ? 1 : 1 - Math.exp(-dt * 5);
        cam.cx += (goal.cx - cam.cx) * k;
        cam.cy += (goal.cy - cam.cy) * k;
        cam.scale += (goal.scale - cam.scale) * k;
      }
      draw(ctx, w, h, translatePrims(frame.prims, tlRef.current), s, scene.plane, cam!, readColors(), now / 1000, memory);
      if (pushReadouts && frame.readouts && now - lastPush > 120) {
        lastPush = now;
        s.set({ readouts: frame.readouts });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [api, pushReadouts]);

  return <canvas ref={ref} className="block h-full w-full" role="img" aria-label={label} data-testid="scene-2d" />;
}

function fit2D(view: View, plane: "xy" | "xz", w: number, h: number): Cam {
  const [tx, ty] = project2D(plane, view.target);
  // Size of the view's box as drawn by project2D (oblique side view, or top-down).
  const W = view.w ?? 2 * view.radius;
  const Hh = view.h ?? 2 * view.radius;
  const D = view.depth ?? (view.w || view.h ? 0 : 2 * view.radius);
  const hw = plane === "xz" ? W / 2 : (W + 0.18 * D) / 2;
  const hh = plane === "xz" ? D / 2 : (Hh + 0.42 * D) / 2;
  const scale = Math.min(w / (2 * hw * 1.1), h / (2 * hh * 1.1));
  return { cx: w / 2 - tx * scale, cy: h / 2 - ty * scale, scale };
}

const ORDER: Record<Prim["k"], number> = { ground: 0, path: 1, plot: 1, box: 2, puck: 2, ball: 2, rod: 3, spring: 3, dots: 4, arc: 5, bar: 6, arrow: 7, label: 8 };

function depth(p: Prim): number {
  if ("p" in p) return p.p[2];
  if (p.k === "rod" || p.k === "spring") return (p.a[2] + p.b[2]) / 2;
  if (p.k === "arrow") return p.from[2];
  return 0;
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number, prims: Prim[], s: StageState, plane: "xy" | "xz", cam: Cam, c: Colors, time: number, memory: Map<string, number>) {
  // Positions below are left edges: in a right-to-left page "start" would mean the right edge.
  ctx.textAlign = "left";
  ctx.clearRect(0, 0, w, h);
  const P = (p: V3): [number, number] => {
    const [x, y] = project2D(plane, p);
    return [cam.cx + x * cam.scale, cam.cy + y * cam.scale];
  };
  const hl = s.highlight;
  const pulse = s.reducedMotion ? 1 : 0.75 + 0.25 * Math.sin(time * 4);
  const list = prims.filter((p) => isVisible(p, s.show)).sort((a, b) => ORDER[a.k] - ORDER[b.k] || depth(a) - depth(b));
  const labels: { id: string; x: number; y: number; text: string; color: string; dim: boolean; priority: number }[] = [];
  for (const p of list) {
    const isHl = hl.length > 0 && matchesAny(p, hl);
    const dim = hl.length > 0 && !isHl && p.k !== "ground" && p.k !== "label";
    ctx.save();
    ctx.globalAlpha = dim ? 0.3 : 1;
    if (isHl) {
      ctx.shadowColor = c.grab;
      ctx.shadowBlur = 16 * pulse;
    }
    const tone = "tone" in p && p.tone ? c.tone[p.tone] : c.ink;
    switch (p.k) {
      case "ground": {
        const q = [P([p.x0, p.y, p.z0]), P([p.x1, p.y, p.z0]), P([p.x1, p.y, p.z1]), P([p.x0, p.y, p.z1])];
        ctx.fillStyle = c.surface[p.surface];
        poly(ctx, q);
        ctx.fill();
        ctx.strokeStyle = c.line;
        ctx.lineWidth = 1;
        ctx.stroke();
        const f0 = P([p.x0, p.y, p.z1]);
        const f1 = P([p.x1, p.y, p.z1]);
        ctx.fillStyle = shade(c.surface[p.surface], -0.18);
        ctx.fillRect(f0[0], f0[1], f1[0] - f0[0], 0.05 * cam.scale);
        break;
      }
      case "box": {
        const [x, y, z] = p.p;
        const [sx, sy, sz] = p.s;
        const top = [P([x - sx / 2, y + sy / 2, z - sz / 2]), P([x + sx / 2, y + sy / 2, z - sz / 2]), P([x + sx / 2, y + sy / 2, z + sz / 2]), P([x - sx / 2, y + sy / 2, z + sz / 2])];
        ctx.fillStyle = shade(tone, 0.18);
        poly(ctx, top);
        ctx.fill();
        const a = P([x - sx / 2, y + sy / 2, z + sz / 2]);
        const b = P([x + sx / 2, y - sy / 2, z + sz / 2]);
        ctx.fillStyle = tone;
        ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
        ctx.strokeStyle = shade(tone, -0.3);
        ctx.lineWidth = 1;
        ctx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
        break;
      }
      case "ball": {
        const [x, y] = P(p.p);
        const r = Math.max(2, p.r * cam.scale);
        const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        g.addColorStop(0, shade(tone, 0.45));
        g.addColorStop(1, shade(tone, -0.15));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "puck": {
        const [x, y] = P(p.p);
        const rx = p.r * cam.scale;
        const ry = rx * 0.42;
        const hh = p.h * cam.scale;
        ctx.fillStyle = shade(tone, -0.2);
        ctx.beginPath();
        ctx.ellipse(x, y + hh / 2, rx, ry, 0, 0, Math.PI);
        ctx.lineTo(x - rx, y - hh / 2);
        ctx.ellipse(x, y - hh / 2, rx, ry, 0, Math.PI, 0, true);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = shade(tone, 0.15);
        ctx.beginPath();
        ctx.ellipse(x, y - hh / 2, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "rod": {
        const a = P(p.a);
        const b = P(p.b);
        ctx.strokeStyle = tone;
        ctx.lineWidth = Math.max(1.5, (p.r ?? 0.01) * 2 * cam.scale);
        ctx.lineCap = "round";
        line(ctx, a, b);
        break;
      }
      case "spring": {
        const a = P(p.a);
        const b = P(p.b);
        const n = (p.coils ?? 10) * 2;
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const amp = Math.max(4, (p.r ?? 0.05) * cam.scale);
        ctx.strokeStyle = tone;
        ctx.lineWidth = Math.min(4, Math.max(2, wireRadius(p.r ?? 0.05, p.wire) * 2 * cam.scale));
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        for (let i = 1; i < n; i++) {
          const f = i / n;
          const sgn = i % 2 ? 1 : -1;
          ctx.lineTo(a[0] + dx * f + nx * amp * sgn, a[1] + dy * f + ny * amp * sgn);
        }
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
        break;
      }
      case "path": {
        ctx.strokeStyle = tone;
        ctx.lineWidth = 2;
        ctx.setLineDash(p.dashed ? [6, 6] : []);
        ctx.beginPath();
        p.pts.forEach((q, i) => {
          const [x, y] = P(q);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.setLineDash([]);
        break;
      }
      case "dots": {
        ctx.fillStyle = tone;
        for (const q of p.pts) {
          const [x, y] = P(q);
          ctx.beginPath();
          ctx.arc(x, y, Math.max(2.5, (p.r ?? 0.04) * cam.scale), 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "arc": {
        const [x, y] = P(p.c);
        const r = p.r * cam.scale;
        ctx.strokeStyle = tone;
        ctx.lineWidth = 2;
        ctx.beginPath();
        // World angles are counter-clockwise; screen y points down.
        ctx.arc(x, y, r, -p.a0, -p.a1, p.a1 > p.a0);
        ctx.stroke();
        break;
      }
      case "bar": {
        const [x, y] = P(p.p);
        const bw = p.value * p.scale * cam.scale;
        ctx.fillStyle = tone;
        ctx.fillRect(Math.min(x, x + bw), y - 6, Math.abs(bw), 12);
        if (p.label) labels.push({ id: p.id, x: x + bw / 2, y: y - 18, text: p.label, color: tone, dim, priority: labelPriority(p.k, isHl) });
        break;
      }
      case "arrow": {
        const a = P(p.from);
        const b = P([p.from[0] + p.v[0], p.from[1] + p.v[1], p.from[2] + p.v[2]]);
        const width = p.tone === "force" ? 5 : p.tone === "velocity" ? 4 : 3.5;
        arrow2D(ctx, a, b, tone, width);
        if (p.label) {
          const dx = b[0] - a[0];
          const dy = b[1] - a[1];
          const len = Math.hypot(dx, dy) || 1;
          labels.push({ id: p.id, x: b[0] + (dx / len) * 14 - (dy / len) * 12, y: b[1] + (dy / len) * 14 + (dx / len) * 12, text: p.label, color: tone, dim, priority: labelPriority(p.k, isHl) });
        }
        break;
      }
      case "label": {
        const [x, y] = P(p.p);
        labels.push({ id: p.id, x, y, text: p.text, color: p.tone ? tone : c.ink, dim, priority: labelPriority(p.k, isHl) });
        break;
      }
      case "plot":
        drawPlot(ctx, p, w, h, c);
        break;
    }
    ctx.restore();
  }
  // Labels last: hidden if far off-canvas, kept inside the canvas, never overlapping.
  ctx.font = font(600, w < 500 ? 12 : 13);
  const placed = new Map(placeLabels(labels.map((l) => ({ id: l.id, x: l.x, y: l.y, w: ctx.measureText(l.text).width + 12, h: 22, priority: l.priority })), w, h, 28, memory).map((q) => [q.id, q]));
  labels.forEach((l) => {
    const q = placed.get(l.id);
    if (!q) return;
    const tw = ctx.measureText(l.text).width + 12;
    const x = q.x;
    const y = q.y;
    ctx.globalAlpha = l.dim ? 0.45 : 1;
    ctx.fillStyle = c.surface0;
    roundRect(ctx, x, y, tw, 22, 11);
    ctx.fill();
    ctx.strokeStyle = l.color;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = c.ink;
    ctx.direction = textDir(l.text);
    ctx.fillText(l.text, x + 6, y + 15);
    ctx.direction = "ltr";
  });
  ctx.globalAlpha = 1;
}

/**
 * Graphs fill the canvas (they are drawn alone, in diagram steps) and adapt
 * their margins, fonts and tick count so they stay readable on a phone.
 */
function drawPlot(ctx: CanvasRenderingContext2D, p: Extract<Prim, { k: "plot" }>, w: number, h: number, c: Colors) {
  ctx.textAlign = "left";
  const small = w < 520 || h < 340;
  const bw = Math.min(w - 16, 820);
  const bh = Math.min(h - 16, 540);
  const bx = (w - bw) / 2;
  const by = (h - bh) / 2;
  const named = p.series.filter((s) => s.label);
  const row = small ? 17 : 20;
  const left = bx + (small ? 52 : 66);
  const right = bx + bw - (small ? 14 : 20);
  const top = by + 14 + named.length * row + 8;
  const bottom = by + bh - (small ? 40 : 48);
  const X = (v: number) => left + ((v - p.xr[0]) / (p.xr[1] - p.xr[0])) * (right - left);
  const Y = (v: number) => bottom - ((v - p.yr[0]) / (p.yr[1] - p.yr[0])) * (bottom - top);
  ctx.fillStyle = c.surface0;
  roundRect(ctx, bx, by, bw, bh, 14);
  ctx.fill();
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 1;
  ctx.stroke();
  // Grid and tick labels.
  ctx.font = font(400, small ? 11 : 12);
  ctx.fillStyle = c.ink2;
  ctx.strokeStyle = c.line;
  const maxTicks = small ? 4 : 6;
  for (const v of ticks(p.xr, maxTicks)) {
    ctx.beginPath();
    ctx.moveTo(X(v), top);
    ctx.lineTo(X(v), bottom);
    ctx.stroke();
    const tx = fmtTick(v);
    ctx.fillText(tx, X(v) - ctx.measureText(tx).width / 2, bottom + 15);
  }
  for (const v of ticks(p.yr, maxTicks)) {
    ctx.beginPath();
    ctx.moveTo(left, Y(v));
    ctx.lineTo(right, Y(v));
    ctx.stroke();
    const tx = fmtTick(v);
    ctx.fillText(tx, left - 7 - ctx.measureText(tx).width, Y(v) + 4);
  }
  ctx.strokeStyle = c.ink;
  ctx.lineWidth = 1.5;
  line(ctx, [left, bottom], [right, bottom]);
  line(ctx, [left, bottom], [left, top]);
  // Axis names.
  ctx.fillStyle = c.ink;
  ctx.font = font(600, small ? 12 : 13);
  ctx.fillText(p.xLabel, (left + right) / 2 - ctx.measureText(p.xLabel).width / 2, bottom + (small ? 32 : 38));
  ctx.save();
  ctx.translate(bx + (small ? 17 : 22), (top + bottom) / 2 + ctx.measureText(p.yLabel).width / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(p.yLabel, 0, 0);
  ctx.restore();
  // Lines, with the key above the plot area.
  let ly = by + 14 + row / 2;
  for (const s of p.series) {
    ctx.strokeStyle = c.tone[s.tone];
    ctx.lineWidth = 3;
    ctx.setLineDash(s.dashed ? [7, 6] : []);
    ctx.beginPath();
    s.pts.forEach(([a, b], i) => (i ? ctx.lineTo(X(a), Y(b)) : ctx.moveTo(X(a), Y(b))));
    ctx.stroke();
    if (s.label) {
      ctx.beginPath();
      ctx.moveTo(left, ly);
      ctx.lineTo(left + 26, ly);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = c.ink;
      ctx.fillText(s.label, left + 34, ly + 4.5);
      ly += row;
    }
    ctx.setLineDash([]);
  }
  if (p.marker) {
    ctx.fillStyle = c.tone[p.marker.tone];
    ctx.strokeStyle = c.surface0;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(X(p.marker.x), Y(p.marker.y), 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function ticks([a, b]: [number, number], max = 6): number[] {
  const span = b - a;
  const step = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 20, 30, 50].find((s) => span / s <= max) ?? 100;
  const out: number[] = [];
  for (let v = Math.ceil(a / step - 1e-9) * step; v <= b + 1e-9; v += step) out.push(Number(v.toFixed(6)));
  return out;
}

function fmtTick(v: number): string {
  return Math.abs(v) < 10 && !Number.isInteger(v) ? v.toFixed(2).replace(/0$/, "") : String(Math.round(v));
}

function poly(ctx: CanvasRenderingContext2D, q: [number, number][]) {
  ctx.beginPath();
  q.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}

function line(ctx: CanvasRenderingContext2D, a: [number, number], b: [number, number]) {
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.stroke();
}

function arrow2D(ctx: CanvasRenderingContext2D, a: [number, number], b: [number, number], color: string, width: number) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (len < 2) return;
  const ux = dx / len;
  const uy = dy / len;
  const head = Math.min(len * 0.45, 8 + width * 2);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  line(ctx, a, [b[0] - ux * head * 0.8, b[1] - uy * head * 0.8]);
  ctx.beginPath();
  ctx.moveTo(b[0], b[1]);
  ctx.lineTo(b[0] - ux * head - uy * head * 0.55, b[1] - uy * head + ux * head * 0.55);
  ctx.lineTo(b[0] - ux * head + uy * head * 0.55, b[1] - uy * head - ux * head * 0.55);
  ctx.closePath();
  ctx.fill();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Lighten (amt > 0) or darken (amt < 0) a #rrggbb colour. */
export function shade(hex: string, amt: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const ch = (v: number) => Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt));
  const r = ch((n >> 16) & 255);
  const g = ch((n >> 8) & 255);
  const b = ch(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}
