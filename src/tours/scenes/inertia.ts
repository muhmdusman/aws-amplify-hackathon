/**
 * Newton's first law. Pucks given the same push slide on three surfaces;
 * a frictionless lane never slows; a cart hits a block and the ball on top
 * keeps going (inertia). Friction: deceleration μ g (sim/mechanics slide()).
 */
import { G0, slide } from "@/sim/mechanics";
import type { Frame, Prim, SceneDef } from "../types";
import { arrow, label } from "./kit";

export const LANES = [
  { id: "mat", name: "Rough mat", mu: 0.5, z: -1.3, surface: "carpet" as const },
  { id: "wood", name: "Wooden floor", mu: 0.2, z: 0, surface: "wood" as const },
  { id: "ice", name: "Ice", mu: 0.03, z: 1.3, surface: "ice" as const },
];
const X0 = -2.6;
const X1 = 3.6;
const PUSH = 0.4;
const R = 0.26;
const H = 0.1;
const VS = 0.55; // arrow metres per (m/s)
const FS = 0.16; // arrow metres per (N/kg)

/** Puck pushed from rest to v0 over PUSH seconds, then sliding with friction. */
export function puckAt(t: number, v0: number, mu: number) {
  if (t < PUSH) {
    const a = v0 / PUSH;
    return { x: 0.5 * a * t * t, v: a * t, pushing: true, stopped: false };
  }
  const s = slide(v0, mu, t - PUSH);
  return { x: (v0 * PUSH) / 2 + s.x, v: s.v, pushing: false, stopped: s.stopped };
}

function lanePrims(lane: { id: string; name: string; mu: number; z: number; surface: "carpet" | "wood" | "ice" | "plain" }, t: number, v0: number, puckTone: "a" | "b" | "c" = "a", mass = 1, wrap = false): Prim[] {
  const s = puckAt(t, v0, lane.mu);
  let x = X0 + s.x;
  if (wrap) x = X0 + (s.x % (X1 - X0 - 0.4));
  const y = H / 2;
  const r = R * Math.cbrt(mass);
  const top = H + 0.25;
  return [
    { k: "ground", id: `ground-${lane.id}`, x0: X0 - 0.8, x1: X1, y: 0, z0: lane.z - 0.5, z1: lane.z + 0.5, surface: lane.surface, tags: [`lane-${lane.id}`] },
    { k: "puck", id: `puck-${lane.id}`, p: [x, y, lane.z], r, h: H, tone: puckTone, tags: [`lane-${lane.id}`, "pucks"] },
    arrow(`v-${lane.id}`, [x, top, lane.z], [s.v * VS, 0, 0], "velocity", "v", [`lane-${lane.id}`]),
    arrow(`push-${lane.id}`, [x - r - 0.75, y, lane.z], [0.7, 0, 0], "force", "push", [`lane-${lane.id}`], !s.pushing),
    arrow(`f-${lane.id}`, [x - r, y, lane.z], [-lane.mu * G0 * FS, 0, 0], "force", "friction", [`lane-${lane.id}`, "friction"], s.pushing || s.stopped || lane.mu === 0),
    label(`name-${lane.id}`, [X0 - 0.4, 0.35, lane.z], lane.name, [`lane-${lane.id}`], true),
  ];
}

