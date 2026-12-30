/**
 * Newton's cradle for the landing page. Ideal cradle: the end ball swings
 * as a pendulum; at the bottom it passes all its momentum through the row,
 * so only the far ball swings out, and back again.
 */
import { pendulumAt, pendulumTable } from "@/sim/mechanics";
import type { Frame, Prim, SceneDef, V3 } from "../types";
import { memo } from "./kit";

const N = 5;
const R = 0.15;
const L = 1.2;
const TOP = 1.85;
const AMP = 0.55;
const table = memo((g: number) => pendulumTable(L, AMP, g, 720), (g) => g.toFixed(3), 2);

/** Angle of each ball: only one end ball is ever out of line. */
export function cradleAngles(t: number): number[] {
  // Start with the left ball raised (θ = −AMP).
  const { theta } = pendulumAt(table(9.8), t);
  const th = -theta;
  const out = new Array<number>(N).fill(0);
  if (th < 0) out[0] = th;
  else out[N - 1] = th;
  return out;
}

export const cradleScene: SceneDef = {
  id: "cradle",
  plane: "xy",
  defaults: {},
  cues: { loop: { duration: Infinity } },
  readouts: {},
  frame(t): Frame {
    const angles = cradleAngles(t);
    const prims: Prim[] = [
      { k: "box", id: "base", p: [0, 0.04, 0], s: [2.4, 0.08, 1.1], tone: "metal" },
      { k: "box", id: "post-l", p: [-1.05, TOP / 2 + 0.04, 0], s: [0.05, TOP, 0.05], tone: "metal" },
      { k: "box", id: "post-r", p: [1.05, TOP / 2 + 0.04, 0], s: [0.05, TOP, 0.05], tone: "metal" },
      { k: "box", id: "beam", p: [0, TOP + 0.04, 0], s: [2.15, 0.05, 0.05], tone: "metal" },
    ];
    for (let i = 0; i < N; i++) {
      const x = (i - (N - 1) / 2) * 2 * R;
      const a = angles[i];
      const pivot: V3 = [x, TOP + 0.02, 0];
      const ball: V3 = [x + L * Math.sin(a), TOP + 0.02 - L * Math.cos(a), 0];
      prims.push({ k: "rod", id: `s${i}`, a: pivot, b: [ball[0] - Math.sin(a) * R, ball[1] + Math.cos(a) * R, 0], tone: "rope", r: 0.006 });
      prims.push({ k: "ball", id: `b${i}`, p: ball, r: R * 0.98, tone: "metal" });
    }
    return { prims };
  },
};
