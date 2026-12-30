/** Physics of lessons 1, 2, 5, 6, 7, 9 and 10, checked through each scene's frames. */
import { describe, expect, it } from "vitest";
import { G0, PLANETS, SURFACES } from "@/sim/mechanics";
import { getScene } from "../scenes";
import { collide } from "../scenes/collisions";
import { K, stretchAt } from "../scenes/massWeight";
import { pushApart } from "../scenes/thirdLaw";
import { terminalSpeed } from "../scenes/forceTypes";
import type { Prim } from "../types";

const at = (prims: Prim[], id: string) => {
  const p = prims.find((x) => x.id === id);
  if (!p || !("p" in p)) throw new Error(`no ${id}`);
  return p.p;
};

describe("forces (lesson 1)", () => {
  const s = getScene("forces");
  it("balanced pulls: net force zero, box stays put", () => {
    for (const t of [0, 1, 2.5]) {
      const f = s.frame(t, s.defaults, "balanced");
      expect(f.readouts!.net).toBe(0);
      expect(at(f.prims, "box")[0]).toBe(0);
    }
  });
  it("unbalanced pulls: acceleration = net force ÷ mass, toward the bigger pull", () => {
    const f = s.frame(1, s.defaults, "unbalanced");
    expect(f.readouts!.net).toBe(4);
    expect(f.readouts!.a).toBeCloseTo(2, 12);
    expect(at(f.prims, "box")[0]).toBeCloseTo(1, 12);
  });
  it("push: the box speeds up only while pushed, then glides at a steady speed", () => {
    const during = s.frame(2.2, s.defaults, "push").readouts!;
    expect(during.net).toBe(4);
    expect(during.a).toBeCloseTo(2, 12);
    const v1 = s.frame(3.0, s.defaults, "push").readouts!.v;
    expect(v1).toBeCloseTo(2.4, 12); // 2 m/s² for 1.2 s
    expect(s.frame(3.6, s.defaults, "push").readouts!.v).toBe(v1); // no force, no change
  });
  it("a push from the front brings a moving box to rest", () => {
    expect(s.frame(0.5, s.defaults, "stop").readouts!.v).toBe(2);
    const during = s.frame(2.3, s.defaults, "stop").readouts!;
    expect(during.net).toBe(-4);
    expect(during.v).toBeCloseTo(1, 12); // 2 m/s minus 2 m/s² for 0.5 s
    expect(s.frame(3.5, s.defaults, "stop").readouts!.v).toBeCloseTo(0, 12);
  });
  it("try: equal pulls never move the box", () => {
    const f = s.frame(4, { left: 5, right: 5 }, "try");
    expect(at(f.prims, "box")[0]).toBe(0);
  });
});

describe("types of force (lesson 2)", () => {
  const s = getScene("force-types");
  it("free-body diagram: the 1 kg book's two forces are equal and opposite, labelled m g", () => {
    const f = s.frame(0, s.defaults, "fbd").prims;
    const W = f.find((p) => p.id === "fbd-W");
    const N = f.find((p) => p.id === "fbd-N");
    if (W?.k !== "arrow" || N?.k !== "arrow") throw new Error("arrows");
    expect(W.v[1]).toBeLessThan(0);
    expect(W.v[1]).toBeCloseTo(-N.v[1], 12);
    expect(W.label).toBe(`weight ${(1 * G0).toFixed(1)} N`);
    expect(N.label).toBe(`normal force ${(1 * G0).toFixed(1)} N`);
  });
  it("book on a table: normal force equals weight", () => {
    const f = s.frame(0, s.defaults, "all").prims;
    const W = f.find((p) => p.id === "W-book")!;
    const N = f.find((p) => p.id === "N-book")!;
    if (W.k !== "arrow" || N.k !== "arrow") throw new Error("arrows");
    expect(N.v[1]).toBeCloseTo(-W.v[1], 12);
  });
  it("parachute: speed rises toward terminal speed and drag toward weight", () => {
    const vt = terminalSpeed(0.5, 2);
    expect(vt).toBeCloseTo(Math.sqrt((2 * 0.5 * G0) / (1.2 * 1.4 * 2)), 12);
    const early = s.frame(0.1, s.defaults, "all").readouts!;
    const late = s.frame(0.6, s.defaults, "all").readouts!;
    expect(late.v).toBeGreaterThan(early.v);
    expect(late.ratio).toBeGreaterThan(early.ratio);
    expect(late.v).toBeLessThan(vt);
  });
  it("bigger parachute, lower top speed (vt ∝ 1/√area)", () => {
    expect(terminalSpeed(0.5, 4) / terminalSpeed(0.5, 1)).toBeCloseTo(0.5, 12);
  });
});

