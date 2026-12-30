/**
 * Types of force: five small stations side by side, one force each.
 * weight (falling apple), normal (book on a table), tension (hanging lamp),
 * friction (sliding box) and air resistance (falling parachute, F = k v²),
 * plus a flat free-body diagram of the book.
 */
import { fallWithDrag, G0, slide } from "@/sim/mechanics";
import type { Frame, Prim, SceneDef } from "../types";
import { arrow, label, memo } from "./kit";

export const STATIONS = { weight: -6, normal: -3, tension: 0, friction: 3, air: 6 } as const;
const FS = 0.09; // metres per newton
const VS = 0.3;

const RHO = 1.2;
const CD = 1.4;
/** Terminal speed for mass m (kg) and parachute area A (m²): vt = √(2 m g / (ρ Cd A)). */
export const terminalSpeed = (m: number, area: number) => Math.sqrt((2 * m * G0) / (RHO * CD * area));

const landTime = memo(
  (k: { vt: number; h: number }) => {
    let lo = 0;
    let hi = 60;
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      if (fallWithDrag(k.vt, mid).d < k.h) lo = mid;
      else hi = mid;
    }
    return hi;
  },
  (k) => `${k.vt.toFixed(5)}|${k.h}`,
);

function pad(id: string, x: number): Prim {
  return { k: "ground", id: `pad-${id}`, x0: x - 1.2, x1: x + 1.2, y: 0, z0: -0.7, z1: 0.7, surface: id === "friction" ? "carpet" : "plain", tags: [`st-${id}`] };
}

function weightStation(t: number): Prim[] {
  const x = STATIONS.weight;
  const m = 0.2;
  const h0 = 1.7;
  const tl = Math.sqrt((2 * (h0 - 0.1)) / G0);
  const tt = t % (tl + 1.2);
  const y = tt < tl ? h0 - 0.5 * G0 * tt * tt : 0.1;
  return [
    pad("weight", x),
    { k: "box", id: "tree", p: [x - 0.55, 1.0, -0.2], s: [0.12, 2.0, 0.12], tone: "wood", tags: ["st-weight"] },
    { k: "ball", id: "apple", p: [x, y, 0], r: 0.1, tone: "force", tags: ["st-weight", "apple"] },
    arrow("W-apple", [x + 0.15, y, 0], [0, -m * G0 * FS * 2.2, 0], "force", "weight", ["st-weight", "weight"]),
    label("name-weight", [x, 2.25, 0], "Weight", ["st-weight"], true),
  ];
}

function normalStation(): Prim[] {
  const x = STATIONS.normal;
  const m = 1;
  const top = 0.75;
  return [
    pad("normal", x),
    { k: "box", id: "table", p: [x, top / 2, 0], s: [1.4, top, 0.8], tone: "wood", tags: ["st-normal", "table"] },
    { k: "box", id: "book", p: [x, top + 0.06, 0], s: [0.5, 0.12, 0.36], tone: "b", tags: ["st-normal", "book"] },
    arrow("W-book", [x - 0.12, top + 0.06, 0.2], [0, -m * G0 * FS, 0], "force", "weight", ["st-normal", "weight"]),
    arrow("N-book", [x + 0.12, top + 0.06, 0.2], [0, m * G0 * FS, 0], "force", "normal force", ["st-normal", "normal"]),
    label("name-normal", [x, 2.25, 0], "Normal force", ["st-normal"], true),
  ];
}

function tensionStation(t: number): Prim[] {
  const x = STATIONS.tension;
  const m = 0.8;
  const L = 1.1;
  const sw = 0.06 * Math.sin(t * 2.9);
  const bx = x + L * Math.sin(sw);
  const by = 2.1 - L * Math.cos(sw);
  return [
    pad("tension", x),
    { k: "box", id: "ceiling", p: [x, 2.13, 0], s: [1.0, 0.06, 0.5], tone: "metal", tags: ["st-tension"] },
    { k: "rod", id: "cord", a: [x, 2.1, 0], b: [bx, by + 0.12, 0], tone: "rope", r: 0.012, tags: ["st-tension", "cord"] },
    { k: "ball", id: "lamp", p: [bx, by, 0], r: 0.13, tone: "c", tags: ["st-tension", "lamp"] },
    arrow("T-lamp", [bx + 0.2, by, 0], [0, m * G0 * FS, 0], "force", "tension", ["st-tension", "tension"]),
    arrow("W-lamp", [bx - 0.2, by, 0], [0, -m * G0 * FS, 0], "force", "weight", ["st-tension", "weight"]),
    label("name-tension", [x, 2.45, 0], "Tension", ["st-tension"], true),
  ];
}

