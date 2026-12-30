/**
 * Mass and weight. A spring force meter (k = 25 N/m) holds a mass on
 * different worlds: it settles where the spring's pull equals the weight,
 * stretch = m g / k. A beam balance compares masses, so it reads the same
 * on every world.
 */
import { PLANETS } from "@/sim/mechanics";
import type { Frame, Prim, SceneDef, Surface } from "../types";
import { arrow, label } from "./kit";

export const K = 25;
const TOP = 2.6;
const REST = 0.3;
const BETA = 1.1;
const FS = 0.035;

/** Damped settle from the unstretched spring to stretch m g / k. */
export function stretchAt(t: number, m: number, g: number): number {
  const xeq = (m * g) / K;
  const w0 = Math.sqrt(K / m);
  const wd = Math.sqrt(Math.max(w0 * w0 - BETA * BETA, 1e-6));
  return xeq * (1 - Math.exp(-BETA * t) * (Math.cos(wd * t) + (BETA / wd) * Math.sin(wd * t)));
}

function meter(id: string, x: number, m: number, g: number, t: number, surface: Surface, name?: string): Prim[] {
  const ext = stretchAt(t, m, g);
  const size = 0.16 + 0.08 * Math.cbrt(m);
  const y = TOP - REST - ext - size / 2;
  return [
    { k: "ground", id: `ground-${id}`, x0: x - 0.7, x1: x + 0.7, y: 0, z0: -0.6, z1: 0.6, surface, tags: [id] },
    { k: "box", id: `post-${id}`, p: [x - 0.5, TOP / 2, -0.2], s: [0.06, TOP, 0.06], tone: "metal", tags: [id, "stand"] },
    { k: "box", id: `arm-${id}`, p: [x - 0.25, TOP + 0.03, -0.2], s: [0.56, 0.06, 0.06], tone: "metal", tags: [id, "stand"] },
    { k: "rod", id: `hook-${id}`, a: [x, TOP + 0.03, -0.2], b: [x, TOP, 0], tone: "metal", r: 0.01, tags: [id] },
    { k: "spring", id: `spring-${id}`, a: [x, TOP, 0], b: [x, y + size / 2, 0], tone: "metal", r: 0.07, coils: 10, tags: [id, "spring"] },
    { k: "box", id: `mass-${id}`, p: [x, y, 0], s: [size, size, size], tone: "a", tags: [id, "mass"] },
    arrow(`W-${id}`, [x + size / 2 + 0.06, y, 0], [0, -m * g * FS, 0], "force", `weight ${(m * g).toFixed(1)} N`, [id, "weight"]),
    label(`read-${id}`, [x - 0.12, TOP - REST * 0.5, 0.3], `${(m * g).toFixed(1)} N`, [id, "reading"], true),
    ...(name ? [label(`name-${id}`, [x, TOP + 0.32, 0], name, [id], true)] : []),
  ];
}

function balance(id: string, x: number, m: number, surface: Surface, name: string): Prim[] {
  const yb = 1.25;
  const L = 0.6;
  const pan = (side: number): Prim[] => [
    { k: "rod", id: `${id}-chain${side > 0 ? "R" : "L"}`, a: [x + side * L, yb, 0], b: [x + side * L, yb - 0.45, 0], tone: "rope", r: 0.006, tags: [id] },
    { k: "puck", id: `${id}-pan${side > 0 ? "R" : "L"}`, p: [x + side * L, yb - 0.47, 0], r: 0.2, h: 0.03, tone: "metal", tags: [id, "pans"] },
    { k: "box", id: `${id}-mass${side > 0 ? "R" : "L"}`, p: [x + side * L, yb - 0.38, 0], s: [0.16, 0.16, 0.16], tone: "a", tags: [id, "mass"] },
  ];
  return [
    { k: "ground", id: `ground-${id}`, x0: x - 1.0, x1: x + 1.0, y: 0, z0: -0.6, z1: 0.6, surface, tags: [id] },
    { k: "box", id: `${id}-post`, p: [x, yb / 2, 0], s: [0.07, yb, 0.07], tone: "metal", tags: [id] },
    { k: "box", id: `${id}-beam`, p: [x, yb + 0.02, 0], s: [2 * L + 0.06, 0.05, 0.05], tone: "metal", tags: [id, "beam"] },
    ...pan(-1),
    ...pan(1),
    label(`${id}-name`, [x, yb + 0.6, 0], name, [id], true),
    label(`${id}-read`, [x, yb + 0.3, 0.3], `${m} kg = ${m} kg`, [id, "reading"], true),
  ];
}

const SURF: Record<string, Surface> = { earth: "plain", moon: "moon", mars: "mars", jupiter: "jupiter" };

export const massWeightScene: SceneDef = {
  id: "mass-weight",
  plane: "xy",
  defaults: { m: 1, planet: 0 },
  cues: {
    earth: { duration: 5, loop: false },
    double: { duration: 5, loop: false },
    planets: { duration: 5, loop: false },
    balance: { duration: 5, loop: false },
    try: { duration: 6, loop: false },
  },
  readouts: {
    mass: { label: "Mass", unit: "kg", decimals: 1 },
    weight: { label: "Weight", unit: "N", decimals: 1 },
    g: { label: "Gravity here", unit: "N per kg", decimals: 1 },
  },
  frame(t, p, cue): Frame {
    const earth = PLANETS[0];
    if (cue === "planets") {
      const prims = PLANETS.flatMap((pl, i) => meter(pl.id, -2.4 + i * 1.6, 1, pl.g, t, SURF[pl.id], pl.name));
      return { prims, readouts: { mass: 1, weight: earth.g, g: earth.g } };
    }
    if (cue === "double") {
      return { prims: [...meter("one", -0.8, 1, earth.g, t, "plain", "1 kg"), ...meter("two", 0.8, 2, earth.g, t, "plain", "2 kg")], readouts: { mass: 2, weight: 2 * earth.g, g: earth.g } };
    }
    if (cue === "balance") {
      return { prims: [...balance("bal-earth", -1.3, 1, "plain", "Earth"), ...balance("bal-moon", 1.3, 1, "moon", "Moon")], readouts: { mass: 1, weight: earth.g, g: earth.g } };
    }
    const pl = cue === "try" ? PLANETS[Math.round(p.planet)] ?? earth : earth;
    const m = cue === "try" ? p.m : 1;
    return { prims: meter("one", 0, m, pl.g, t, SURF[pl.id], pl.name), readouts: { mass: m, weight: m * pl.g, g: pl.g } };
  },
};
