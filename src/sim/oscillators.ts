/**
 * Pendulum and spring–mass oscillators for the "Break it & fix it" sandbox.
 * References: OpenStax University Physics Vol. 1, §15.1 (SHM) and §15.4
 * (pendulums); §15.5 (damped oscillations).
 */
import { type Accel, type IntegratorId, stepMechanical, type Vec } from "./integrators";
import { G0 } from "./projectile";

export interface PendulumParams {
  length: number; // m
  damping: number; // 1/s, acceleration term −c ω. Negative = "inverted damping" bug.
  g?: number;
}

/** θ'' = −(g/L) sin θ − c θ'. State [θ, ω]. */
export function pendulumAccel(p: PendulumParams): Accel {
  const g = p.g ?? G0;
  return (_t, x, v, out) => {
    out[0] = -(g / p.length) * Math.sin(x[0]) - p.damping * v[0];
  };
}

/** Small-angle period T = 2π √(L / g). */
export function smallAnglePeriod(length: number, g = G0): number {
  return 2 * Math.PI * Math.sqrt(length / g);
}

/** Energy per unit mass: ½ L² ω² + g L (1 − cos θ). */
export function pendulumEnergy(p: PendulumParams, y: Vec): number {
  const g = p.g ?? G0;
  return 0.5 * p.length * p.length * y[1] * y[1] + g * p.length * (1 - Math.cos(y[0]));
}

export interface SpringParams {
  k: number; // N/m
  m: number; // kg
  c: number; // N·s/m
}

/** x'' = −(k/m) x − (c/m) x'. State [x, v]. */
export function springAccel(p: SpringParams): Accel {
  return (_t, x, v, out) => {
    out[0] = -(p.k / p.m) * x[0] - (p.c / p.m) * v[0];
  };
}

/** Undamped analytic solution x(t) = A cos(ωt), ω = √(k/m). */
export function springExact(p: SpringParams, amplitude: number, t: number): number {
  return amplitude * Math.cos(Math.sqrt(p.k / p.m) * t);
}

export function springEnergy(p: SpringParams, y: Vec): number {
  return 0.5 * p.k * y[0] * y[0] + 0.5 * p.m * y[1] * y[1];
}

export interface Series {
  t: Float32Array;
  x: Float32Array;
  energy: Float32Array;
}

export function simulate(
  method: IntegratorId,
  accel: Accel,
  energyFn: (y: Vec) => number,
  y0: Vec,
  dt: number,
  tEnd: number,
): Series {
  const steps = Math.max(1, Math.ceil(tEnd / dt));
  const t = new Float32Array(steps + 1);
  const x = new Float32Array(steps + 1);
  const e = new Float32Array(steps + 1);
  let y = y0.slice();
  x[0] = y[0];
  e[0] = energyFn(y);
  let time = 0;
  for (let i = 1; i <= steps; i++) {
    y = stepMechanical(method, 1, accel, time, y, dt);
    time += dt;
    t[i] = time;
    x[i] = y[0];
    e[i] = energyFn(y);
  }
  return { t, x, energy: e };
}

/** Relative energy drift max |E − E0| / E0 over the run. */
export function maxEnergyDrift(s: Series): number {
  const e0 = s.energy[0];
  let worst = 0;
  for (let i = 1; i < s.energy.length; i++) {
    const d = Math.abs(s.energy[i] - e0) / e0;
    if (d > worst) worst = d;
  }
  return worst;
}

/** Period from successive upward zero crossings of x(t). */
export function measuredPeriod(s: Series): number {
  const crossings: number[] = [];
  for (let i = 1; i < s.x.length; i++) {
    if (s.x[i - 1] < 0 && s.x[i] >= 0) {
      const f = -s.x[i - 1] / (s.x[i] - s.x[i - 1]);
      crossings.push(s.t[i - 1] + f * (s.t[i] - s.t[i - 1]));
    }
  }
  if (crossings.length < 2) return Number.NaN;
  return (crossings[crossings.length - 1] - crossings[0]) / (crossings.length - 1);
}
