import { describe, expect, it } from "vitest";
import { createFixedStepper } from "../fixedStep";
import { integrateMechanical } from "../integrators";
import { EXACT_ENERGY, energy, initialCircular, PERIOD, runOrbit } from "../orbit";
import {
  G0,
  linearDragPosition,
  simulateTrajectory,
  vacuumFlightTime,
  vacuumMaxHeight,
  vacuumPosition,
  vacuumRange,
} from "../projectile";
import { CUBIC, diskVolume, relativeError, secantSlope, VASE } from "../calculus";
import {
  maxEnergyDrift,
  measuredPeriod,
  pendulumAccel,
  pendulumEnergy,
  simulate,
  smallAnglePeriod,
  springAccel,
  springEnergy,
  springExact,
} from "../oscillators";

describe("fixed-step accumulator", () => {
  it("advances the same simulated time at 30 Hz and 144 Hz", () => {
    const run = (hz: number) => {
      const s = createFixedStepper(1 / 240);
      let simT = 0;
      for (let i = 0; i < hz * 2; i++) s.advance(1 / hz, (h) => (simT += h));
      return simT;
    };
    expect(Math.abs(run(30) - run(144))).toBeLessThan(1 / 240 + 1e-9);
  });

  it("clamps a long frame to 0.05 s", () => {
    const s = createFixedStepper(0.01);
    let n = 0;
    s.advance(3, () => n++);
    expect(n).toBe(5);
  });
});

describe("orbit (Limits via Δt)", () => {
  it("starts with the exact circular energy −GM/2r", () => {
    expect(energy(initialCircular())).toBeCloseTo(EXACT_ENERGY, 12);
  });

  it("explicit Euler error shrinks ~linearly with Δt (first order)", () => {
    const e1 = runOrbit("euler", 0.02).positionError;
    const e2 = runOrbit("euler", 0.01).positionError;
    const ratio = e1 / e2;
    expect(ratio).toBeGreaterThan(1.7);
    expect(ratio).toBeLessThan(2.3);
  });

  it("RK4 error shrinks ~16× when Δt halves (fourth order)", () => {
    const e1 = runOrbit("rk4", 0.1).positionError;
    const e2 = runOrbit("rk4", 0.05).positionError;
    expect(e1 / e2).toBeGreaterThan(12);
    expect(e1 / e2).toBeLessThan(20);
  });

  it("explicit Euler gains energy (orbit spirals out) while semi-implicit stays bounded", () => {
    const eu = runOrbit("euler", 0.05, 5);
    const si = runOrbit("semi-implicit", 0.05, 5);
    expect(energy(eu.finalState)).toBeGreaterThan(EXACT_ENERGY);
    expect(eu.energyDrift).toBeGreaterThan(0.5);
    expect(si.energyDrift).toBeLessThan(0.01);
  });

  it("challenge target is reachable: Euler drift < 2% for some Δt ≥ 0.0005", () => {
    expect(runOrbit("euler", 0.001).energyDrift).toBeLessThan(0.02);
    expect(runOrbit("euler", 0.1).energyDrift).toBeGreaterThan(0.02);
  });

  it("period is 2π in scaled units", () => {
    expect(PERIOD).toBeCloseTo(2 * Math.PI, 12);
  });
});

describe("projectile", () => {
  const l = { speed: 20, angleDeg: 35 };

  it("range matches R = v² sin 2θ / g", () => {
    const expected = (20 * 20 * Math.sin((70 * Math.PI) / 180)) / G0;
    expect(vacuumRange(l)).toBeCloseTo(expected, 10);
    expect(simulateTrajectory(l).range).toBeCloseTo(expected, 3);
  });

  it("max height and flight time match closed forms", () => {
    const vy = 20 * Math.sin((35 * Math.PI) / 180);
    expect(vacuumMaxHeight(l)).toBeCloseTo((vy * vy) / (2 * G0), 10);
    expect(vacuumFlightTime(l)).toBeCloseTo((2 * vy) / G0, 10);
    expect(simulateTrajectory(l).apex).toBeCloseTo((vy * vy) / (2 * G0), 3);
  });

  it("45° gives the maximum range, and complementary angles give equal range", () => {
    const r45 = vacuumRange({ speed: 20, angleDeg: 45 });
    for (const a of [15, 30, 40, 50, 60, 75]) {
      expect(vacuumRange({ speed: 20, angleDeg: a })).toBeLessThan(r45);
    }
    expect(vacuumRange({ speed: 20, angleDeg: 30 })).toBeCloseTo(
      vacuumRange({ speed: 20, angleDeg: 60 }),
      10,
    );
  });

  it("RK4 with linear drag matches the closed-form drag solution", () => {
    const k = 0.3;
    const [vx, vy] = [20 * Math.cos(0.6), 20 * Math.sin(0.6)];
    const launch = { speed: 20, angleDeg: (0.6 * 180) / Math.PI };
    const y = integrateMechanical(
      "rk4",
      2,
      (_t, _x, v, out) => {
        out[0] = -k * v[0];
        out[1] = -G0 - k * v[1];
      },
      [0, 0, vx, vy],
      0,
      1.5,
      1 / 200,
    );
    const [ex, ey] = linearDragPosition(launch, k, 1.5);
    expect(y[0]).toBeCloseTo(ex, 6);
    expect(y[1]).toBeCloseTo(ey, 6);
  });

  it("drag shortens the range", () => {
    expect(simulateTrajectory(l, 0.2).range).toBeLessThan(vacuumRange(l));
  });

  it("vacuum position at t is linear in x and quadratic in y", () => {
    const [x, y] = vacuumPosition(l, 1);
    expect(x).toBeCloseTo(20 * Math.cos((35 * Math.PI) / 180), 10);
    expect(y).toBeCloseTo(20 * Math.sin((35 * Math.PI) / 180) - G0 / 2, 10);
  });
});

