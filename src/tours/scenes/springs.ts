/**
 * Springs and stretching (Hooke's law). A spring hangs from a stand. In the
 * "pull" cue a hand pulls its bare end down and lets go, and it bounces back to
 * its rest length. Otherwise it holds slotted 100 g masses and settles where its
 * pull equals their weight, so the stretch is x = F / k with F = m g. Up to its
 * limit of proportionality the stretch is proportional to the pull; past it the
 * graph bends and each extra newton stretches the spring more than the last (the
 * "limit" graph). Pulled harder still, past its elastic limit, it is left
 * permanently longer (OpenStax College Physics 2e, Figure 5.11).
 */
import { G0 } from "@/sim/mechanics";
import type { Frame, Prim, SceneDef } from "../types";
import { arrow, label } from "./kit";

/** Stiffness of the two springs, newtons per metre. */
export const K_SOFT = 10;
export const K_STIFF = 20;
/** One slotted mass, kg. */
export const SLOT = 0.1;
/** The soft spring obeys Hooke's law up to this pull (N), its limit of proportionality; the "limit" graph bends after it. */
export const LIMIT_N = 4;
const MAX_SLOTS = 4;
const TOP = 2.0;
const REST = 0.5;
const BETA = 2.2;
const FS = 0.12; // arrow metres per newton
const ADD_EVERY = 3;

/** Stretch (m) for a steady pull F (N): Hooke's law, x = F / k. */
export const hookeStretch = (F: number, k: number) => F / k;

/** Damped settle from stretch x0 to x1 (m) for mass m on stiffness k, t seconds after the change. */
export function settle(t: number, x0: number, x1: number, m: number, k: number): number {
  if (t <= 0) return x0;
  const w0 = Math.sqrt(k / Math.max(m, 1e-3));
  const wd = Math.sqrt(Math.max(w0 * w0 - BETA * BETA, 1e-6));
  return x1 + (x0 - x1) * Math.exp(-BETA * t) * (Math.cos(wd * t) + (BETA / wd) * Math.sin(wd * t));
}

/** Stretch of the soft spring pulled too far (m): in proportion to the pull up to LIMIT_N, then bending away. */
export function stretchPastLimit(F: number, k = K_SOFT): number {
  const x = F / k;
  return F <= LIMIT_N ? x : x + 0.03 * (F - LIMIT_N) ** 2;
}

/** The "pull" cue: a hand pulls the empty spring down, holds it, then lets go. */
export const PULL_UNTIL = 2.4;
export const LET_GO = 4.4;
export const X_PULL = 0.15;
/** The hook on the end (kg): the only mass, so the spring bounces fast and briefly after it is let go. */
const HOOK = 0.05;

/** Stretch over time in the "pull" cue (m). */
export function pullStretch(t: number): number {
  if (t <= 0) return 0;
  if (t < PULL_UNTIL) {
    const f = t / PULL_UNTIL;
    return X_PULL * (1 - (1 - f) * (1 - f));
  }
  if (t < LET_GO) return X_PULL;
  return settle(t - LET_GO, X_PULL, 0, HOOK, K_SOFT);
}

/** Number of slots hung at time t in the "add" cue: one more every ADD_EVERY seconds, up to 4. */
export const slotsAt = (t: number) => Math.min(4, 1 + Math.floor(Math.max(t, 0) / ADD_EVERY));

/** Stretch over time in the "add" cue: each new mass starts a new settle from the last stretch. */
export function addStretch(t: number, k = K_SOFT): number {
  const n = slotsAt(t);
  const t0 = (n - 1) * ADD_EVERY;
  const prev = n === 1 ? 0 : hookeStretch((n - 1) * SLOT * G0, k);
  return settle(t - t0, prev, hookeStretch(n * SLOT * G0, k), n * SLOT, k);
}

/**
 * One spring on a stand. `slots` masses hang on it (0: none) and its end is
 * `ext` below where it rests; `hand` is a pull in newtons on the bare hook.
 */
