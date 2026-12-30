/** Physics checked through the scenes' own frames: what students see is what the tests check. */
import { describe, expect, it } from "vitest";
import { G0, pendulumPeriodExact, pendulumPeriodSmall } from "@/sim/mechanics";
import { autoView, cueTime, fitCamera, project2D } from "../engine";
import { getScene } from "../scenes";
import { LANES, puckAt } from "../scenes/inertia";
import { extraPercent } from "../scenes/pendulum";
import type { Prim } from "../types";

const find = (prims: Prim[], id: string) => {
  const p = prims.find((x) => x.id === id);
  if (!p) throw new Error(`no ${id}`);
  return p;
};
const pos = (p: Prim) => ("p" in p ? p.p : [NaN, NaN, NaN]);

describe("inertia scene (first law)", () => {
  const s = getScene("inertia");

  it("all three pucks get the same push, then stop in order mat, wood, ice", () => {
    const end = s.frame(30, s.defaults, "lanes").prims;
    const x = (id: string) => pos(find(end, `puck-${id}`))[0];
    expect(x("mat")).toBeLessThan(x("wood"));
    expect(x("wood")).toBeLessThan(x("ice"));
    // Distance after the push = v0²/(2 μ g)
    const v0 = s.defaults.v0;
    for (const l of LANES) expect(puckAt(100, v0, l.mu).x - (v0 * 0.4) / 2).toBeCloseTo((v0 * v0) / (2 * l.mu * G0), 10);
  });

  it("frictionless lane keeps exactly the same speed", () => {
    const r1 = s.frame(1, s.defaults, "frictionless").readouts!;
    const r2 = s.frame(5, s.defaults, "frictionless").readouts!;
    expect(r1.v).toBe(s.defaults.v0);
    expect(r2.v).toBe(s.defaults.v0);
  });

  it("same push on 4x the mass gives a quarter of the speed", () => {
    const r = s.frame(0.4, s.defaults, "mass").readouts!;
    expect(r.vheavy / r.vlight).toBeCloseTo(0.25, 6);
  });

  it("in the crash, the ball keeps the cart's speed after the cart stops", () => {
    const before = s.frame(1.0, s.defaults, "crash").prims;
    const after = s.frame(2.75, s.defaults, "crash").prims;
    const cartAfter = pos(find(after, "cart-body"))[0];
    const cartLater = pos(find(s.frame(3.2, s.defaults, "crash").prims, "cart-body"))[0];
    expect(cartAfter).toBeCloseTo(cartLater, 10); // cart has stopped
    expect(pos(find(after, "rider"))[0]).toBeGreaterThan(pos(find(before, "rider"))[0] + 1);
  });
});

describe("cart-race scene (second law)", () => {
  const s = getScene("cart-race");

  it("a = F/m in the readouts and in the motion", () => {
    const { F, m } = s.defaults;
    const f = s.frame(2, s.defaults, "one");
    expect(f.readouts!.a).toBeCloseTo(F / m, 12);
    expect(f.readouts!.v).toBeCloseTo((F / m) * 2, 12);
    const x0 = pos(find(s.frame(0, s.defaults, "one").prims, "cart-A-body"))[0];
    const x2 = pos(find(f.prims, "cart-A-body"))[0];
    expect(x2 - x0).toBeCloseTo(0.5 * (F / m) * 4, 10);
  });

  it("double force doubles a; double mass halves it", () => {
    expect(s.frame(1, s.defaults, "twoForce").readouts!.aB).toBeCloseTo(2 * s.frame(1, s.defaults, "twoForce").readouts!.a, 12);
    expect(s.frame(1, s.defaults, "twoMass").readouts!.aB).toBeCloseTo(0.5 * s.frame(1, s.defaults, "twoMass").readouts!.a, 12);
  });

  it("shows the right number of bricks for the mass", () => {
    const prims = s.frame(0, { F: 4, m: 4 }, "try").prims;
    const shown = prims.filter((p) => p.id.startsWith("cart-A-brick") && !p.hide).length;
    expect(shown).toBe(3); // 1 kg cart + 3 bricks of 1 kg
  });
});

