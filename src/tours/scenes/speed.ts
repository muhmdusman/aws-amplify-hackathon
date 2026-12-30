/**
 * Speed, distance and time. Cars drive along a straight road marked every
 * 10 m and drop a dot each second, so equal gaps mean a steady speed. The
 * world is drawn at 1 unit = 10 m. Speed = distance ÷ time throughout; the
 * "average" cue speeds up and slows down (x = D(3u² − 2u³), u = t/T) so its
 * top speed (1.5 D/T) is higher than its average speed (D/T).
 */
import type { Frame, Prim, SceneDef } from "../types";
import { arrow, label } from "./kit";

/** World units per metre. */
export const W = 0.1;
export const V_FAST = 10;
export const V_SLOW = 5;
/** The "average" trip: 60 m in 10 s. */
export const AVG_D = 60;
export const AVG_T = 10;
export const TRIP = 40;
const MARKERS = 13; // 0 to 120 m
const VS = 0.04; // arrow world units per m/s

/** Distance (m) after t seconds at a steady speed v (m/s): d = v t. */
export const steady = (v: number, t: number) => v * Math.max(0, t);

/** The speeding-up-and-slowing-down trip: distance (m) and speed (m/s) at time t. */
export function avgTrip(t: number): { d: number; v: number } {
  const u = Math.min(1, Math.max(0, t / AVG_T));
  return { d: AVG_D * (3 * u * u - 2 * u * u * u), v: u >= 1 ? 0 : ((AVG_D * 6 * u * (1 - u)) / AVG_T) };
}

function road(id: string, z: number, lengthM: number): Prim[] {
  const out: Prim[] = [{ k: "ground", id: `road-${id}`, x0: -1, x1: lengthM * W + 0.6, y: 0, z0: z - 0.32, z1: z + 0.32, surface: "track", tags: ["road"] }];
  return out;
}

function markers(lengthM: number, z: number): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i < MARKERS; i++) {
    const m = i * 10;
    const hide = m > lengthM;
    out.push({ k: "rod", id: `tick-${i}`, a: [m * W, 0.001, z - 0.3], b: [m * W, 0.001, z + 0.3], tone: "muted", r: 0.008, tags: ["markers"], hide });
    // Every mark has a line; every second one (0, 20, 40 m...) is labelled, so phones aren't crowded.
    out.push({ ...label(`tick-label-${i}`, [m * W, -0.1, z + 0.34], `${m} m`, ["markers"], true), hide: hide || i % 2 === 1 });
  }
  return out;
}

/**
 * A car: body, cabin, four wheels and an arrow for its speed (blue: velocity).
 * Drawn about twice life size so it reads on a phone; its front bumper marks its distance.
 */
function car(id: string, xM: number, z: number, v: number, tone: "a" | "b", name?: string): Prim[] {
  const L = 0.8;
  const x = xM * W - L / 2;
  const out: Prim[] = [
    { k: "box", id: `${id}-body`, p: [x, 0.16, z], s: [L, 0.16, 0.36], tone, tags: [id, "car"] },
    { k: "box", id: `${id}-cabin`, p: [x - 0.06, 0.31, z], s: [0.44, 0.15, 0.32], tone: "metal", tags: [id, "car"] },
  ];
  for (const [dx, dz, n] of [[-0.25, -0.18, 1], [0.25, -0.18, 2], [-0.25, 0.18, 3], [0.25, 0.18, 4]] as const)
    out.push({ k: "ball", id: `${id}-wheel${n}`, p: [x + dx, 0.08, z + dz], r: 0.08, tone: "ink", tags: [id, "car"] });
  out.push(arrow(`${id}-v`, [x + L / 2 + 0.05, 0.42, z], [v * VS, 0, 0], "velocity", `${v.toFixed(v < 10 ? 1 : 0)} m/s`, [id, "speed"]));
  if (name) out.push(label(`${id}-name`, [x - 0.1, 0.62, z], name, [id], true));
  return out;
}

