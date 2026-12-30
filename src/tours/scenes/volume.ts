/**
 * Area and volume. Square tiles cover a floor one at a time (area = length ×
 * width), unit cubes fill a box layer by layer (volume = length × width ×
 * height), a block doubles one side at a time (2 × 2 × 2 = 8 times the
 * volume), and a fish tank fills with water, counted in litres (1 L is a
 * 10 cm cube, 1000 cm³). One unit cube or tile is drawn 0.45 world units wide.
 */
import type { Frame, Prim, SceneDef, Tone } from "../types";
import { label } from "./kit";

export const P = 0.45; // world units per metre (or per 10 cm in the tank)
const S = 0.41; // a cube's drawn size: a small gap shows the edges
const MAX = 5;
const LAYER_TONES: Tone[] = ["a", "b", "c", "a", "b"];

/** Tank, in centimetres. */
export const TANK = { l: 50, w: 30, h: 40 };
export const litres = (lcm: number, wcm: number, hcm: number) => (lcm * wcm * hcm) / 1000;

/** How many of n items have appeared after t seconds, one every `each` seconds after `start`. */
export const shown = (t: number, n: number, each: number, start = 0) => Math.max(0, Math.min(n, Math.floor((t - start) / each) + 1));

/** The block in the "double" cue: 2 × 2 × 2, then length, width and height doubled in turn. */
export function doubled(t: number): [number, number, number] {
  const stage = Math.min(3, Math.max(0, Math.floor((t - 1.5) / 2.5) + 1));
  return [stage >= 1 ? 4 : 2, stage >= 2 ? 4 : 2, stage >= 3 ? 4 : 2];
}

/**
 * The tile and cube pool for a box of l × w × h, of which the first `cubes`
 * (filling layer by layer, row by row) and the first `tiles` floor squares are shown.
 */
function box(l: number, w: number, h: number, tiles: number, cubes: number, poolL = MAX, poolW = MAX, poolH = MAX): Prim[] {
  const out: Prim[] = [];
  const x0 = (-l * P) / 2;
  const z0 = (-w * P) / 2;
  for (let j = 0; j < poolW; j++)
    for (let i = 0; i < poolL; i++) {
      const k = j * l + i;
      const inside = i < l && j < w;
      out.push({ k: "box", id: `tile-${i}-${j}`, p: [x0 + (i + 0.5) * P, 0.012, z0 + (j + 0.5) * P], s: [S, 0.024, S], tone: "accent", tags: ["tiles"], hide: !inside || k >= tiles });
    }
  for (let y = 0; y < poolH; y++)
    for (let j = 0; j < poolW; j++)
      for (let i = 0; i < poolL; i++) {
        const k = y * l * w + j * l + i;
        const inside = i < l && j < w && y < h;
        out.push({ k: "box", id: `cube-${i}-${j}-${y}`, p: [x0 + (i + 0.5) * P, 0.03 + (y + 0.5) * P, z0 + (j + 0.5) * P], s: [S, S, S], tone: LAYER_TONES[y], tags: ["cubes", `layer-${y + 1}`], hide: !inside || k >= cubes });
      }
  // Side lengths along three edges.
  out.push(label("len", [0, -0.12, (w * P) / 2 + 0.2], `${l} m`, ["sides"], true));
  out.push(label("wid", [(l * P) / 2 + 0.32, -0.08, 0], `${w} m`, ["sides"], true));
  out.push({ ...label("hgt", [(-l * P) / 2 - 0.35, (h * P) / 2, (w * P) / 2], `${h} m`, ["sides"], true), hide: h === 0 });
  return out;
}

