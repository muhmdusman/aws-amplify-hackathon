/**
 * Friction. A box is pulled with a slowly growing force (sim/mechanics
 * pullUntilSlip). Static friction matches the pull until it reaches its
 * limit μs·N; the box then slips and sliding friction μk·N is smaller.
 */
import { G0, pullUntilSlip, SURFACES } from "@/sim/mechanics";
import type { Frame, Prim, SceneDef } from "../types";
import { arrow, label } from "./kit";

const RATE = 8; // newtons per second
const X0 = -1.1;
const FS = 0.045; // metres per newton
const VS = 0.6;
/** Longest force arrow drawn (m): heavy boxes on rubber would otherwise run off the screen. The label keeps the true value. */
const MAX_ARROW = 1.8;
const len = (F: number) => Math.min(F * FS, MAX_ARROW);

function lane(id: string, z: number, t: number, m: number, sIndex: number, names: boolean): { prims: Prim[]; r: ReturnType<typeof pullUntilSlip> } {
  const s = SURFACES[sIndex] ?? SURFACES[1];
  const r = pullUntilSlip(t, RATE, m, s.muS, s.muK);
  const size = 0.3 + 0.1 * Math.cbrt(m);
  const x = Math.min(X0 + r.x, 3.2);
  const y = size / 2;
  const surf = s.id === "ice" ? "ice" : s.id === "wood" ? "wood" : "rubber";
  const N = m * G0;
  return {
    prims: [
      { k: "ground", id: `floor-${id}`, x0: -2.6, x1: 4.2, y: 0, z0: z - 0.5, z1: z + 0.5, surface: surf, tags: [`lane-${id}`] },
      { k: "box", id: `box-${id}`, p: [x, y, z], s: [size, size, size * 0.9], tone: "a", tags: [`lane-${id}`, "box"] },
      { k: "rod", id: `rope-${id}`, a: [x + size / 2, y, z], b: [x + size / 2 + 0.9, y, z], tone: "rope", r: 0.012, tags: [`lane-${id}`, "rope"] },
      arrow(`pull-${id}`, [x + size / 2 + 0.05, y + 0.12, z], [len(r.pull), 0, 0], "force", `pull ${r.pull.toFixed(0)} N`, [`lane-${id}`, "pull"]),
      arrow(`fric-${id}`, [x - size / 2 - 0.02, 0.05, z], [-len(r.friction), 0, 0], "force", `friction ${r.friction.toFixed(0)} N`, [`lane-${id}`, "friction"]),
      arrow(`v-${id}`, [x, size + 0.25, z], [r.v * VS, 0, 0], "velocity", "v", [`lane-${id}`]),
      arrow(`W-${id}`, [x - 0.06, y, z + size * 0.46], [0, -N * FS * 0.5, 0], "force", "weight", [`lane-${id}`, "weight"]),
      arrow(`N-${id}`, [x + 0.06, y, z + size * 0.46], [0, N * FS * 0.5, 0], "force", "normal force", [`lane-${id}`, "normal"]),
      ...(names ? [label(`name-${id}`, [-2.25, 0.35, z], s.name, [`lane-${id}`], true)] : []),
    ],
    r,
  };
}

export const frictionScene: SceneDef = {
  id: "friction",
  plane: "xy",
  defaults: { m: 4, surface: 1 },
  cues: {
    pull: { duration: 5.2, hold: 1.2 },
    surfaces: { duration: 7.2, hold: 1.2 },
    heavier: { duration: 7.6, hold: 1.2 },
    graph: { duration: 5.2, hold: 1.5 },
    try: { duration: 12, hold: 1.2 },
  },
  readouts: {
    pull: { label: "Pull", unit: "N", decimals: 1 },
    friction: { label: "Friction", unit: "N", decimals: 1 },
    grip: { label: "Most grip before slipping", unit: "N", decimals: 1 },
    slide: { label: "Sliding friction", unit: "N", decimals: 1 },
  },
  frame(t, p, cue): Frame {
    if (cue === "graph") {
      const wood = SURFACES[1];
      const pts: [number, number][] = [];
      const pulls: [number, number][] = [];
      for (let k = 0; k <= 104; k++) {
        const tt = (k / 104) * 5.2;
        const r = pullUntilSlip(tt, RATE, 4, wood.muS, wood.muK);
        pts.push([tt, r.friction]);
        pulls.push([tt, r.pull]);
      }
      const now = pullUntilSlip(Math.min(t, 5.2), RATE, 4, wood.muS, wood.muK);
      return {
        prims: [
          {
            k: "plot",
            id: "graph",
            box: [-2.2, 0.3, 2.2, 3.0],
            xr: [0, 5.2],
            yr: [0, 24],
            xLabel: "Time (s)",
            yLabel: "Force (N)",
            series: [
              { pts: pulls, tone: "accent", dashed: true, label: "pull" },
              { pts, tone: "force", label: "friction" },
            ],
            marker: { x: Math.min(t, 5.2), y: now.friction, tone: "force" },
            always: true,
          },
        ],
        readouts: { pull: now.pull, friction: now.friction, grip: now.fsMax, slide: now.fk },
      };
    }
    if (cue === "surfaces") {
      const L = [lane("ice", -1.3, t, 4, 0, true), lane("wood", 0, t, 4, 1, true), lane("rubber", 1.3, t, 4, 2, true)];
      return { prims: L.flatMap((l) => l.prims), readouts: { pull: L[1].r.pull, friction: L[1].r.friction, grip: L[1].r.fsMax, slide: L[1].r.fk } };
    }
    if (cue === "heavier") {
      const a = lane("light", -0.75, t, 4, 1, false);
      const b = lane("heavy", 0.75, t, 8, 1, false);
      return {
        prims: [...a.prims, ...b.prims, label("name-light", [-2.25, 0.35, -0.75], "4 kg", ["lane-light"], true), label("name-heavy", [-2.25, 0.35, 0.75], "8 kg", ["lane-heavy"], true)],
        readouts: { pull: b.r.pull, friction: b.r.friction, grip: b.r.fsMax, slide: b.r.fk },
      };
    }
    const m = cue === "try" ? p.m : 4;
    const si = cue === "try" ? Math.round(p.surface) : 1;
    const one = lane("one", 0, t, m, si, true);
    return { prims: one.prims, readouts: { pull: one.r.pull, friction: one.r.friction, grip: one.r.fsMax, slide: one.r.fk } };
  },
};
