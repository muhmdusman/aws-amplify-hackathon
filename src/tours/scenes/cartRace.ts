/**
 * Newton's second law. Carts pushed by a steady force on a smooth track:
 * a = F / m, so x = ½ a t² and v = a t (sim/mechanics constantAccel()).
 * Dots mark where each cart was every half second.
 */
import { constantAccel } from "@/sim/mechanics";
import type { Frame, Prim, SceneDef } from "../types";
import { arrow, cart, CART_TOP, label } from "./kit";

const X0 = -3.4;
const XEND = 4.6;
const FS = 0.11; // metres of arrow per newton
const AS = 0.32; // per m/s²
const VS = 0.22; // per m/s
const MAX_BRICKS = 9;
const CART_MASS = 1;

function lane(id: "A" | "B", z: number, t: number, F: number, m: number, tone: "a" | "b"): { prims: Prim[]; a: number; v: number; x: number } {
  const a = F / m;
  const tEnd = Math.sqrt((2 * (XEND - X0)) / Math.max(a, 1e-6));
  const tt = Math.min(t, tEnd);
  const { x: dx, v } = constantAccel(a, tt);
  const x = X0 + dx;
  const prims: Prim[] = [
    { k: "ground", id: `track-${id}`, x0: X0 - 0.8, x1: XEND + 0.6, y: 0, z0: z - 0.45, z1: z + 0.45, surface: "track", tags: [`lane-${id}`] },
    ...cart(`cart-${id}`, x, z, tone, Math.max(0, Math.round(m - CART_MASS)), MAX_BRICKS, [`lane-${id}`, "carts"]),
    arrow(`F-${id}`, [x + 0.36, 0.21, z], [F * FS, 0, 0], "force", `push ${fmt(F)} N`, [`lane-${id}`, "push"]),
    arrow(`a-${id}`, [x - 0.3, CART_TOP + 0.62, z], [a * AS, 0, 0], "accel", "a", [`lane-${id}`]),
    arrow(`v-${id}`, [x - 0.3, CART_TOP + 0.38, z], [v * VS, 0, 0], "velocity", "v", [`lane-${id}`]),
    label(`name-${id}`, [X0 - 0.55, 0.62, z], `Cart ${id}`, [`lane-${id}`], true),
  ];
  const dots: [number, number, number][] = [];
  for (let k = 0; k * 0.5 <= tt + 1e-9 && k < 16; k++) dots.push([X0 + constantAccel(a, k * 0.5).x, 0.03, z + 0.36]);
  prims.push({ k: "dots", id: `dots-${id}`, pts: dots, tone: tone, r: 0.05, max: 16, tags: [`lane-${id}`, "snapshots"] });
  return { prims, a, v, x };
}

function fmt(v: number) {
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}

export const cartRaceScene: SceneDef = {
  id: "cart-race",
  plane: "xy",
  defaults: { F: 4, m: 2 },
  cues: {
    one: { duration: 2.9, hold: 1.2 },
    twoForce: { duration: 2.9, hold: 1.2 },
    twoMass: { duration: 2.9, hold: 1.2 },
    graph: { duration: 3.6, hold: 1.5 },
    try: { duration: 6, hold: 1 },
  },
  readouts: {
    a: { label: "Acceleration", unit: "m/s²", decimals: 2 },
    v: { label: "Speed now", unit: "m/s", decimals: 2 },
    aB: { label: "Cart B acceleration", unit: "m/s²", decimals: 2 },
    t: { label: "Time", unit: "s", decimals: 1 },
  },
  frame(t, p, cue): Frame {
    const { F, m } = p;
    if (cue === "graph") {
      const tt = Math.min(t, 3);
      const line = (a: number): [number, number][] => [[0, 0], [3, 3 * a]];
      return {
        prims: [
          {
            k: "plot",
            id: "graph",
            box: [-2.3, 0.3, 2.3, 3.1],
            xr: [0, 3],
            yr: [0, 13],
            xLabel: "Time (s)",
            yLabel: "Speed (m/s)",
            series: [
              { pts: line(F / m), tone: "a", label: `Cart A: ${fmt(F)} N on ${fmt(m)} kg` },
              { pts: line((2 * F) / m), tone: "b", label: `Cart B: ${fmt(2 * F)} N on ${fmt(m)} kg` },
            ],
            marker: { x: tt, y: (tt * F) / m, tone: "a" },
            always: true,
          },
        ],
        readouts: { a: F / m, aB: (2 * F) / m, t: tt },
      };
    }
    if (cue === "twoForce" || cue === "twoMass") {
      const A = lane("A", -0.75, t, F, m, "a");
      const B = cue === "twoForce" ? lane("B", 0.75, t, 2 * F, m, "b") : lane("B", 0.75, t, F, 2 * m, "b");
      return { prims: [...A.prims, ...B.prims], readouts: { a: A.a, v: A.v, aB: B.a, t } };
    }
    const A = lane("A", 0, t, F, m, "a");
    return { prims: A.prims, readouts: { a: A.a, v: A.v, t } };
  },
};
