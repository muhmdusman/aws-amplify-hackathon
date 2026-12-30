/**
 * Circular motion, seen from above. A ball on a string goes round a post at
 * steady speed (sim/mechanics circle). The string pulls it toward the
 * centre with F = m v² / r; if the string is cut, the ball moves off in a
 * straight line along the direction it was going.
 */
import { centripetalForce, circle } from "@/sim/mechanics";
import type { Frame, Prim, SceneDef, V3 } from "../types";
import { arrow, label } from "./kit";

const Y = 0.25;
const VS = 0.32;
const FS = 0.08;

function setup(id: string, cx: number, t: number, v: number, r: number, m: number, releaseAt = Infinity, name?: string): { prims: Prim[]; F: number; period: number } {
  const released = t >= releaseAt;
  const c = circle(v, r, Math.min(t, releaseAt));
  let x = cx + c.x;
  let z = -c.y;
  // Velocity in scene coordinates (x, z) with z = −y so it turns counter-clockwise seen from above.
  const vx = c.vx;
  const vz = -c.vy;
  if (released) {
    x += vx * (t - releaseAt);
    z += vz * (t - releaseAt);
  }
  const F = centripetalForce(m, v, r);
  const pos: V3 = [x, Y, z];
  const toC: V3 = [cx - x, 0, -z];
  const len = Math.hypot(toC[0], toC[2]) || 1;
  const pts: V3[] = [];
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    pts.push([cx + r * Math.cos(a), 0.02, r * Math.sin(a)]);
  }
  return {
    prims: [
      { k: "ball", id: `post-${id}`, p: [cx, Y, 0], r: 0.06, tone: "metal", tags: [`set-${id}`, "post"] },
      { k: "path", id: `orbit-${id}`, pts, tone: "muted", dashed: true, tags: [`set-${id}`, "path"] },
      { k: "rod", id: `string-${id}`, a: [cx, Y, 0], b: pos, tone: "rope", r: 0.01, tags: [`set-${id}`, "string"], hide: released },
      { k: "ball", id: `ball-${id}`, p: pos, r: 0.07 + 0.05 * Math.cbrt(m), tone: "a", tags: [`set-${id}`, "ball"] },
      arrow(`v-${id}`, [x, Y + 0.12, z], [vx * VS, 0, vz * VS], "velocity", "v", [`set-${id}`]),
      arrow(`F-${id}`, [x, Y - 0.02, z], [(toC[0] / len) * F * FS, 0, (toC[2] / len) * F * FS], "force", "pull to centre", [`set-${id}`, "centripetal"], released),
      ...(name ? [label(`name-${id}`, [cx, Y, r + 0.55], name, [`set-${id}`], true)] : []),
    ],
    F: released ? 0 : F,
    period: c.period,
  };
}

export const circularScene: SceneDef = {
  id: "circular",
  plane: "xz",
  defaults: { v: 2, r: 1, m: 0.5 },
  cues: {
    spin: { duration: Infinity },
    release: { duration: 4.6, hold: 0.8 },
    faster: { duration: Infinity },
    try: { duration: Infinity },
  },
  readouts: {
    F: { label: "String pull (to the centre)", unit: "N", decimals: 1 },
    T: { label: "Time for one lap", unit: "s", decimals: 2 },
    F2: { label: "Faster ball's string pull", unit: "N", decimals: 1 },
  },
  frame(t, p, cue): Frame {
    if (cue === "faster") {
      const a = setup("A", -1.5, t, 1.5, 1, 0.5, Infinity, "slow");
      const b = setup("B", 1.5, t, 3, 1, 0.5, Infinity, "twice as fast");
      return { prims: [...a.prims, ...b.prims], readouts: { F: a.F, F2: b.F, T: a.period } };
    }
    const v = cue === "try" ? p.v : 2;
    const r = cue === "try" ? p.r : 1;
    const m = cue === "try" ? p.m : 0.5;
    const one = setup("A", 0, t, v, r, m, cue === "release" ? 1.9 : Infinity);
    return { prims: one.prims, readouts: { F: one.F, T: one.period } };
  },
};