describe("third law (lesson 5)", () => {
  it("equal and opposite pushes give equal and opposite momentum", () => {
    for (const [mA, mB] of [[2, 2], [4, 1], [3, 5]]) {
      const s = pushApart(1.0, 24, mA, mB);
      expect(mA * s.vA + mB * s.vB).toBeCloseTo(0, 10);
    }
  });
  it("slow pair: both pushes stay on screen, equal and opposite, for the whole narration", () => {
    const s = getScene("third-law");
    for (const t of [1.0, 2.0, 2.9, 3.6]) {
      const f = s.frame(t, s.defaults, "pair").prims;
      const a = f.find((p) => p.id === "F-on-A");
      const b = f.find((p) => p.id === "F-on-B");
      if (a?.k !== "arrow" || b?.k !== "arrow") throw new Error("missing push arrows");
      expect(a.hide).toBe(false);
      expect(b.hide).toBe(false);
      expect(a.v[0]).toBeCloseTo(-b.v[0], 12);
      expect(a.v[0]).toBeLessThan(0);
    }
    expect(s.frame(3.8, s.defaults, "pair").readouts!.FA).toBe(0); // the push has ended
  });
  it("lighter cart moves faster: speed ratio = inverse mass ratio", () => {
    const r = getScene("third-law").frame(1.2, getScene("third-law").defaults, "unequal").readouts!;
    expect(r.vB / r.vA).toBeCloseTo(4, 10);
    expect(r.FA).toBe(r.FB);
  });
});

describe("mass and weight (lesson 6)", () => {
  it("spring settles at stretch m g / k on every world", () => {
    for (const pl of PLANETS) expect(stretchAt(30, 1, pl.g)).toBeCloseTo(pl.g / K, 6);
  });
  it("mass readout is the same everywhere; weight follows g", () => {
    const s = getScene("mass-weight");
    for (let i = 0; i < PLANETS.length; i++) {
      const r = s.frame(5, { m: 1.5, planet: i }, "try").readouts!;
      expect(r.mass).toBe(1.5);
      expect(r.weight).toBeCloseTo(1.5 * PLANETS[i].g, 12);
    }
  });
  it("Moon weight is about one sixth of Earth weight", () => {
    expect(PLANETS[1].g / PLANETS[0].g).toBeCloseTo(1 / 6.125, 3);
  });
});

describe("friction (lesson 7)", () => {
  const s = getScene("friction");
  it("while still, friction equals the pull; the limit is μs N", () => {
    const r = s.frame(1.5, s.defaults, "pull").readouts!;
    expect(r.friction).toBeCloseTo(r.pull, 12);
    expect(r.grip).toBeCloseTo(SURFACES[1].muS * 4 * G0, 10);
  });
  it("after slipping, sliding friction is smaller than the grip limit", () => {
    const r = s.frame(5, s.defaults, "pull").readouts!;
    expect(r.friction).toBeCloseTo(SURFACES[1].muK * 4 * G0, 10);
    expect(r.friction).toBeLessThan(r.grip);
  });
  it("twice the mass needs twice the pull to start sliding", () => {
    const r = s.frame(0, s.defaults, "heavier").readouts!;
    expect(r.grip).toBeCloseTo(2 * SURFACES[1].muS * 4 * G0, 10);
  });
});

