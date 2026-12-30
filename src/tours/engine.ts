/** Pure helpers shared by both renderers and the tests. */
import { OPTIONAL_KINDS, type CueDef, type Prim, type V3, type View } from "./types";

/** Scene time for a cue: loops with a hold at the end, or clamps. */
export function cueTime(t: number, cue: CueDef): number {
  if (!Number.isFinite(cue.duration)) return t;
  const hold = cue.hold ?? 1;
  if (cue.loop === false) return Math.min(t, cue.duration);
  const cycle = cue.duration + hold;
  return Math.min(t % cycle, cue.duration);
}

/** Does a selector ("id", "tag", "prefix*", "*") match this primitive? */
export function matches(p: Prim, sel: string): boolean {
  if (sel === "*") return true;
  if (sel.endsWith("*")) {
    const pre = sel.slice(0, -1);
    return p.id.startsWith(pre) || (p.tags ?? []).some((t) => t.startsWith(pre));
  }
  return p.id === sel || (p.tags ?? []).includes(sel);
}

export function matchesAny(p: Prim, sels: readonly string[]): boolean {
  for (const s of sels) if (matches(p, s)) return true;
  return false;
}

export function isVisible(p: Prim, shown: readonly string[]): boolean {
  if (p.hide) return false;
  if (!OPTIONAL_KINDS.has(p.k) || p.always) return true;
  return matchesAny(p, shown);
}

/** Apparent half-width and half-height of a view's framing box, seen at its pitch. */
export function frameHalfSize(view: View): { hw: number; hh: number; hd: number } {
  const pitch = ((view.pitch ?? 14) * Math.PI) / 180;
  const w = view.w ?? 2 * view.radius;
  const h = view.h ?? 2 * view.radius;
  const d = view.depth ?? (view.w || view.h ? 0 : 2 * view.radius);
  return { hw: w / 2, hh: (h * Math.cos(pitch) + d * Math.sin(pitch)) / 2, hd: d / 2 };
}

/** Camera position that fits the view's box (or sphere) in a viewport of the given aspect. */
export function fitCamera(view: View, aspect: number, fovDeg = 40, margin = 1.12): { position: V3; distance: number } {
  const half = (fovDeg * Math.PI) / 360;
  const hHalf = Math.atan(Math.tan(half) * aspect);
  let d: number;
  if (view.w || view.h) {
    const { hw, hh, hd } = frameHalfSize(view);
    d = Math.max((hw * margin) / Math.tan(hHalf), (hh * margin) / Math.tan(half)) + hd;
  } else {
    d = (view.radius * margin) / Math.sin(Math.min(half, hHalf));
  }
  const yaw = ((view.yaw ?? 0) * Math.PI) / 180;
  const pitch = ((view.pitch ?? 14) * Math.PI) / 180;
  const [x, y, z] = view.target;
  return {
    position: [x + d * Math.cos(pitch) * Math.sin(yaw), y + d * Math.sin(pitch), z + d * Math.cos(pitch) * Math.cos(yaw)],
    distance: d,
  };
}

/** 2D projection used by the canvas renderer and its framing. */
export function project2D(plane: "xy" | "xz", p: V3): [number, number] {
  if (plane === "xz") return [p[0], p[2]];
  // Light oblique projection: nearer objects (larger z) sit lower and slightly right.
  return [p[0] + 0.18 * p[2], -(p[1] - 0.42 * p[2])];
}

/** Stable structure signature: same ids and kinds in the same order. */
export function structure(prims: Prim[]): string {
  return prims.map((p) => `${p.k}:${p.id}`).join("|");
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

/** Axis-aligned bounds of the solid parts of a frame (labels and ground excluded). */
export function bounds(prims: Prim[], shown: readonly string[] = ["*"]): { min: V3; max: V3 } | null {
  const min: V3 = [Infinity, Infinity, Infinity];
  const max: V3 = [-Infinity, -Infinity, -Infinity];
  const put = (p: V3, r: number | V3 = 0) => {
    for (let i = 0; i < 3; i++) {
      const ri = typeof r === "number" ? r : r[i];
      min[i] = Math.min(min[i], p[i] - ri);
      max[i] = Math.max(max[i], p[i] + ri);
    }
  };
  for (const p of prims) {
    if (!isVisible(p, shown) && p.k !== "plot") continue;
    switch (p.k) {
      case "box":
        put(p.p, [p.s[0] / 2, p.s[1] / 2, p.s[2] / 2]);
        break;
      case "ball":
      case "puck":
        put(p.p, p.r);
        break;
      case "rod":
      case "spring":
        put(p.a);
        put(p.b);
        break;
      case "arrow":
        put(p.from);
        put([p.from[0] + p.v[0], p.from[1] + p.v[1], p.from[2] + p.v[2]]);
        break;
      case "path":
      case "dots":
        for (const q of p.pts) put(q);
        break;
      case "arc":
        put(p.c, p.r);
        break;
      case "bar":
        put(p.p, 0.2);
        break;
      case "plot":
        put([p.box[0], p.box[1], 0]);
        put([p.box[2], p.box[3], 0]);
        break;
      default:
        break;
    }
  }
  if (!Number.isFinite(min[0])) return null;
  return { min, max };
}

/** View that contains the frame's bounds, never smaller than the authored view. */
export function autoView(view: View, prims: Prim[]): View {
  const b = bounds(prims);
  if (!b) return view;
  const c: V3 = [(b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2];
  const r = Math.hypot(b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]) / 2;
  if (view.w || view.h) {
    return { ...view, target: c, w: Math.max(b.max[0] - b.min[0], (view.w ?? 0) * 0.6), h: Math.max(b.max[1] - b.min[1], (view.h ?? 0) * 0.6), depth: b.max[2] - b.min[2] };
  }
  return { ...view, target: c, radius: Math.max(r * 1.02, view.radius * 0.6) };
}