function station(id: string, x: number, k: number, slots: number, ext: number, opts: { name?: string; hand?: number } = {}): Prim[] {
  const y0 = TOP - REST; // bottom of the spring with nothing hung on it
  const yEnd = y0 - ext;
  const m = slots * SLOT;
  const F = m * G0;
  const stackTop = yEnd - 0.1;
  const stackBottom = stackTop - slots * 0.055;
  const stiff = k > K_SOFT;
  const hand = opts.hand ?? 0;
  const prims: Prim[] = [
    { k: "ground", id: `ground-${id}`, x0: x - 0.75, x1: x + 0.75, y: 0, z0: -0.6, z1: 0.6, surface: "plain", tags: [id] },
    { k: "box", id: `post-${id}`, p: [x - 0.55, TOP / 2, -0.2], s: [0.06, TOP, 0.06], tone: "metal", tags: [id, "stand"] },
    { k: "box", id: `arm-${id}`, p: [x - 0.27, TOP + 0.03, -0.2], s: [0.6, 0.06, 0.06], tone: "metal", tags: [id, "stand"] },
    { k: "rod", id: `hook-${id}`, a: [x, TOP + 0.03, -0.2], b: [x, TOP, 0], tone: "metal", r: 0.01, tags: [id] },
    // A stiffer spring is made of thicker wire.
    { k: "spring", id: `spring-${id}`, a: [x, TOP, 0], b: [x, yEnd, 0], tone: stiff ? "b" : "metal", r: stiff ? 0.06 : 0.075, coils: stiff ? 8 : 12, wire: stiff ? 0.012 : 0.008, tags: [id, "spring"] },
    { k: "rod", id: `hanger-${id}`, a: [x, yEnd, 0], b: [x, stackBottom, 0], tone: "metal", r: 0.008, tags: [id], hide: slots === 0 },
    { k: "ball", id: `end-${id}`, p: [x, yEnd - 0.02, 0], r: 0.025, tone: "metal", tags: [id, "spring"], hide: slots > 0 },
    // Where the spring's end was with nothing on it, and how far it has moved since.
    { k: "rod", id: `start-${id}`, a: [x - 0.2, y0, 0.02], b: [x + 0.5, y0, 0.02], tone: "muted", r: 0.007, tags: [id, "start"] },
    { k: "rod", id: `stretch-${id}`, a: [x + 0.4, y0, 0.02], b: [x + 0.4, yEnd, 0.02], tone: "accent", r: 0.022, tags: [id, "stretch"], hide: ext < 0.004 },
    label(`stretch-label-${id}`, [x + 0.68, y0 - ext / 2, 0], `stretch ${(Math.max(ext, 0) * 100).toFixed(1)} cm`, [id, "stretch"], true, "accent"),
    arrow(`pull-${id}`, [x - 0.2, stackTop, 0], [0, F * FS, 0], "force", `spring pull ${F.toFixed(1)} N`, [id, "pull"], slots === 0),
    arrow(`W-${id}`, [x, stackBottom, 0], [0, -F * FS, 0], "force", `weight ${F.toFixed(1)} N`, [id, "weight"], slots === 0),
    arrow(`hand-${id}`, [x, yEnd - 0.045, 0], [0, -hand * FS, 0], "force", "your pull", [id, "hand"], hand <= 0),
  ];
  for (let i = 0; i < MAX_SLOTS; i++)
    prims.push({ k: "puck", id: `slot-${id}-${i}`, p: [x, stackTop - 0.03 - i * 0.055, 0], r: 0.13, h: 0.045, tone: "a", tags: [id, "masses"], hide: i >= slots });
  if (opts.name) prims.push(label(`name-${id}`, [x, TOP + 0.32, 0], opts.name, [id], true));
  return prims;
}