function frictionStation(t: number): Prim[] {
  const x0 = STATIONS.friction - 1.0;
  const m = 1;
  const mu = 0.15;
  const s = slide(2, mu, t % (2 / (mu * G0) + 1.2));
  const x = x0 + s.x;
  return [
    pad("friction", STATIONS.friction),
    { k: "box", id: "crate", p: [x, 0.18, 0], s: [0.36, 0.36, 0.36], tone: "a", tags: ["st-friction", "crate"] },
    arrow("v-crate", [x, 0.6, 0], [s.v * VS, 0, 0], "velocity", "v", ["st-friction"]),
    arrow("f-crate", [x - 0.2, 0.08, 0], [-mu * m * G0 * FS * 2, 0, 0], "force", "friction", ["st-friction", "friction"], s.stopped),
    label("name-friction", [STATIONS.friction, 2.25, 0], "Friction", ["st-friction"], true),
  ];
}

/**
 * Free-body diagram of the resting book: drawn flat in 2D (a diagram step),
 * one box and one arrow per force, both arrows from the centre. The book is
 * 1 kg, so each force is 9.8 N and the arrows are the same length.
 */
function freeBody(): Prim[] {
  const L = 1.05;
  return [
    { k: "box", id: "fbd-book", p: [0, 0, 0], s: [0.9, 0.3, 0.01], tone: "b", tags: ["fbd", "book"] },
    arrow("fbd-W", [0, 0, 0], [0, -L, 0], "force", "weight 9.8 N", ["fbd", "weight"]),
    arrow("fbd-N", [0, 0, 0], [0, L, 0], "force", "normal force 9.8 N", ["fbd", "normal"]),
    label("fbd-name", [0.85, 0, 0], "the book", ["fbd"], true),
  ];
}

function airStation(t: number, m: number, area: number): { prims: Prim[]; v: number; vt: number; ratio: number } {
  const x = STATIONS.air;
  const vt = terminalSpeed(m, area);
  const h0 = 2.0;
  const tl = landTime({ vt, h: h0 - 0.12 });
  const tt = t % (tl + 1.2);
  const f = fallWithDrag(vt, Math.min(tt, tl));
  const landed = tt >= tl;
  const y = h0 - f.d;
  const W = m * G0;
  const ws = 0.35 / W; // fixed weight arrow length: the drag arrow is shown relative to it
  const canopy = Math.sqrt(area) * 0.32;
  return {
    prims: [
      pad("air", x),
      { k: "puck", id: "canopy", p: [x, y + 0.42, 0], r: canopy, h: 0.05, tone: "c", tags: ["st-air", "parachute"] },
      { k: "rod", id: "lines", a: [x, y + 0.4, 0], b: [x, y + 0.1, 0], tone: "rope", r: 0.006, tags: ["st-air", "parachute"] },
      { k: "ball", id: "jumper", p: [x, y, 0], r: 0.09, tone: "b", tags: ["st-air", "jumper"] },
      arrow("W-air", [x + 0.2, y, 0], [0, -W * ws, 0], "force", "weight", ["st-air", "weight"]),
      arrow("D-air", [x - 0.2, y + 0.2, 0], [0, landed ? 0 : f.drag * W * ws, 0], "force", "air resistance", ["st-air", "air"]),
      arrow("v-air", [x + 0.45, y, 0], [0, landed ? 0 : -f.v * VS * 0.6, 0], "velocity", "v", ["st-air"]),
      label("name-air", [x, 2.6, 0], "Air resistance", ["st-air"], true),
    ],
    v: landed ? 0 : f.v,
    vt,
    ratio: landed ? 0 : f.drag,
  };
}

export const forceTypesScene: SceneDef = {
  id: "force-types",
  plane: "xy",
  defaults: { m: 0.5, area: 2 },
  cues: {
    all: { duration: Infinity },
    // One station on its own, so a close-up shows no half-cut neighbours.
    weight: { duration: Infinity },
    normal: { duration: Infinity },
    fbd: { duration: Infinity },
    tension: { duration: Infinity },
    friction: { duration: Infinity },
    air: { duration: Infinity },
    try: { duration: Infinity },
  },
  readouts: {
    v: { label: "Falling speed", unit: "m/s", decimals: 2 },
    vt: { label: "Top (terminal) speed", unit: "m/s", decimals: 2 },
    ratio: { label: "Air resistance ÷ weight", unit: "", decimals: 2 },
  },
  frame(t, p, cue): Frame {
    const air = airStation(t, p.m, p.area);
    const readouts = { v: air.v, vt: air.vt, ratio: air.ratio };
    switch (cue) {
      case "try":
      case "air":
        return { prims: air.prims, readouts };
      case "weight":
        return { prims: weightStation(t), readouts };
      case "normal":
        return { prims: normalStation(), readouts };
      case "fbd":
        return { prims: freeBody(), readouts };
      case "tension":
        return { prims: tensionStation(t), readouts };
      case "friction":
        return { prims: frictionStation(t), readouts };
      default:
        return { prims: [...weightStation(t), ...normalStation(), ...tensionStation(t), ...frictionStation(t), ...air.prims], readouts };
    }
  },
};
