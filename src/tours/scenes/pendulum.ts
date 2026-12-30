/**
 * Simple pendulum. Motion is the full equation θ″ = −(g/L) sin θ, solved by
 * RK4 over one exact period (sim/mechanics pendulumTable), so large swings are
 * shown correctly. The bob's mass changes its size only: it never enters the
 * motion, which is the physics.
 */
import { G0, pendulumAt, pendulumPeriodExact, pendulumPeriodSmall, pendulumTable } from "@/sim/mechanics";
import type { Frame, Prim, SceneDef, V3 } from "../types";
import { arrow, label, memo } from "./kit";

const TOP = 2.75;
const DEG = Math.PI / 180;
const table = memo(
  (k: { L: number; a: number; g: number }) => pendulumTable(k.L, k.a, k.g, 720),
  (k) => `${k.L.toFixed(4)}|${k.a.toFixed(5)}|${k.g.toFixed(4)}`,
  24,
);

export const bobRadius = (m: number) => 0.05 + 0.065 * Math.cbrt(m);

interface Bob {
  id: string;
  x: number;
  L: number;
  m: number;
  ampDeg: number;
  g: number;
  tone: "a" | "b";
  name?: string;
}

function pendulumPrims(b: Bob, t: number): { prims: Prim[]; period: number } {
  const amp = b.ampDeg * DEG;
  const tab = table({ L: b.L, a: amp, g: b.g });
  const { theta, omega } = pendulumAt(tab, t);
  const pivot: V3 = [b.x, TOP, 0];
  const pos: V3 = [b.x + b.L * Math.sin(theta), TOP - b.L * Math.cos(theta), 0];
  const r = bobRadius(b.m);
  const s = Math.sin(theta);
  const c = Math.cos(theta);
  const tangent: V3 = [c, s, 0]; // direction of increasing θ
  const v = b.L * omega;
  // Arc of the bob's path between the two turning points.
  const pts: V3[] = [];
  for (let i = 0; i <= 40; i++) {
    const a = -amp + (2 * amp * i) / 40;
    pts.push([b.x + b.L * Math.sin(a), TOP - b.L * Math.cos(a), 0]);
  }
  const WS = 0.06; // metres per N/kg (per unit mass, so mass never changes arrow length)
  const tension = b.g * c + b.L * omega * omega;
  const prims: Prim[] = [
    { k: "rod", id: `string-${b.id}`, a: pivot, b: [pos[0] - s * r, pos[1] + c * r, 0], tone: "rope", r: 0.008, tags: [`pend-${b.id}`, "string"] },
    { k: "ball", id: `bob-${b.id}`, p: pos, r, tone: b.tone, tags: [`pend-${b.id}`, "bob"] },
    { k: "ball", id: `pivot-${b.id}`, p: pivot, r: 0.035, tone: "metal", tags: [`pend-${b.id}`, "pivot"] },
    { k: "path", id: `swing-${b.id}`, pts, tone: "muted", dashed: true, tags: [`pend-${b.id}`, "swing"] },
    arrow(`v-${b.id}`, [pos[0], pos[1] - r - 0.03, 0], [tangent[0] * v * 0.32, tangent[1] * v * 0.32, 0], "velocity", "v", [`pend-${b.id}`]),
    arrow(`W-${b.id}`, pos, [0, -b.g * WS * 1.6, 0], "force", "weight", [`pend-${b.id}`, "weight"]),
    // String pull per kg: g cos θ + L ω² (it also supplies the centripetal force), toward the pivot.
    arrow(`T-${b.id}`, pos, [-s * tension * WS * 1.6, c * tension * WS * 1.6, 0], "force", "string pull", [`pend-${b.id}`, "tension"]),
    // The part of the weight along the swing, −g sin θ: same scale as the weight arrow.
    arrow(`back-${b.id}`, pos, [-tangent[0] * b.g * s * WS * 1.6, -tangent[1] * b.g * s * WS * 1.6, 0], "force", "pulls back", [`pend-${b.id}`, "restoring"]),
    { k: "arc", id: `angle-${b.id}`, c: pivot, r: Math.min(0.45, b.L * 0.4), a0: -Math.PI / 2, a1: -Math.PI / 2 + theta, tone: "accent", plane: "xy", tags: [`pend-${b.id}`, "angle"] },
  ];
  if (b.name) prims.push(label(`name-${b.id}`, [b.x, TOP + 0.28, 0], b.name, [`pend-${b.id}`], true));
  return { prims, period: tab.period };
}

