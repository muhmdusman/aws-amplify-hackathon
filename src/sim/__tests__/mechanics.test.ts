import { describe, expect, it } from "vitest";
import { integrateMechanical } from "../integrators";
import {
  agm,
  centripetalForce,
  circle,
  constantAccel,
  elastic1D,
  fallWithDrag,
  G0,
  kineticEnergy,
  momentum,
  netForce,
  pendulumAt,
  pendulumPeriodExact,
  pendulumPeriodSmall,
  pendulumTable,
  PLANETS,
  pullUntilSlip,
  slide,
  sticky1D,
  SURFACES,
  weight,
} from "../mechanics";

const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);

describe("forces and Newton's laws", () => {
  it("net force adds forces along a line", () => {
    expect(netForce([30, -30])).toBe(0);
    expect(netForce([50, -30])).toBe(20);
  });

  it("constant acceleration: x = ½at², v = at", () => {
    const { x, v } = constantAccel(2, 3);
    expect(x).toBeCloseTo(9, 12);
    expect(v).toBeCloseTo(6, 12);
  });

  it("F = ma: double the force doubles a; double the mass halves it", () => {
    const a = (F: number, m: number) => F / m;
    expect(a(8, 2)).toBe(2 * a(4, 2));
    expect(a(4, 4)).toBe(a(4, 2) / 2);
  });

  it("sliding with friction stops after v0/(μg) having gone v0²/(2μg)", () => {
    const s = slide(2, 0.15, 100);
    expect(s.stopped).toBe(true);
    expect(s.stopDistance).toBeCloseTo(4 / (2 * 0.15 * G0), 12);
    expect(s.stopTime).toBeCloseTo(2 / (0.15 * G0), 12);
    // Numerical check against an independent integration.
    const y = integrateMechanical("rk4", 1, (_t, _x, v, out) => (out[0] = v[0] > 0 ? -0.15 * G0 : 0), [0, 2], 0, s.stopTime * 0.999, 1e-4);
    expect(y[0]).toBeCloseTo(s.stopDistance, 3);
  });

  it("with no friction a sliding puck never stops (first law)", () => {
    const s = slide(2, 0, 1000);
    expect(s.v).toBe(2);
    expect(s.x).toBe(2000);
    expect(s.stopped).toBe(false);
  });

  it("less friction, longer slide (distance ∝ 1/μ)", () => {
    expect(slide(2, 0.03, 99).stopDistance / slide(2, 0.3, 99).stopDistance).toBeCloseTo(10, 10);
  });
});

describe("mass and weight", () => {
  it("W = mg on each planet; mass is unchanged", () => {
    const earth = PLANETS.find((p) => p.id === "earth")!;
    const moon = PLANETS.find((p) => p.id === "moon")!;
    expect(weight(2, earth.g)).toBeCloseTo(19.6, 10);
    expect(weight(2, moon.g)).toBeCloseTo(3.2, 10);
    expect(weight(2, earth.g) / weight(2, moon.g)).toBeCloseTo(6.125, 3);
  });
});

describe("friction", () => {
  it("static friction equals the pull until μs·N, then sliding friction is μk·N", () => {
    const wood = SURFACES.find((s) => s.id === "wood")!;
    const m = 4;
    const N = m * G0;
    const before = pullUntilSlip(1, 5, m, wood.muS, wood.muK);
    expect(before.sliding).toBe(false);
    expect(before.friction).toBe(before.pull);
    const tb = (wood.muS * N) / 5;
    const after = pullUntilSlip(tb + 2, 5, m, wood.muS, wood.muK);
    expect(after.sliding).toBe(true);
    expect(after.friction).toBeCloseTo(wood.muK * N, 10);
    expect(after.pull).toBeCloseTo(wood.muK * N, 10);
  });

  it("after the surge the box slides at a steady speed (balanced forces)", () => {
    const tb = (0.5 * 4 * G0) / 5;
    const a = pullUntilSlip(tb + 1, 5, 4, 0.5, 0.3);
    const b = pullUntilSlip(tb + 2, 5, 4, 0.5, 0.3);
    expect(a.v).toBe(b.v);
    expect(b.x - a.x).toBeCloseTo(a.v, 10);
  });

  it("every surface has μk < μs", () => {
    for (const s of SURFACES) expect(s.muK).toBeLessThanOrEqual(s.muS);
  });
});

describe("air resistance", () => {
  it("speed approaches terminal speed and drag approaches weight", () => {
    const f = fallWithDrag(5, 10);
    expect(rel(f.v, 5)).toBeLessThan(1e-6);
    expect(f.drag).toBeCloseTo(1, 6);
  });

  it("matches a numerical fall with drag k v²", () => {
    const vt = 5;
    const k = G0 / (vt * vt); // per unit mass
    const y = integrateMechanical("rk4", 1, (_t, _x, v, out) => (out[0] = G0 - k * v[0] * v[0]), [0, 0], 0, 1.2, 1e-4);
    const f = fallWithDrag(vt, 1.2);
    expect(y[1]).toBeCloseTo(f.v, 6);
    expect(y[0]).toBeCloseTo(f.d, 6);
  });
});