describe("pendulum scene", () => {
  const s = getScene("pendulum");

  it("readout period is the exact period; the rule's prediction is 2π√(L/g)", () => {
    const r = s.frame(0, s.defaults, "one").readouts!;
    expect(r.T).toBeCloseTo(pendulumPeriodExact(s.defaults.L, (s.defaults.amp * Math.PI) / 180, 9.8), 10);
    expect(r.Tf).toBeCloseTo(pendulumPeriodSmall(s.defaults.L, 9.8), 10);
  });

  it("different masses swing exactly in step", () => {
    for (const t of [0.3, 1.7, 4.2, 9.1]) {
      const f = s.frame(t, s.defaults, "mass").prims;
      const a = pos(find(f, "bob-A"));
      const b = pos(find(f, "bob-B"));
      expect(a[0] + 0.75).toBeCloseTo(b[0] - 0.75, 9);
      expect(a[1]).toBeCloseTo(b[1], 9);
    }
  });

  it("graph: real swings take longer than the rule, matching the step text (under 0.5% at 15°, about 7% at 60°)", () => {
    expect(extraPercent(1, 9.8, 0)).toBeCloseTo(0, 9);
    expect(extraPercent(1, 9.8, 15)).toBeLessThan(0.5);
    expect(extraPercent(1, 9.8, 60)).toBeGreaterThan(6.8);
    expect(extraPercent(1, 9.8, 60)).toBeLessThan(7.6);
    // Independent of length and gravity: it only depends on the angle.
    expect(extraPercent(2.5, 1.6, 40)).toBeCloseTo(extraPercent(0.4, 9.8, 40), 9);
    const plot = s.frame(0, s.defaults, "graph").prims[0];
    if (plot.k !== "plot") throw new Error("graph cue should draw a plot");
    const last = plot.series[1].pts.at(-1)!;
    expect(last[0]).toBe(90);
    expect(last[1]).toBeCloseTo(18.03, 1); // K(1/√2)·2/π − 1 ≈ 18.0%
    expect(last[1]).toBeLessThan(plot.yr[1]);
  });

  it("4x the length gives 2x the period; the Moon gives √(9.8/1.6)x", () => {
    const L = s.frame(0, s.defaults, "length").readouts!;
    expect(L.T2 / L.T).toBeCloseTo(2, 2);
    const G = s.frame(0, s.defaults, "gravity").readouts!;
    expect(G.T2 / G.T).toBeCloseTo(Math.sqrt(9.8 / 1.6), 6);
  });

  it("the bob returns to its start after exactly one period", () => {
    const T = s.frame(0, s.defaults, "one").readouts!.T;
    const a = pos(find(s.frame(0.123, s.defaults, "one").prims, "bob-A"));
    const b = pos(find(s.frame(0.123 + T, s.defaults, "one").prims, "bob-A"));
    expect(a[0]).toBeCloseTo(b[0], 6);
    expect(a[1]).toBeCloseTo(b[1], 6);
  });

  it("the string stays the right length", () => {
    const f = s.frame(0.77, s.defaults, "one").prims;
    const bob = pos(find(f, "bob-A"));
    expect(Math.hypot(bob[0], bob[1] - 2.75)).toBeCloseTo(s.defaults.L, 9);
  });
});

describe("engine", () => {
  it("cueTime loops with a hold, and passes continuous time through", () => {
    expect(cueTime(5.5, { duration: 4, hold: 1 })).toBe(0.5);
    expect(cueTime(4.5, { duration: 4, hold: 1 })).toBe(4);
    expect(cueTime(123, { duration: Infinity })).toBe(123);
  });

  it("fitCamera keeps the sphere inside both a wide and a tall viewport", () => {
    for (const aspect of [0.55, 1, 1.8]) {
      const { distance } = fitCamera({ target: [0, 0, 0], radius: 2 }, aspect, 40, 1);
      const v = (40 * Math.PI) / 360;
      const h = Math.atan(Math.tan(v) * aspect);
      expect(2 / distance).toBeLessThanOrEqual(Math.sin(Math.min(v, h)) + 1e-12);
    }
  });

  it("autoView grows to contain a long pendulum", () => {
    const s = getScene("pendulum");
    const prims = s.frame(0, { ...s.defaults, L: 2.4, amp: 80 }, "try").prims;
    const v = autoView({ target: [0, 1.85, 0], radius: 1.35 }, prims);
    expect(v.radius).toBeGreaterThan(1.35);
  });

  it("2D projection puts nearer lanes lower on screen", () => {
    expect(project2D("xy", [0, 0, 1])[1]).toBeGreaterThan(project2D("xy", [0, 0, -1])[1]);
  });
});
