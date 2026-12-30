/**
 * Mechanics kernels for the guided tours. Pure TypeScript, closed forms where
 * they exist, so every frame of every animation is exact and cheap.
 * Sources per formula are listed in docs/SCIENCE_VERIFICATION.md.
 */
import { G0 } from "./projectile";

export { G0 };

/** Net force along one line: forces to the right are positive. */
export function netForce(forces: number[]): number {
  return forces.reduce((a, b) => a + b, 0);
}

/** Constant acceleration from x0, v0: x = x0 + v0 t + ½ a t², v = v0 + a t. */
export function constantAccel(a: number, t: number, v0 = 0, x0 = 0): { x: number; v: number } {
  return { x: x0 + v0 * t + 0.5 * a * t * t, v: v0 + a * t };
}

/**
 * Sliding with kinetic friction (deceleration μ g) from speed v0.
 * Stops after t = v0 / (μ g), having travelled v0² / (2 μ g).
 * With μ = 0 it keeps going at v0 forever (Newton's first law).
 */
export function slide(v0: number, mu: number, t: number, g = G0): { x: number; v: number; stopped: boolean; stopTime: number; stopDistance: number } {
  const d = mu * g;
  if (d <= 0) return { x: v0 * t, v: v0, stopped: false, stopTime: Infinity, stopDistance: Infinity };
  const ts = v0 / d;
  const xs = (v0 * v0) / (2 * d);
  if (t >= ts) return { x: xs, v: 0, stopped: true, stopTime: ts, stopDistance: xs };
  return { x: v0 * t - 0.5 * d * t * t, v: v0 - d * t, stopped: false, stopTime: ts, stopDistance: xs };
}

/** Weight W = m g (newtons). */
export function weight(m: number, g = G0): number {
  return m * g;
}

/**
 * Surface gravity (m/s², the same as N/kg), NASA Planetary Fact Sheet,
 * rounded as published there. Earth uses standard gravity for calculations.
 */
export const PLANETS = [
  { id: "earth", name: "Earth", g: 9.8 },
  { id: "moon", name: "Moon", g: 1.6 },
  { id: "mars", name: "Mars", g: 3.7 },
  { id: "jupiter", name: "Jupiter", g: 23.1 },
] as const;

/**
 * Falling with air resistance that grows with speed squared (F = k v²).
 * Terminal speed vt = √(m g / k). Closed forms from rest:
 *   v(t) = vt · tanh(g t / vt),  fallen distance = (vt² / g) · ln cosh(g t / vt).
 */
export function fallWithDrag(vt: number, t: number, g = G0): { v: number; d: number; drag: number } {
  const u = (g * t) / vt;
  const v = vt * Math.tanh(u);
  // ln cosh(u) computed stably for large u.
  const lnCosh = u > 20 ? u - Math.LN2 : Math.log(Math.cosh(u));
  return { v, d: ((vt * vt) / g) * lnCosh, drag: (v / vt) ** 2 };
}

/** One-dimensional elastic collision: final velocities. */
export function elastic1D(m1: number, u1: number, m2: number, u2: number): [number, number] {
  const s = m1 + m2;
  return [((m1 - m2) * u1 + 2 * m2 * u2) / s, ((m2 - m1) * u2 + 2 * m1 * u1) / s];
}

/** Perfectly inelastic (sticky) collision: shared final velocity. */
export function sticky1D(m1: number, u1: number, m2: number, u2: number): number {
  return (m1 * u1 + m2 * u2) / (m1 + m2);
}

export function momentum(m: number, v: number): number {
  return m * v;
}

export function kineticEnergy(m: number, v: number): number {
  return 0.5 * m * v * v;
}

/** Arithmetic–geometric mean, used for the exact pendulum period. */
export function agm(a: number, b: number): number {
  for (let i = 0; i < 40 && Math.abs(a - b) > 1e-15 * a; i++) {
    const an = (a + b) / 2;
    b = Math.sqrt(a * b);
    a = an;
  }
  return (a + b) / 2;
}

/** Small-swing period T = 2π √(L / g). */
export function pendulumPeriodSmall(L: number, g = G0): number {
  return 2 * Math.PI * Math.sqrt(L / g);
}

/**
 * Exact period of a simple pendulum released from rest at amplitude θ0 (radians):
 * T = 2π √(L/g) / AGM(1, cos(θ0/2)). Mass does not appear anywhere.
 */
export function pendulumPeriodExact(L: number, theta0: number, g = G0): number {
  return pendulumPeriodSmall(L, g) / agm(1, Math.cos(theta0 / 2));
}

