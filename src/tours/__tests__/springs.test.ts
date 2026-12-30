/** Hooke's law through the springs scene: what is drawn and shown is what the rule says. */
import { describe, expect, it } from "vitest";
import { G0 } from "@/sim/mechanics";
import { getScene } from "../scenes";
import { addStretch, hookeStretch, K_SOFT, K_STIFF, LET_GO, LIMIT_N, PULL_UNTIL, pullStretch, settle, SLOT, stretchPastLimit, X_PULL } from "../scenes/springs";
import type { Prim } from "../types";

const s = getScene("springs");
const springEnd = (prims: Prim[], id: string) => {
  const p = prims.find((x) => x.id === `spring-${id}`);
  if (p?.k !== "spring") throw new Error("no spring");
  return p.a[1] - p.b[1]; // drawn length, top to bottom
};

describe("springs scene (Hooke's law)", () => {
  it("settles at stretch F / k: 100 g on 10 N/m is 9.8 cm", () => {
    expect(hookeStretch(SLOT * G0, K_SOFT)).toBeCloseTo(0.098067, 5);
    const r = s.frame(0, s.defaults, "one").readouts!;
    expect(r.load).toBeCloseTo(SLOT * G0, 12);
    expect(r.stretch).toBeCloseTo(9.8067, 3);
    // The drawn spring ends up that much longer than with nothing on it.
    const settled = springEnd(s.frame(30, s.defaults, "one").prims, "one");
    const empty = springEnd(s.frame(0, s.defaults, "one").prims, "one");
    expect(settled - empty).toBeCloseTo(0.098067, 4);
  });

  it("pulled and let go, the spring gets longer, then springs back to its first length", () => {
    const xs = [0, 0.6, 1.2, 1.8, PULL_UNTIL].map(pullStretch);
    for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeGreaterThan(xs[i - 1]); // the harder the pull, the longer
    expect(pullStretch(LET_GO - 0.01)).toBeCloseTo(X_PULL, 12);
    expect(Math.abs(pullStretch(LET_GO + 3))).toBeLessThan(0.001);
    // The pull drawn while it is held is the spring's pull back, k times the stretch; once let go there is none.
    const hand = (t: number) => {
      const a = s.frame(t, s.defaults, "pull").prims.find((p) => p.id === "hand-one");
      if (a?.k !== "arrow") throw new Error("no hand arrow");
      return a.hide ? 0 : -a.v[1];
    };
    expect(hand(1.2) / hand(PULL_UNTIL + 0.5)).toBeCloseTo(pullStretch(1.2) / X_PULL, 9);
    expect(hand(LET_GO + 0.2)).toBe(0);
    expect(springEnd(s.frame(LET_GO + 3.5, s.defaults, "pull").prims, "one")).toBeCloseTo(springEnd(s.frame(0, s.defaults, "pull").prims, "one"), 3);
  });

  it("the bounce dies away and the spring comes to rest where its pull equals the weight", () => {
    const x1 = hookeStretch(0.3 * G0, K_SOFT);
    expect(settle(0, 0, x1, 0.3, K_SOFT)).toBe(0);
    expect(Math.max(...[0.2, 0.4, 0.6].map((t) => settle(t, 0, x1, 0.3, K_SOFT)))).toBeGreaterThan(x1); // it overshoots
    expect(settle(20, 0, x1, 0.3, K_SOFT)).toBeCloseTo(x1, 6);
  });

  it("each extra 100 g adds the same stretch (twice the pull, twice the stretch)", () => {
    const steps = [1, 2, 3, 4].map((n) => hookeStretch(n * SLOT * G0, K_SOFT));
    for (let i = 1; i < 4; i++) expect(steps[i] - steps[i - 1]).toBeCloseTo(steps[0], 12);
    expect(addStretch(2.9)).toBeCloseTo(steps[0], 3); // settled before the second mass
    expect(addStretch(12.4)).toBeCloseTo(steps[3], 3);
    const r = s.frame(10, s.defaults, "add").readouts!;
    expect(r.load).toBeCloseTo(4 * SLOT * G0, 12);
    expect(r.stretch).toBeCloseTo(steps[3] * 100, 9);
  });

  it("a spring twice as stiff stretches half as far", () => {
    const r = s.frame(0, s.defaults, "stiff").readouts!;
    expect(K_STIFF).toBe(2 * K_SOFT);
    expect(r.stretch2 * 2).toBeCloseTo(r.stretch, 9);
  });

  it("the graph's lines go through zero with slope k, and the 'limit' curve leaves the line only after the limit", () => {
    const f = s.frame(0, s.defaults, "graph").prims[0];
    if (f.k !== "plot") throw new Error("plot");
    for (const [series, k] of [[f.series[0], K_SOFT], [f.series[1], K_STIFF]] as const) {
      expect(series.pts[0]).toEqual([0, 0]);
      for (const [xcm, F] of series.pts) if (F > 0) expect(F / (xcm / 100)).toBeCloseTo(k, 9);
    }
    expect(stretchPastLimit(LIMIT_N)).toBeCloseTo(hookeStretch(LIMIT_N, K_SOFT), 12);
    expect(stretchPastLimit(LIMIT_N + 1)).toBeGreaterThan(hookeStretch(LIMIT_N + 1, K_SOFT));
    const extra = (F: number) => stretchPastLimit(F) - hookeStretch(F, K_SOFT);
    expect(extra(LIMIT_N + 2)).toBeGreaterThan(extra(LIMIT_N + 1)); // more and more per extra newton
  });

  it("try: the readout follows the controls", () => {
    const r = s.frame(0, { k: 40, m: 0.4 }, "try").readouts!;
    expect(r.stretch).toBeCloseTo(((0.4 * G0) / 40) * 100, 9);
    const slots = s.frame(0, { k: 40, m: 0.4 }, "try").prims.filter((p) => p.id.startsWith("slot-") && !p.hide).length;
    expect(slots).toBe(4);
  });
});
