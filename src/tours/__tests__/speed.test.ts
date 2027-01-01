/** Speed = distance ÷ time, through the speed scene: what is drawn is what the rule says. */
import { describe, expect, it } from "vitest";
import { getScene } from "../scenes";
import { AVG_D, AVG_T, avgTrip, steady, TRIP, V_FAST, V_SLOW, W } from "../scenes/speed";
import type { Prim } from "../types";

const s = getScene("speed");
const dots = (prims: Prim[], id: string) => {
  const d = prims.find((p) => p.id === `dots-${id}`);
  if (d?.k !== "dots") throw new Error("no dots");
  return d.pts.map((q) => q[0] / W);
};

describe("speed scene", () => {
  it("a steady car covers the same distance each second, and its readouts say so", () => {
    expect(steady(V_FAST, 6)).toBe(60);
    const f = s.frame(4.5, s.defaults, "drive");
    const xs = dots(f.prims, "one");
    expect(xs).toHaveLength(5); // seconds 0 to 4
    for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1]).toBeCloseTo(V_FAST, 9);
    expect(f.readouts!.dist).toBeCloseTo(45, 9);
    expect(f.readouts!.speed).toBe(V_FAST);
  });

  it("in the same time, the fast car goes twice as far", () => {
    expect(V_FAST).toBe(2 * V_SLOW);
    for (const t of [1, 2.5, 6]) {
      const r = s.frame(t, s.defaults, "compare").readouts!;
      expect(r.fast).toBeCloseTo(2 * r.slow, 9);
    }
  });

  it("over the same 40 m, the slow car takes twice as long", () => {
    expect(TRIP / V_FAST).toBe(4);
    expect(TRIP / V_SLOW).toBe(8);
    const at4 = s.frame(4, s.defaults, "trip").readouts!;
    expect(at4.fast).toBeCloseTo(TRIP, 9);
    expect(at4.slow).toBeCloseTo(TRIP / 2, 9);
    const at8 = s.frame(8.2, s.defaults, "trip").readouts!;
    expect(at8.slow).toBeCloseTo(TRIP, 9);
  });

  it("the speeding-up-and-slowing-down trip averages 6 m/s, with a top speed of 9", () => {
    expect(avgTrip(AVG_T).d).toBeCloseTo(AVG_D, 9);
    expect(AVG_D / AVG_T).toBe(6);
    expect(avgTrip(AVG_T / 2).v).toBeCloseTo(9, 9);
    // The drawn speed matches how fast the distance changes.
    for (const t of [1, 3, 5, 8]) expect(avgTrip(t).v).toBeCloseTo((avgTrip(t + 1e-4).d - avgTrip(t - 1e-4).d) / 2e-4, 4);
    const r = s.frame(AVG_T + 0.3, s.defaults, "average").readouts!;
    expect(r.avg).toBeCloseTo(6, 9);
    // Gaps between the dots grow, then shrink.
    const xs = dots(s.frame(AVG_T + 0.3, s.defaults, "average").prims, "one");
    const gaps = xs.slice(1).map((x, i) => x - xs[i]);
    expect(gaps[0]).toBeLessThan(gaps[4]);
    expect(gaps[9]).toBeLessThan(gaps[5]);
  });

  it("try: the distance is speed times time, and the time to 100 m is 100 ÷ speed", () => {
    const r = s.frame(9, { v: 12, t: 5 }, "try").readouts!;
    expect(r.dist).toBeCloseTo(60, 9);
    expect(r.to100).toBeCloseTo(100 / 12, 9);
  });
});
