/**
 * Newton's third law: two carts on a smooth track push apart with a spring.
 * While the spring pushes (0.25 s; 3 s in the slow "pair" cue), each cart feels the same size force in
 * opposite directions, so m_A v_A = m_B v_B afterwards (total momentum zero).
 */
import type { Frame, Prim, SceneDef } from "../types";
import { arrow, cart, label } from "./kit";

const T0 = 0.7;
const TAU = 0.25;
/** Push time in the slow "pair" cue (s): it starts at T0 and ends at T0 + PAIR_TAU. */
export const PAIR_TAU = 3;
const END = 3.6;
const W = 0.35; // half cart length
const FS = 0.05;
const VS = 0.35;
const MAX_BRICKS = 6;

export function pushApart(t: number, F: number, mA: number, mB: number, tau = TAU) {
  const aA = F / mA;
  const aB = F / mB;
  const move = (a: number) => {
    if (t < T0) return { d: 0, v: 0 };
    const tt = t - T0;
    if (tt < tau) return { d: 0.5 * a * tt * tt, v: a * tt };
    return { d: 0.5 * a * tau * tau + a * tau * (tt - tau), v: a * tau };
  };
  const A = move(aA);
  const B = move(aB);
  const xA = Math.max(-END, -W - A.d);
  const xB = Math.min(END, W + B.d);
  return { xA, xB, vA: xA <= -END ? 0 : -A.v, vB: xB >= END ? 0 : B.v, pushing: t >= T0 && t < T0 + tau };
}

function prims(t: number, F: number, mA: number, mB: number, names: boolean, tau: number, fs = FS): Prim[] {
  const s = pushApart(t, F, mA, mB, tau);
  const out: Prim[] = [
    { k: "ground", id: "track", x0: -END - 0.8, x1: END + 0.8, y: 0, z0: -0.5, z1: 0.5, surface: "track" },
    { k: "box", id: "stop-left", p: [-END - W - 0.1, 0.12, 0], s: [0.16, 0.24, 0.8], tone: "metal", tags: ["bumpers"] },
    { k: "box", id: "stop-right", p: [END + W + 0.1, 0.12, 0], s: [0.16, 0.24, 0.8], tone: "metal", tags: ["bumpers"] },
    ...cart("cart-A", s.xA, 0, "a", Math.round(mA) - 1, MAX_BRICKS, ["A"]),
    ...cart("cart-B", s.xB, 0, "b", Math.round(mB) - 1, MAX_BRICKS, ["B"]),
    { k: "spring", id: "spring", a: [s.xA + W, 0.21, 0], b: [s.xB - W, 0.21, 0], tone: "metal", r: 0.06, coils: 8, tags: ["spring"], hide: s.xB - s.xA - 2 * W < 0.02 },
    arrow("F-on-A", [s.xA - W, 0.21, 0], [-F * fs, 0, 0], "force", names ? "B pushes A" : "push", ["A", "pair"], !s.pushing),
    arrow("F-on-B", [s.xB + W, 0.21, 0], [F * fs, 0, 0], "force", names ? "A pushes B" : "push", ["B", "pair"], !s.pushing),
    arrow("v-A", [s.xA, 0.8, 0], [s.vA * VS, 0, 0], "velocity", "v", ["A"]),
    arrow("v-B", [s.xB, 0.8, 0], [s.vB * VS, 0, 0], "velocity", "v", ["B"]),
    label("name-A", [s.xA, 1.12, 0], `A: ${mA} kg`, ["A"], true),
    label("name-B", [s.xB, 1.12, 0], `B: ${mB} kg`, ["B"], true),
  ];
  return out;
}

export const thirdLawScene: SceneDef = {
  id: "third-law",
  plane: "xy",
  defaults: { mA: 2, mB: 2, F: 24 },
  cues: {
    equal: { duration: 3.6, hold: 1 },
    pair: { duration: 4.6, hold: 1 },
    unequal: { duration: 3.6, hold: 1 },
    try: { duration: 4.2, hold: 1 },
  },
  readouts: {
    FA: { label: "Push on A", unit: "N", decimals: 0 },
    FB: { label: "Push on B", unit: "N", decimals: 0 },
    vA: { label: "A's speed after", unit: "m/s", decimals: 2 },
    vB: { label: "B's speed after", unit: "m/s", decimals: 2 },
  },
  frame(t, p, cue): Frame {
    const [mA, mB] = cue === "unequal" ? [4, 1] : cue === "try" ? [p.mA, p.mB] : [2, 2];
    // The "pair" cue pushes gently for three whole seconds, so the two forces stay
    // on screen while the sentences about them are read. Its arrows use a larger
    // scale (the push is only 1 N); both arrows always share one scale.
    const tau = cue === "pair" ? PAIR_TAU : TAU;
    const F = cue === "try" ? p.F : cue === "pair" ? 1 : 24;
    const s = pushApart(t, F, mA, mB, tau);
    return {
      prims: prims(t, F, mA, mB, cue !== "equal", tau, cue === "pair" ? 0.6 : FS),
      readouts: { FA: s.pushing ? F : 0, FB: s.pushing ? F : 0, vA: (F * tau) / mA, vB: (F * tau) / mB },
    };
  },
};