/** Cart (with a ball on top) rolling into a block. */
function crashPrims(t: number): Prim[] {
  const v = 1.6;
  const z = 0;
  const blockX = 1.7;
  const cartLen = 0.8;
  const startFront = -1.6;
  const tHit = (blockX - 0.1 - startFront) / v;
  const front = t < tHit ? startFront + v * t : blockX - 0.1;
  const cx = front - cartLen / 2;
  const cartTop = 0.34;
  const ballR = 0.12;
  // The ball keeps v after the cart stops: slides off the front, then falls.
  let bx = cx;
  let by = cartTop + ballR;
  let bv = v;
  let landed = false;
  if (t >= tHit) {
    const dt = t - tHit;
    const edge = cartLen / 2;
    const tEdge = edge / v;
    bx = blockX - 0.1 - cartLen / 2 + Math.min(dt, tEdge) * v;
    if (dt > tEdge) {
      const tf = dt - tEdge;
      const tLand = Math.sqrt((2 * cartTop) / G0);
      const ff = Math.min(tf, tLand);
      bx += v * ff;
      by = cartTop + ballR - 0.5 * G0 * ff * ff;
      if (tf >= tLand) {
        landed = true;
        bv = 0;
        by = ballR;
      }
    }
  }
  return [
    { k: "ground", id: "ground-crash", x0: -2.6, x1: 3.6, y: 0, z0: -0.7, z1: 0.7, surface: "wood" },
    { k: "box", id: "block", p: [blockX + 0.2, 0.25, z], s: [0.4, 0.5, 0.9], tone: "metal", tags: ["block"] },
    { k: "box", id: "cart-body", p: [cx, 0.21, z], s: [cartLen, 0.24, 0.5], tone: "b", tags: ["cart"] },
    { k: "ball", id: "cart-w1", p: [cx - 0.28, 0.08, z - 0.2], r: 0.08, tone: "ink", tags: ["cart"] },
    { k: "ball", id: "cart-w2", p: [cx + 0.28, 0.08, z - 0.2], r: 0.08, tone: "ink", tags: ["cart"] },
    { k: "ball", id: "cart-w3", p: [cx - 0.28, 0.08, z + 0.2], r: 0.08, tone: "ink", tags: ["cart"] },
    { k: "ball", id: "cart-w4", p: [cx + 0.28, 0.08, z + 0.2], r: 0.08, tone: "ink", tags: ["cart"] },
    { k: "ball", id: "rider", p: [bx, by, z], r: ballR, tone: "a", tags: ["rider"] },
    arrow("v-cart", [cx, 0.75, z], [(t < tHit ? v : 0) * VS, 0, 0], "velocity", "v cart", ["cart"]),
    arrow("v-rider", [bx, by + 0.28, z], [bv * VS, 0, 0], "velocity", "v ball", ["rider"], landed),
    label("label-block", [blockX + 0.2, 0.75, z], "block", ["block"]),
  ];
}

export const inertiaScene: SceneDef = {
  id: "inertia",
  plane: "xy",
  defaults: { v0: 1.6, mu: 0.2, light: 1, heavy: 4 },
  cues: {
    lanes: { duration: PUSH + 1.6 / (0.03 * G0), hold: 1.2 },
    frictionless: { duration: 4.4, hold: 0.4 },
    mass: { duration: 7, hold: 1 },
    crash: { duration: 3.4, hold: 1.2 },
    try: { duration: 30, hold: 1 },
  },
  readouts: {
    v: { label: "Speed now", unit: "m/s", decimals: 2 },
    stop: { label: "Distance before stopping", unit: "m", decimals: 2 },
    vlight: { label: "1 kg puck: speed after the push", unit: "m/s", decimals: 2 },
    vheavy: { label: "4 kg puck: speed after the push", unit: "m/s", decimals: 2 },
  },
  frame(t, p, cue): Frame {
    if (cue === "crash") return { prims: crashPrims(t) };
    if (cue === "frictionless") {
      const lane = { id: "none", name: "No friction", mu: 0, z: 0, surface: "ice" as const };
      return { prims: lanePrims(lane, t, p.v0, "a", 1, true), readouts: { v: puckAt(t, p.v0, 0).v } };
    }
    if (cue === "mass") {
      // Same push force for both: the light puck reaches 2 m/s, the 4x heavier one 0.5 m/s.
      const light = { id: "light", name: "1 kg puck", mu: 0.03, z: -0.7, surface: "ice" as const };
      const heavy = { id: "heavy", name: "4 kg puck", mu: 0.03, z: 0.7, surface: "ice" as const };
      const vh = p.v0 * (p.light / p.heavy);
      return {
        prims: [...lanePrims(light, t, p.v0, "a", p.light), ...lanePrims(heavy, t, vh, "b", p.heavy)],
        readouts: { vlight: p.v0, vheavy: vh },
      };
    }
    if (cue === "try") {
      const lane = { id: "yours", name: "Your puck", mu: p.mu, z: 0, surface: (p.mu < 0.06 ? "ice" : p.mu < 0.3 ? "wood" : "carpet") as "ice" | "wood" | "carpet" };
      const s = puckAt(t, p.v0, p.mu);
      return {
        prims: lanePrims(lane, t, p.v0, "a", 1, p.mu === 0),
        readouts: { v: s.v, stop: p.mu > 0 ? (p.v0 * PUSH) / 2 + slide(p.v0, p.mu, 0).stopDistance : Number.POSITIVE_INFINITY },
      };
    }
    const prims = LANES.flatMap((l, i) => lanePrims(l, t, p.v0, (["a", "b", "c"] as const)[i]));
    return { prims, readouts: { v: puckAt(t, p.v0, LANES[1].mu).v } };
  },
};