describe("derivative as a limit", () => {
  it("forward-difference secant error is O(h)", () => {
    const x = 1.2;
    const err = (h: number) => Math.abs(secantSlope(CUBIC, x, h) - CUBIC.df(x));
    const r = err(0.01) / err(0.005);
    expect(r).toBeGreaterThan(1.8);
    expect(r).toBeLessThan(2.2);
    expect(err(1e-5)).toBeLessThan(1e-4);
  });
});

describe("disk-method Riemann sums", () => {
  it("exact vase volume is 172π/15", () => {
    expect(VASE.exactVolume).toBeCloseTo(36.0237, 3);
  });

  it("left/right sums converge O(1/n); midpoint O(1/n²)", () => {
    const e = (n: number, rule: "left" | "midpoint") =>
      Math.abs(diskVolume(VASE, n, rule) - VASE.exactVolume);
    // The vase is symmetric, so left-sum error cancels; use a non-symmetric check.
    const mid = e(20, "midpoint") / e(40, "midpoint");
    expect(mid).toBeGreaterThan(3.6);
    expect(mid).toBeLessThan(4.4);
    expect(relativeError(diskVolume(VASE, 200, "midpoint"), VASE.exactVolume)).toBeLessThan(1e-4);
  });

  it("left sum on a monotone half converges first order", () => {
    const half = { ...VASE, b: 2, exactVolume: 0 };
    // π ∫₀² (1 + x − x²/4)² dx = 86π/15 (half of the symmetric total)
    half.exactVolume = (86 * Math.PI) / 15;
    const e = (n: number) => Math.abs(diskVolume(half, n, "left") - half.exactVolume);
    const r = e(50) / e(100);
    expect(r).toBeGreaterThan(1.8);
    expect(r).toBeLessThan(2.2);
  });
});

describe("oscillators (sandbox)", () => {
  it("small-angle pendulum period matches 2π√(L/g) within 0.1%", () => {
    const p = { length: 1.5, damping: 0 };
    const s = simulate("rk4", pendulumAccel(p), (y) => pendulumEnergy(p, y), [0.05, 0], 1 / 500, 20);
    expect(relativeError(measuredPeriod(s), smallAnglePeriod(1.5))).toBeLessThan(1e-3);
  });

  it("spring RK4 tracks A cos ωt", () => {
    const p = { k: 4, m: 1, c: 0 };
    const s = simulate("rk4", springAccel(p), (y) => springEnergy(p, y), [1, 0], 1 / 200, 10);
    const i = s.t.length - 1;
    expect(s.x[i]).toBeCloseTo(springExact(p, 1, s.t[i]), 4);
  });

  it("explicit Euler pumps energy in; semi-implicit keeps it bounded", () => {
    const p = { k: 4, m: 1, c: 0 };
    const eu = simulate("euler", springAccel(p), (y) => springEnergy(p, y), [1, 0], 0.05, 20);
    const si = simulate("semi-implicit", springAccel(p), (y) => springEnergy(p, y), [1, 0], 0.05, 20);
    expect(maxEnergyDrift(eu)).toBeGreaterThan(1);
    expect(maxEnergyDrift(si)).toBeLessThan(0.06);
  });

  it("inverted damping (c < 0) makes amplitude grow", () => {
    const p = { k: 4, m: 1, c: -0.3 };
    const s = simulate("rk4", springAccel(p), (y) => springEnergy(p, y), [1, 0], 1 / 200, 10);
    expect(s.energy[s.energy.length - 1]).toBeGreaterThan(s.energy[0] * 5);
  });

  it("positive damping makes energy decay", () => {
    const p = { k: 4, m: 1, c: 0.3 };
    const s = simulate("rk4", springAccel(p), (y) => springEnergy(p, y), [1, 0], 1 / 200, 10);
    expect(s.energy[s.energy.length - 1]).toBeLessThan(s.energy[0] * 0.1);
  });
});
