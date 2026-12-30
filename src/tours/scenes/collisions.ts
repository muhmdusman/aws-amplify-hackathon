/**
 * Momentum and collisions. Carts on a smooth track; at contact the
 * velocities change instantly by the 1D elastic or sticky formulas
 * (sim/mechanics). Purple bars show each cart's momentum and the total.
 */
import { elastic1D, kineticEnergy, sticky1D } from "@/sim/mechanics";
import type { Frame, Prim, SceneDef } from "../types";
import { arrow, cart, label } from "./kit";

const HALF = 0.35;
const END = 3.8;
const VS = 0.3;
const PS = 0.22; // bar metres per kg·m/s
const MAX_BRICKS = 4;

export function collide(t: number, mA: number, uA: number, mB: number, uB: number, sticky: boolean, xA0 = -2.6, xB0 = 0.3) {
  const gap = xB0 - xA0 - 2 * HALF;
  const rel = uA - uB;
  const tc = rel > 0 ? gap / rel : Infinity;
  if (t < tc) return { xA: xA0 + uA * t, xB: xB0 + uB * t, vA: uA, vB: uB, hit: false, tc };
  const [vA, vB] = sticky ? [sticky1D(mA, uA, mB, uB), sticky1D(mA, uA, mB, uB)] : elastic1D(mA, uA, mB, uB);
  const xAc = xA0 + uA * tc;
  const xBc = xB0 + uB * tc;
  // The picture freezes when a cart reaches the end of the track. A bumper
  // stopping it would be an outside force, and the total momentum shown
  // would drop to zero, as if momentum had been lost in the collision.
  const tB = vB > 0 ? tc + (END - xBc) / vB : Infinity;
  const tA = vA < 0 ? tc + (-END - xAc) / vA : Infinity;
  const stopAt = Math.min(tA, tB);
  const dt = Math.min(t, stopAt) - tc;
  return { xA: xAc + vA * dt, xB: xBc + vB * dt, vA, vB, hit: true, tc, stopAt };
}

function track(): Prim[] {
  return [
    { k: "ground", id: "track", x0: -END - 0.8, x1: END + 0.8, y: 0, z0: -0.5, z1: 0.5, surface: "track" },
    { k: "box", id: "stop-left", p: [-END - HALF - 0.1, 0.12, 0], s: [0.16, 0.24, 0.8], tone: "metal", tags: ["bumpers"] },
    { k: "box", id: "stop-right", p: [END + HALF + 0.1, 0.12, 0], s: [0.16, 0.24, 0.8], tone: "metal", tags: ["bumpers"] },
  ];
}

function cartWithBar(id: "A" | "B", x: number, v: number, m: number, tone: "a" | "b", z = 0): Prim[] {
  return [
    ...cart(`cart-${id}`, x, z, tone, Math.round(m) - 1, MAX_BRICKS, [id]),
    arrow(`v-${id}`, [x, 0.72, z], [v * VS, 0, 0], "velocity", "v", [id]),
    { k: "bar", id: `p-${id}`, p: [x, 1.05, z], value: m * v, scale: PS, tone: "momentum", label: `${(m * v).toFixed(1)}`, tags: [id, "momentum"] },
    label(`name-${id}`, [x, -0.02, z + 0.55], `${m} kg`, [id], true),
  ];
}

export const collisionsScene: SceneDef = {
  id: "collisions",
  plane: "xy",
  defaults: { mA: 1, mB: 1, uA: 2, sticky: 0 },
  cues: {
    moving: { duration: 3.2, hold: 0.6 },
    bounce: { duration: 3.6, hold: 1.2 },
    stick: { duration: 3.6, hold: 1.2 },
    lightHeavy: { duration: 3.6, hold: 1.2 },
    try: { duration: 4.2, hold: 1.2 },
  },
  readouts: {
    pBefore: { label: "Total momentum before", unit: "kg·m/s", decimals: 2 },
    pNow: { label: "Total momentum now", unit: "kg·m/s", decimals: 2 },
    ke: { label: "Movement energy kept", unit: "%", decimals: 0 },
    vA: { label: "Cart A speed now", unit: "m/s", decimals: 2 },
    vB: { label: "Cart B speed now", unit: "m/s", decimals: 2 },
  },
  frame(t, p, cue): Frame {
    if (cue === "moving") {
      // Same speed, double the mass: double the momentum.
      const x = -2.6 + 1.5 * t;
      return {
        prims: [
          // Lanes far enough apart that the two carts never overlap on screen.
          { k: "ground", id: "track-1", x0: -END - 0.8, x1: END + 0.8, y: 0, z0: -1.5, z1: -0.5, surface: "track" },
          { k: "ground", id: "track-2", x0: -END - 0.8, x1: END + 0.8, y: 0, z0: 0.5, z1: 1.5, surface: "track" },
          ...cartWithBar("A", x, 1.5, 1, "a", -1.0),
          ...cartWithBar("B", x, 1.5, 3, "b", 1.0),
        ],
        readouts: {},
      };
    }
    const [mA, mB, uA, sticky] =
      cue === "bounce" ? [1, 1, 2, false] : cue === "stick" ? [1, 1, 2, true] : cue === "lightHeavy" ? [1, 3, 2, false] : [p.mA, p.mB, p.uA, p.sticky >= 0.5];
    const s = collide(t, mA, uA, mB, 0, sticky);
    const before = mA * uA;
    const now = mA * s.vA + mB * s.vB;
    const keBefore = kineticEnergy(mA, uA);
    const keAfter = s.hit ? kineticEnergy(mA, s.vA) + kineticEnergy(mB, s.vB) : keBefore;
    return {
      prims: [
        ...track(),
        ...cartWithBar("A", s.xA, s.vA, mA, "a"),
        ...cartWithBar("B", s.xB, s.vB, mB, "b"),
        { k: "box", id: "velcro", p: [s.xB - HALF - 0.02, 0.22, 0], s: [0.04, 0.12, 0.3], tone: "c", tags: ["velcro"], hide: !sticky },
        { k: "bar", id: "p-total", p: [-1.2, 1.75, 0], value: now, scale: PS, tone: "momentum", label: `total ${now.toFixed(1)}`, tags: ["total", "momentum"] },
      ],
      readouts: { pBefore: before, pNow: now, ke: (keAfter / keBefore) * 100, vA: s.vA, vB: s.vB },
    };
  },
};