function tank(fillCm: number): Prim[] {
  const k = P / 10; // world units per cm
  const L = TANK.l * k;
  const Wd = TANK.w * k;
  const H = TANK.h * k;
  const edges: Prim[] = [];
  const corners: [number, number][] = [[-L / 2, -Wd / 2], [L / 2, -Wd / 2], [L / 2, Wd / 2], [-L / 2, Wd / 2]];
  corners.forEach(([x, z], i) => {
    const [nx, nz] = corners[(i + 1) % 4];
    edges.push({ k: "rod", id: `tank-b${i}`, a: [x, 0, z], b: [nx, 0, nz], tone: "metal", r: 0.012, tags: ["tank"] });
    edges.push({ k: "rod", id: `tank-t${i}`, a: [x, H, z], b: [nx, H, nz], tone: "metal", r: 0.012, tags: ["tank"] });
    edges.push({ k: "rod", id: `tank-v${i}`, a: [x, 0, z], b: [x, H, z], tone: "metal", r: 0.012, tags: ["tank"] });
  });
  const f = Math.max(0, Math.min(TANK.h, fillCm)) * k;
  return [
    ...edges,
    { k: "box", id: "water", p: [0, f / 2, 0], s: [L - 0.02, Math.max(f, 0.001), Wd - 0.02], tone: "water", tags: ["water"], hide: f < 0.002 },
    { k: "box", id: "litre", p: [L / 2 + 0.55, 0.5 * 10 * k, 0], s: [10 * k * 0.96, 10 * k * 0.96, 10 * k * 0.96], tone: "water", tags: ["litre"] },
    label("tank-l", [0, -0.12, Wd / 2 + 0.2], `${TANK.l} cm`, ["sides"], true),
    label("tank-w", [L / 2 + 0.05, -0.1, -Wd / 2 - 0.1], `${TANK.w} cm`, ["sides"], true),
    label("tank-h", [-L / 2 - 0.4, H / 2, Wd / 2], `${TANK.h} cm`, ["sides"], true),
    label("litre-label", [L / 2 + 0.55, 10 * k + 0.25, 0], "1 litre: a 10 cm cube", ["litre"], true),
  ];
}

export const volumeScene: SceneDef = {
  id: "volume",
  plane: "xy",
  defaults: { l: 4, w: 3, h: 2 },
  cues: {
    tiles: { duration: 7.5, hold: 2 },
    layers: { duration: 8, hold: 2 },
    double: { duration: 10, hold: 2 },
    tank: { duration: 8, hold: 2 },
    try: { duration: 6, loop: false },
  },
  readouts: {
    squares: { label: "Squares so far", unit: "", decimals: 0 },
    area: { label: "Floor area", unit: "m²", decimals: 0 },
    cubes: { label: "Cubes so far", unit: "", decimals: 0 },
    volume: { label: "Volume", unit: "m³", decimals: 0 },
    times: { label: "Times the first volume", unit: "×", decimals: 0 },
    water: { label: "Water in the tank", unit: "L", decimals: 1 },
  },
  frame(t, p, cue): Frame {
    if (cue === "tiles") {
      const n = shown(t, 12, 0.5, 0.5);
      return { prims: [...box(4, 3, 0, t < 0.5 ? 0 : n, 0, 4, 3, 2), ...tank(0).map((x) => ({ ...x, hide: true }))], readouts: { squares: t < 0.5 ? 0 : n, area: 12 } };
    }
    if (cue === "layers") {
      const n = t < 0.5 ? 0 : shown(t, 24, 0.28, 0.5);
      return { prims: [...box(4, 3, 2, 12, n, 4, 3, 2), ...tank(0).map((x) => ({ ...x, hide: true }))], readouts: { cubes: n, volume: 24, area: 12 } };
    }
    if (cue === "double") {
      const [l, w, h] = doubled(t);
      return { prims: [...box(l, w, h, l * w, l * w * h, 4, 4, 4), ...tank(0).map((x) => ({ ...x, hide: true }))], readouts: { volume: l * w * h, times: (l * w * h) / 8 } };
    }
    if (cue === "tank") {
      const fill = Math.min(TANK.h, Math.max(0, (t - 0.5) / 6) * TANK.h);
      return {
        prims: [...box(4, 3, 0, 0, 0, 4, 3, 2).map((x) => ({ ...x, hide: true })), ...tank(fill)],
        readouts: { water: litres(TANK.l, TANK.w, fill) },
      };
    }
    // try: your box fills layer by layer
    const l = Math.round(p.l);
    const w = Math.round(p.w);
    const h = Math.round(p.h);
    const n = shown(t, l * w * h, Math.min(0.25, 4 / (l * w * h)), 0.3);
    return { prims: [...box(l, w, h, l * w, t < 0.3 ? 0 : n, MAX, MAX, MAX), ...tank(0).map((x) => ({ ...x, hide: true }))], readouts: { area: l * w, volume: l * w * h, cubes: t < 0.3 ? 0 : n } };
  },
};