const graph = (limit: boolean, t: number): Prim => {
  const soft: [number, number][] = [];
  const stiff: [number, number][] = [];
  const bent: [number, number][] = [];
  for (let F = 0; F <= 6.001; F += 0.25) {
    soft.push([hookeStretch(F, K_SOFT) * 100, F]);
    stiff.push([hookeStretch(F, K_STIFF) * 100, F]);
    bent.push([stretchPastLimit(F) * 100, F]);
  }
  // The marker walks up the soft spring's line, one slotted mass at a time.
  const n = 1 + (Math.floor(t / 1.2) % 4);
  const F = limit ? Math.min(6, (t % 6) + 0.5) : n * SLOT * G0;
  return {
    k: "plot",
    id: "graph",
    box: [-1.6, 0.6, 1.6, 3.0],
    xr: [0, limit ? 80 : 70],
    yr: [0, 6.5],
    xLabel: "Stretch (cm)",
    yLabel: "Pull on the spring (N)",
    series: limit
      ? [
          { pts: soft.filter(([, f]) => f <= 6), tone: "accent", dashed: true, label: "Hooke's rule" },
          { pts: bent, tone: "a", label: "real spring, pulled too far" },
        ]
      : [
          { pts: soft, tone: "a", label: `soft spring (${K_SOFT} N/m)` },
          { pts: stiff, tone: "b", label: `stiff spring (${K_STIFF} N/m)` },
        ],
    marker: limit ? { x: stretchPastLimit(F) * 100, y: F, tone: "a" } : { x: hookeStretch(F, K_SOFT) * 100, y: F, tone: "a" },
    always: true,
  };
};

export const springsScene: SceneDef = {
  id: "springs",
  plane: "xy",
  defaults: { k: 10, m: 0.2 },
  cues: {
    pull: { duration: 7.5, hold: 1.5 },
    one: { duration: 6, loop: false },
    add: { duration: 12.5, hold: 2 },
    stiff: { duration: 6, loop: false },
    graph: { duration: 4.8, hold: 0.6 },
    limit: { duration: 6, hold: 1 },
    try: { duration: 8, loop: false },
  },
  readouts: {
    load: { label: "Weight hanging", unit: "N", decimals: 2 },
    stretch: { label: "Stretch when it settles", unit: "cm", decimals: 1 },
    k: { label: "Stiffness", unit: "N/m", decimals: 0 },
    stretch2: { label: "Stiff spring's stretch when it settles", unit: "cm", decimals: 1 },
  },
  frame(t, p, cue): Frame {
    if (cue === "graph" || cue === "limit") return { prims: [graph(cue === "limit", t)], readouts: {} };
    if (cue === "pull") {
      const x = pullStretch(t);
      // While it is held, the hand's pull equals the spring's pull back: k times the stretch.
      const hand = t < LET_GO ? K_SOFT * x : 0;
      return { prims: station("one", 0, K_SOFT, 0, x, { hand }), readouts: {} };
    }
    if (cue === "stiff") {
      const m = 2 * SLOT;
      const xs = settle(t, 0, hookeStretch(m * G0, K_SOFT), m, K_SOFT);
      const xh = settle(t, 0, hookeStretch(m * G0, K_STIFF), m, K_STIFF);
      return {
        prims: [...station("soft", -0.85, K_SOFT, 2, xs, { name: "soft spring" }), ...station("stiff", 0.85, K_STIFF, 2, xh, { name: "stiff spring" })],
        readouts: { load: m * G0, stretch: hookeStretch(m * G0, K_SOFT) * 100, stretch2: hookeStretch(m * G0, K_STIFF) * 100, k: K_SOFT },
      };
    }
    if (cue === "add") {
      const n = slotsAt(t);
      const x = addStretch(t);
      return { prims: station("one", 0, K_SOFT, n, x), readouts: { load: n * SLOT * G0, stretch: hookeStretch(n * SLOT * G0, K_SOFT) * 100, k: K_SOFT } };
    }
    const k = cue === "try" ? p.k : K_SOFT;
    const m = cue === "try" ? p.m : SLOT;
    const slots = Math.min(MAX_SLOTS, Math.max(1, Math.round(m / SLOT)));
    const x = settle(t, 0, hookeStretch(m * G0, k), m, k);
    return {
      prims: station("one", 0, k, slots, x),
      // The readout is the settled stretch, so it can be compared with the rule straight away.
      readouts: { load: m * G0, stretch: hookeStretch(m * G0, k) * 100, k },
    };
  },
};