function frameStand(xs: number[]): Prim[] {
  const x0 = Math.min(...xs) - 0.55;
  const x1 = Math.max(...xs) + 0.55;
  return [
    { k: "ground", id: "floor", x0: x0 - 0.8, x1: x1 + 0.8, y: 0, z0: -0.8, z1: 0.8, surface: "plain" },
    { k: "box", id: "stand-base", p: [x0, 0.04, 0], s: [0.5, 0.08, 0.5], tone: "metal", tags: ["stand"] },
    { k: "box", id: "stand-post", p: [x0, TOP / 2 + 0.04, 0], s: [0.06, TOP, 0.06], tone: "metal", tags: ["stand"] },
    { k: "box", id: "stand-beam", p: [(x0 + x1) / 2, TOP + 0.03, 0], s: [x1 - x0 + 0.06, 0.06, 0.06], tone: "metal", tags: ["stand"] },
  ];
}

/** How much longer a real swing takes than the small-swing rule says, in percent. */
export const extraPercent = (L: number, g: number, ampDeg: number) => (pendulumPeriodExact(L, ampDeg * DEG, g) / pendulumPeriodSmall(L, g) - 1) * 100;

const ampGraph = (L: number, g: number, ampDeg: number): Prim => {
  const exact: [number, number][] = [];
  for (let d = 0; d <= 90; d += 2) exact.push([d, extraPercent(L, g, d)]);
  return {
    k: "plot",
    id: "graph",
    box: [-1.55, 0.35, 1.55, 2.65],
    xr: [0, 90],
    yr: [-2, 20],
    xLabel: "Swing angle (degrees)",
    yLabel: "Extra time per swing (%)",
    series: [
      { pts: [[0, 0], [90, 0]], tone: "accent", dashed: true, label: "the small-swing rule" },
      { pts: exact, tone: "a", label: "real pendulum" },
    ],
    marker: { x: ampDeg, y: extraPercent(L, g, ampDeg), tone: "a" },
    always: true,
  };
};

export const pendulumScene: SceneDef = {
  id: "pendulum",
  plane: "xy",
  defaults: { L: 1.6, m: 0.5, amp: 12, g: 9.8 },
  cues: {
    one: { duration: Infinity },
    mass: { duration: Infinity },
    length: { duration: Infinity },
    gravity: { duration: Infinity },
    amplitude: { duration: Infinity },
    graph: { duration: Infinity },
    try: { duration: Infinity },
  },
  readouts: {
    T: { label: "Time for one swing (period)", unit: "s", decimals: 2 },
    Tf: { label: "The small-swing rule predicts", unit: "s", decimals: 2 },
    diff: { label: "The rule is off by", unit: "%", decimals: 1 },
    swings: { label: "Swings so far", unit: "", decimals: 0 },
    T2: { label: "Second pendulum's period", unit: "s", decimals: 2 },
  },
  frame(t, p, cue): Frame {
    const g = p.g || G0;
    const single = (extra: Prim[] = []) => {
      const one = pendulumPrims({ id: "A", x: 0, L: p.L, m: p.m, ampDeg: p.amp, g, tone: "a" }, t);
      const Tf = pendulumPeriodSmall(p.L, g);
      return {
        prims: [...frameStand([0]), ...one.prims, ...extra],
        readouts: { T: one.period, Tf, diff: (one.period / Tf - 1) * 100, swings: Math.floor(t / one.period) },
      };
    };
    if (cue === "graph") return { prims: [ampGraph(p.L, g, p.amp)], readouts: {} };
    if (cue === "one" || cue === "try") {
      return single([
        label("lbl-pivot", [0.32, TOP + 0.02, 0], "pivot", ["pivot"]),
        label("lbl-string", [0.42, TOP - p.L * 0.45, 0], "string", ["string"]),
        label("lbl-bob", [0, TOP - p.L - bobRadius(p.m) - 0.22, 0], "bob", ["bob"]),
      ]);
    }
    const pair = (a: Omit<Bob, "id" | "x" | "tone">, b: Omit<Bob, "id" | "x" | "tone">) => {
      const A = pendulumPrims({ ...a, id: "A", x: -0.75, tone: "a" }, t);
      const B = pendulumPrims({ ...b, id: "B", x: 0.75, tone: "b" }, t);
      return { prims: [...frameStand([-0.75, 0.75]), ...A.prims, ...B.prims], readouts: { T: A.period, T2: B.period, swings: Math.floor(t / A.period) } };
    };
    const base = { L: p.L, m: p.m, ampDeg: p.amp, g };
    if (cue === "mass") return pair({ ...base, m: 0.1, name: "0.1 kg" }, { ...base, m: 2, name: "2 kg" });
    if (cue === "length") return pair({ ...base, L: 0.5, name: "0.5 m string" }, { ...base, L: 2.0, name: "2 m string" });
    if (cue === "gravity") return pair({ ...base, g: 9.8, name: "Earth" }, { ...base, g: 1.6, name: "Moon" });
    return pair({ ...base, ampDeg: 10, name: "small swing (10°)" }, { ...base, ampDeg: 60, name: "big swing (60°)" });
  },
};