describe("collisions (lesson 9)", () => {
  it("momentum total is the same before and after, every case", () => {
    const s = getScene("collisions");
    for (const cue of ["bounce", "stick", "lightHeavy"]) {
      const r = s.frame(2.0, s.defaults, cue).readouts!;
      expect(r.pNow).toBeCloseTo(r.pBefore, 10);
    }
  });
  it("the total shown never changes during the whole animation, even when a cart reaches the end", () => {
    const s = getScene("collisions");
    const cases: [string, Record<string, number>][] = [
      ["bounce", s.defaults],
      ["stick", s.defaults],
      ["lightHeavy", s.defaults],
      ...[1, 3, 5].flatMap((mA) => [1, 5].flatMap((mB) => [0, 1].map((sticky) => ["try", { ...s.defaults, mA, mB, sticky }] as [string, Record<string, number>]))),
    ];
    for (const [cue, p] of cases)
      for (let t = 0; t <= 6; t += 0.25) {
        const f = s.frame(t, p, cue);
        expect(f.readouts!.pNow, `${cue} ${JSON.stringify(p)} at ${t}s`).toBeCloseTo(f.readouts!.pBefore, 10);
        const bar = f.prims.find((x) => x.id === "p-total");
        if (bar?.k !== "bar") throw new Error("total bar");
        expect(bar.value).toBeCloseTo(f.readouts!.pBefore, 10);
      }
  });
  it("equal carts, bouncy: the first stops and the second takes its speed", () => {
    const c = collide(2.5, 1, 2, 1, 0, false);
    expect(c.hit).toBe(true);
    expect(c.vA).toBeCloseTo(0, 12);
    expect(c.vB).toBeCloseTo(2, 12);
  });
  it("sticky: half the speed, half the movement energy kept", () => {
    const r = getScene("collisions").frame(2.0, getScene("collisions").defaults, "stick").readouts!;
    expect(r.vA).toBeCloseTo(1, 12);
    expect(r.ke).toBeCloseTo(50, 10);
  });
  it("light hits heavy: the light cart bounces back", () => {
    expect(collide(2.5, 1, 2, 3, 0, false).vA).toBeLessThan(0);
  });
});

describe("circular motion (lesson 10)", () => {
  const s = getScene("circular");
  it("string pull is m v² / r; twice the speed, four times the pull", () => {
    const r = s.frame(0.5, s.defaults, "faster").readouts!;
    expect(r.F).toBeCloseTo((0.5 * 1.5 * 1.5) / 1, 12);
    expect(r.F2 / r.F).toBeCloseTo(4, 12);
  });
  it("after the string is cut the ball moves in a straight line at the same speed", () => {
    const a = at(s.frame(2.4, s.defaults, "release").prims, "ball-A");
    const b = at(s.frame(2.9, s.defaults, "release").prims, "ball-A");
    const c = at(s.frame(3.4, s.defaults, "release").prims, "ball-A");
    // equal steps in equal times along one line
    expect(Math.hypot(b[0] - a[0], b[2] - a[2])).toBeCloseTo(1.0, 9);
    expect((c[0] - b[0]) * (b[2] - a[2]) - (c[2] - b[2]) * (b[0] - a[0])).toBeCloseTo(0, 9);
  });
  it("before release the ball stays on the circle", () => {
    for (const t of [0.2, 0.9, 1.6]) {
      const p = at(s.frame(t, s.defaults, "spin").prims, "ball-A");
      expect(Math.hypot(p[0], p[2])).toBeCloseTo(1, 12);
    }
  });
});

describe("Newton's cradle (landing page)", () => {
  it("only one end ball is ever out of line, and the swing is symmetric", async () => {
    const { cradleAngles } = await import("../scenes/cradle");
    let maxL = 0;
    let maxR = 0;
    for (let t = 0; t < 6; t += 0.01) {
      const a = cradleAngles(t);
      expect(a.slice(1, 4).every((x) => x === 0)).toBe(true);
      expect(a[0] === 0 || a[4] === 0).toBe(true);
      maxL = Math.min(maxL, a[0]);
      maxR = Math.max(maxR, a[4]);
    }
    expect(-maxL).toBeCloseTo(maxR, 3);
  });
});
