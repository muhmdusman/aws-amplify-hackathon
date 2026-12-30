/**
 * What is a force? A 2 kg box on a smooth floor is pushed and pulled.
 * Smooth floor: the only horizontal forces are the ones drawn, so the box's
 * acceleration is exactly net force ÷ mass.
 */
import { constantAccel } from "@/sim/mechanics";
import type { Frame, Prim, SceneDef } from "../types";
import { arrow, label } from "./kit";

const M = 2;
const HALF = 0.4;
const H = 0.6;
const END = 2.9;
const FS = 0.075; // metres of arrow per newton
const VS = 0.35; // metres of arrow per m/s

function world(): Prim[] {
  return [
    { k: "ground", id: "floor", x0: -3.8, x1: 3.8, y: 0, z0: -0.7, z1: 0.7, surface: "plain" },
    { k: "box", id: "stop-left", p: [-END - HALF - 0.08, 0.12, 0], s: [0.16, 0.24, 1.0], tone: "metal", tags: ["bumpers"] },
    { k: "box", id: "stop-right", p: [END + HALF + 0.08, 0.12, 0], s: [0.16, 0.24, 1.0], tone: "metal", tags: ["bumpers"] },
  ];
}

const clampX = (x: number) => Math.max(-END, Math.min(END, x));

function boxPrims(x: number, v: number): Prim[] {
  return [
    { k: "box", id: "box", p: [x, H / 2, 0], s: [2 * HALF, H, 0.6], tone: "a", tags: ["box"] },
    arrow("v", [x, H + 0.28, 0], [v * VS, 0, 0], "velocity", "v", ["box"]),
  ];
}

/** Steady force F for `dur` seconds from rest at x0, then gliding. */
function pulse(t: number, F: number, dur: number, x0: number, t0 = 0) {
  if (t < t0) return { x: x0, v: 0, acting: false };
  const a = F / M;
  const tt = t - t0;
  if (tt < dur) {
    const s = constantAccel(a, tt);
    return { x: clampX(x0 + s.x), v: s.v, acting: true };
  }
  const s = constantAccel(a, dur);
  const x = x0 + s.x + s.v * (tt - dur);
  return { x: clampX(x), v: Math.abs(x) >= END ? 0 : s.v, acting: false };
}

function ropes(x: number, left: number, right: number, labels = true): Prim[] {
  const out: Prim[] = [];
  out.push({ k: "rod", id: "rope-left", a: [x - HALF, H * 0.5, 0], b: [x - HALF - 1.0, H * 0.5, 0], tone: "rope", r: 0.014, tags: ["ropes"], hide: left <= 0 });
  out.push({ k: "rod", id: "rope-right", a: [x + HALF, H * 0.5, 0], b: [x + HALF + 1.0, H * 0.5, 0], tone: "rope", r: 0.014, tags: ["ropes"], hide: right <= 0 });
  out.push(arrow("pull-left", [x - HALF - 0.05, H * 0.5 + 0.16, 0], [-left * FS, 0, 0], "force", labels ? `pull ${left} N` : undefined, ["pulls"], left <= 0));
  out.push(arrow("pull-right", [x + HALF + 0.05, H * 0.5 + 0.16, 0], [right * FS, 0, 0], "force", labels ? `pull ${right} N` : undefined, ["pulls"], right <= 0));
  return out;
}

export const forcesScene: SceneDef = {
  id: "forces",
  plane: "xy",
  defaults: { left: 3, right: 7 },
  cues: {
    push: { duration: 3.4, hold: 1 },
    pull: { duration: 3.4, hold: 1 },
    stop: { duration: 3, hold: 1 },
    balanced: { duration: 3, hold: 0.5 },
    unbalanced: { duration: 2.4, hold: 1 },
    try: { duration: 5, hold: 1 },
  },
  readouts: {
    net: { label: "Net force (to the right)", unit: "N", decimals: 1 },
    a: { label: "Speeding up by", unit: "m/s each second", decimals: 2 },
    v: { label: "Speed now", unit: "m/s", decimals: 2 },
  },
  frame(t, p, cue): Frame {
    if (cue === "push" || cue === "pull") {
      const s = pulse(t, 8, 0.5, -2.2, 0.5);
      const push = cue === "push";
      const prims: Prim[] = [
        ...world(),
        ...boxPrims(s.x, s.v),
        arrow("push", [s.x - HALF - 0.65, H * 0.5, 0], [0.6, 0, 0], "force", "push", ["push"], !(push && s.acting)),
        { k: "rod", id: "rope", a: [s.x + HALF, H * 0.5, 0], b: [s.x + HALF + 1.0, H * 0.5, 0], tone: "rope", r: 0.014, tags: ["ropes"], hide: push },
        arrow("pull", [s.x + HALF + 0.05, H * 0.5 + 0.16, 0], [0.6, 0, 0], "force", "pull", ["pull"], push || !s.acting),
      ];
      return { prims, readouts: { net: s.acting ? 8 : 0, a: s.acting ? 4 : 0, v: s.v } };
    }
    if (cue === "stop") {
      // Moving right at 2 m/s; a 8 N push from the front slows it to rest in 0.5 s.
      const v0 = 2;
      const t0 = 0.8;
      let x = -2.2 + v0 * Math.min(t, t0);
      let v = v0;
      if (t > t0) {
        const tt = Math.min(t - t0, 0.5);
        x += v0 * tt - 0.5 * 4 * tt * tt;
        v = v0 - 4 * tt;
      }
      const acting = t > t0 && t < t0 + 0.5;
      return {
        prims: [...world(), ...boxPrims(x, v), arrow("brake", [x + HALF + 0.65, H * 0.5, 0], [-0.6, 0, 0], "force", "push back", ["push"], !acting)],
        readouts: { net: acting ? -8 : 0, a: acting ? -4 : 0, v },
      };
    }
    if (cue === "balanced") {
      return { prims: [...world(), ...boxPrims(0, 0), ...ropes(0, 6, 6), arrow("net", [0, H + 0.62, 0], [0, 0, 0], "force", "net force", ["net"])], readouts: { net: 0, a: 0, v: 0 } };
    }
    const left = cue === "try" ? p.left : 4;
    const right = cue === "try" ? p.right : 8;
    const net = right - left;
    const a = net / M;
    const s = constantAccel(a, t);
    const x = clampX(s.x);
    const v = Math.abs(x) >= END ? 0 : s.v;
    return {
      prims: [...world(), ...boxPrims(x, v), ...ropes(x, left, right), arrow("net", [x, H + 0.62, 0], [net * FS, 0, 0], "force", `net ${Math.abs(net).toFixed(net % 1 ? 1 : 0)} N`, ["net"])],
      readouts: { net, a, v },
    };
  },
};

export { M as FORCES_MASS };
