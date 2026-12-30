/** Small builders so scene files read like descriptions. */
import type { Prim, Tone, V3 } from "../types";

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const scale = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];

export function arrow(id: string, from: V3, v: V3, tone: Tone, label?: string, tags: string[] = [], hide = false): Prim {
  const len = Math.hypot(v[0], v[1], v[2]);
  return { k: "arrow", id, from, v, tone, label, tags: [toneTag(tone), ...tags], hide: hide || len < 0.02 };
}

export function label(id: string, p: V3, text: string, tags: string[] = [], always = false, tone?: Tone): Prim {
  return { k: "label", id, p, text, tags: ["labels", ...tags], always, tone };
}

function toneTag(t: Tone): string {
  return t === "force" ? "forces" : t === "velocity" ? "velocities" : t === "accel" ? "accelerations" : t === "momentum" ? "momenta" : "arrows";
}

/** A wheeled cart: body, 4 wheels and up to `maxBricks` bricks (hidden beyond `bricks`). */
export function cart(id: string, x: number, z: number, tone: Tone, bricks = 0, maxBricks = 0, tags: string[] = []): Prim[] {
  const w = 0.7;
  const h = 0.22;
  const d = 0.42;
  const y = 0.1 + h / 2;
  const out: Prim[] = [{ k: "box", id: `${id}-body`, p: [x, y, z], s: [w, h, d], tone, tags: [id, ...tags] }];
  for (const [dx, dz, n] of [[-0.24, -0.18, 1], [0.24, -0.18, 2], [-0.24, 0.18, 3], [0.24, 0.18, 4]] as const) {
    out.push({ k: "ball", id: `${id}-wheel${n}`, p: [x + dx, 0.08, z + dz], r: 0.08, tone: "ink", tags: [id, ...tags] });
  }
  for (let i = 0; i < maxBricks; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    out.push({
      k: "box",
      id: `${id}-brick${i}`,
      p: [x - 0.22 + col * 0.22, 0.1 + h + 0.06 + row * 0.12, z],
      s: [0.2, 0.11, 0.3],
      tone: "wood",
      tags: [id, `${id}-load`, ...tags],
      hide: i >= bricks,
    });
  }
  return out;
}

export const CART_TOP = 0.1 + 0.22;

/** Deterministic memo for expensive per-parameter precomputation. */
export function memo<K, V>(fn: (k: K) => V, keyOf: (k: K) => string, size = 16): (k: K) => V {
  const cache = new Map<string, V>();
  return (k) => {
    const key = keyOf(k);
    const hit = cache.get(key);
    if (hit !== undefined) return hit;
    const v = fn(k);
    cache.set(key, v);
    if (cache.size > size) cache.delete(cache.keys().next().value as string);
    return v;
  };
}