describe("momentum and collisions", () => {
  it("elastic: momentum and kinetic energy both conserved", () => {
    const [v1, v2] = elastic1D(1, 2, 3, 0);
    expect(momentum(1, v1) + momentum(3, v2)).toBeCloseTo(2, 12);
    expect(kineticEnergy(1, v1) + kineticEnergy(3, v2)).toBeCloseTo(2, 12);
  });

  it("equal masses elastic: the moving cart stops, the other takes its speed", () => {
    const [v1, v2] = elastic1D(2, 1.5, 2, 0);
    expect(v1).toBeCloseTo(0, 12);
    expect(v2).toBeCloseTo(1.5, 12);
  });

  it("light hits heavy: the light cart bounces back", () => {
    expect(elastic1D(1, 2, 5, 0)[0]).toBeLessThan(0);
  });

  it("sticky: momentum conserved but kinetic energy is not", () => {
    const v = sticky1D(1, 2, 1, 0);
    expect(momentum(2, v)).toBeCloseTo(2, 12);
    expect(kineticEnergy(2, v)).toBeCloseTo(1, 12);
    expect(kineticEnergy(2, v)).toBeLessThan(kineticEnergy(1, 2));
  });
});

describe("simple pendulum", () => {
  it("AGM is correct for a known value", () => {
    expect(agm(1, Math.SQRT2)).toBeCloseTo(1.19814023473559, 12);
  });

  it("small-swing period is 2π√(L/g)", () => {
    expect(pendulumPeriodSmall(1)).toBeCloseTo(2 * Math.PI * Math.sqrt(1 / G0), 12);
  });

  it("the RK4 table really has the exact period (independent check)", () => {
    for (const deg of [5, 30, 60, 90]) {
      const th0 = (deg * Math.PI) / 180;
      const tab = pendulumTable(1.2, th0);
      expect(Math.abs(tab.theta[tab.theta.length - 1] - th0)).toBeLessThan(1e-6);
      expect(Math.abs(tab.omega[tab.omega.length - 1])).toBeLessThan(1e-5);
      // Half a period later it is at -θ0.
      const half = pendulumAt(tab, tab.period / 2);
      expect(half.theta).toBeCloseTo(-th0, 5);
    }
  });

  it("period does not depend on mass (mass is not an input) but does on L and g", () => {
    expect(pendulumPeriodExact(4, 0.1) / pendulumPeriodExact(1, 0.1)).toBeCloseTo(2, 10);
    expect(pendulumPeriodExact(1, 0.1, 1.6) / pendulumPeriodExact(1, 0.1, 9.8)).toBeCloseTo(Math.sqrt(9.8 / 1.6), 10);
  });

  it("small-swing formula: within 0.5% to 15°, about 1.7% at 30°, 7.3% at 60°", () => {
    const err = (deg: number) => pendulumPeriodExact(1, (deg * Math.PI) / 180) / pendulumPeriodSmall(1) - 1;
    expect(err(15)).toBeLessThan(0.005);
    expect(err(30)).toBeCloseTo(0.0174, 3);
    expect(err(60)).toBeCloseTo(0.0732, 3);
  });

  it("is fastest at the bottom and momentarily still at the ends", () => {
    const tab = pendulumTable(1, 0.5);
    const bottom = pendulumAt(tab, tab.period / 4);
    expect(Math.abs(bottom.theta)).toBeLessThan(1e-4);
    expect(Math.abs(bottom.omega)).toBeGreaterThan(Math.abs(pendulumAt(tab, 0.01).omega));
  });
});

describe("circular motion", () => {
  it("speed is constant, acceleration points to the centre with size v²/r", () => {
    for (const t of [0, 0.3, 1.7]) {
      const c = circle(3, 0.6, t);
      expect(Math.hypot(c.vx, c.vy)).toBeCloseTo(3, 12);
      expect(Math.hypot(c.ax, c.ay)).toBeCloseTo(9 / 0.6, 10);
      // a is antiparallel to the position vector
      expect(c.ax * c.x + c.ay * c.y).toBeCloseTo(-Math.hypot(c.ax, c.ay) * 0.6, 8);
      // v is perpendicular to the position vector
      expect(c.vx * c.x + c.vy * c.y).toBeCloseTo(0, 10);
    }
  });

  it("F = mv²/r: double the speed, four times the force", () => {
    expect(centripetalForce(0.2, 4, 0.5) / centripetalForce(0.2, 2, 0.5)).toBeCloseTo(4, 12);
  });
});