export interface PendulumTable {
  period: number;
  theta: Float64Array;
  omega: Float64Array;
}

/**
 * One full period of θ(t) for θ″ = −(g/L) sin θ, from θ0 at rest, by RK4.
 * The table is periodic, so θ at any time is a lookup in t mod period.
 */
export function pendulumTable(L: number, theta0: number, g = G0, n = 720): PendulumTable {
  const period = pendulumPeriodExact(L, theta0, g);
  const h = period / n;
  const theta = new Float64Array(n + 1);
  const omega = new Float64Array(n + 1);
  let th = theta0;
  let om = 0;
  const k = g / L;
  theta[0] = th;
  omega[0] = om;
  for (let i = 1; i <= n; i++) {
    const a1 = -k * Math.sin(th);
    const b1 = om;
    const a2 = -k * Math.sin(th + 0.5 * h * b1);
    const b2 = om + 0.5 * h * a1;
    const a3 = -k * Math.sin(th + 0.5 * h * b2);
    const b3 = om + 0.5 * h * a2;
    const a4 = -k * Math.sin(th + h * b3);
    const b4 = om + h * a3;
    th += (h / 6) * (b1 + 2 * b2 + 2 * b3 + b4);
    om += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
    theta[i] = th;
    omega[i] = om;
  }
  return { period, theta, omega };
}

/** θ and ω at time t (any t ≥ 0) from a periodic table, by cubic Hermite interpolation. */
export function pendulumAt(tab: PendulumTable, t: number): { theta: number; omega: number } {
  const n = tab.theta.length - 1;
  const h = tab.period / n;
  const tm = ((t % tab.period) + tab.period) % tab.period;
  const i = Math.min(n - 1, Math.floor(tm / h));
  const s = (tm - i * h) / h;
  const p0 = tab.theta[i];
  const p1 = tab.theta[i + 1];
  const m0 = tab.omega[i] * h;
  const m1 = tab.omega[i + 1] * h;
  const s2 = s * s;
  const s3 = s2 * s;
  const theta = (2 * s3 - 3 * s2 + 1) * p0 + (s3 - 2 * s2 + s) * m0 + (-2 * s3 + 3 * s2) * p1 + (s3 - s2) * m1;
  const omega = tab.omega[i] + s * (tab.omega[i + 1] - tab.omega[i]);
  return { theta, omega };
}

/** Uniform circular motion: angle, position, velocity and acceleration at time t. */
export function circle(v: number, r: number, t: number, phase = 0) {
  const w = v / r;
  const a = phase + w * t;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return {
    angle: a,
    x: r * c,
    y: r * s,
    vx: -v * s,
    vy: v * c,
    ax: -(v * v / r) * c,
    ay: -(v * v / r) * s,
    period: (2 * Math.PI * r) / v,
  };
}

/** Centripetal force F = m v² / r. */
export function centripetalForce(m: number, v: number, r: number): number {
  return (m * v * v) / r;
}

/** Coefficients of friction, OpenStax College Physics 2e, Table 5.1. */
export const SURFACES = [
  { id: "ice", name: "Ice on ice", muS: 0.1, muK: 0.03 },
  { id: "wood", name: "Wood on wood", muS: 0.5, muK: 0.3 },
  { id: "rubber", name: "Rubber on concrete", muS: 1.0, muK: 0.7 },
] as const;

/**
 * A steady, slowly growing pull on a resting box (rate in N/s).
 * Static friction matches the pull until it reaches μs N; the box then breaks
 * free, the puller keeps μs N for `surge` seconds, then eases to μk N so the
 * box slides at a steady speed.
 */
export function pullUntilSlip(t: number, rate: number, m: number, muS: number, muK: number, g = G0, surge = 0.4) {
  const N = m * g;
  const fsMax = muS * N;
  const fk = muK * N;
  const tb = fsMax / rate;
  if (t < tb) return { pull: rate * t, friction: rate * t, x: 0, v: 0, sliding: false, breakTime: tb, fsMax, fk };
  const a = (fsMax - fk) / m;
  const ts = Math.min(t - tb, surge);
  const v1 = a * ts;
  let x = 0.5 * a * ts * ts;
  let pull = fsMax;
  if (t - tb > surge) {
    x += v1 * (t - tb - surge);
    pull = fk;
  }
  return { pull, friction: fk, x, v: v1, sliding: true, breakTime: tb, fsMax, fk };
}