/** A dot dropped at the car's front each whole second. */
function trail(id: string, z: number, at: (t: number) => number, t: number, tone: "a" | "b"): Prim {
  const pts: [number, number, number][] = [];
  for (let s = 0; s <= Math.floor(t + 1e-9) && s <= 14; s++) pts.push([at(s) * W, 0.012, z]);
  return { k: "dots", id: `dots-${id}`, pts, tone, r: 0.06, max: 15, tags: [id, "dots"] };
}

export const speedScene: SceneDef = {
  id: "speed",
  plane: "xy",
  defaults: { v: 10, t: 4 },
  cues: {
    drive: { duration: 6, hold: 2 },
    compare: { duration: 6, hold: 2 },
    trip: { duration: 8.4, hold: 2 },
    average: { duration: 10.5, hold: 2 },
    try: { duration: 9, loop: false },
  },
  readouts: {
    time: { label: "Time", unit: "s", decimals: 1 },
    dist: { label: "Distance so far", unit: "m", decimals: 1 },
    speed: { label: "Speed", unit: "m/s", decimals: 1 },
    avg: { label: "Average speed so far", unit: "m/s", decimals: 1 },
    fast: { label: "Fast car's distance", unit: "m", decimals: 1 },
    slow: { label: "Slow car's distance", unit: "m", decimals: 1 },
    to100: { label: "Time to go 100 m", unit: "s", decimals: 1 },
  },
  frame(t, p, cue): Frame {
    if (cue === "compare" || cue === "trip") {
      // compare: same time, different distances. trip: same 40 m, different times.
      const end = cue === "trip" ? TRIP : Infinity;
      const df = Math.min(end, steady(V_FAST, t));
      const ds = Math.min(end, steady(V_SLOW, t));
      const vf = df >= end ? 0 : V_FAST;
      const vs = ds >= end ? 0 : V_SLOW;
      const len = 60;
      return {
        prims: [
          ...road("fast", -0.4, len),
          ...road("slow", 0.4, len),
          ...markers(len, 0.4),
          ...car("fast", df, -0.4, vf, "a", "fast car"),
          ...car("slow", ds, 0.4, vs, "b", "slow car"),
          trail("fast", -0.4, (s) => Math.min(end, steady(V_FAST, s)), t, "a"),
          trail("slow", 0.4, (s) => Math.min(end, steady(V_SLOW, s)), t, "b"),
          { k: "rod", id: "finish", a: [(Number.isFinite(end) ? end : 0) * W, 0.003, -0.74], b: [(Number.isFinite(end) ? end : 0) * W, 0.003, 0.74], tone: "accent", r: 0.02, tags: ["finish"], hide: end === Infinity },
        ],
        readouts: { time: Math.min(t, cue === "trip" ? TRIP / V_SLOW : 6), fast: df, slow: ds },
      };
    }
    if (cue === "average") {
      const { d, v } = avgTrip(t);
      return {
        prims: [...road("one", 0, 70), ...markers(70, 0), ...car("one", d, 0, v, "a"), trail("one", 0, (s) => avgTrip(s).d, t, "a")],
        readouts: { time: Math.min(t, AVG_T), dist: d, speed: v, avg: t > 0.05 ? d / Math.min(t, AVG_T) : 0 },
      };
    }
    // drive (10 m/s for 6 s) and try (your speed for your time)
    const v = cue === "try" ? p.v : V_FAST;
    const T = cue === "try" ? p.t : 6;
    const d = steady(v, Math.min(t, T));
    const len = Math.max(60, Math.ceil((v * T) / 10) * 10 + 10);
    return {
      // "drive" freezes at its end still moving; in "try" the car stops when its time is up.
      prims: [...road("one", 0, len), ...markers(len, 0), ...car("one", d, 0, cue === "try" && t >= T ? 0 : v, "a"), trail("one", 0, (s) => steady(v, Math.min(s, T)), Math.min(t, T), "a")],
      readouts: { time: Math.min(t, T), dist: d, speed: v, to100: 100 / v },
    };
  },
};
