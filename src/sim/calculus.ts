/**
 * Calculus kernels: secant → tangent (derivative as a limit) and
 * disk-method Riemann sums for solids of revolution.
 * References: Paul's Online Math Notes (Calculus I, §3.1 & §6.3);
 * OpenStax Calculus Vol. 1 §3.1 and §6.2.
 */

export interface CurveFn {
  id: string;
  label: string; // LaTeX
  f: (x: number) => number;
  df: (x: number) => number;
}

/** f(x) = x³/4 − x + 1, f'(x) = 3x²/4 − 1. Has a hill and a valley. */
export const CUBIC: CurveFn = {
  id: "cubic",
  label: "f(x)=\\tfrac{1}{4}x^3-x+1",
  f: (x) => 0.25 * x * x * x - x + 1,
  df: (x) => 0.75 * x * x - 1,
};

/** Forward-difference secant slope: [f(x+h) − f(x)] / h. */
export function secantSlope(fn: CurveFn, x: number, h: number): number {
  return (fn.f(x + h) - fn.f(x)) / h;
}

export function tangentSlope(fn: CurveFn, x: number): number {
  return fn.df(x);
}

export type RiemannRule = "left" | "midpoint" | "right";

export interface SolidFn {
  id: string;
  label: string;
  a: number;
  b: number;
  r: (x: number) => number;
  /** Exact volume π ∫_a^b r(x)² dx. */
  exactVolume: number;
}

/**
 * Vase profile r(x) = 1 + x(4 − x)/4 on [0, 4].
 * π ∫₀⁴ (1 + x − x²/4)² dx = π (4 + 16/3 + 32/15) = 172π/15.
 */
export const VASE: SolidFn = {
  id: "vase",
  label: "r(x)=1+\\tfrac{x(4-x)}{4}",
  a: 0,
  b: 4,
  r: (x) => 1 + (x * (4 - x)) / 4,
  exactVolume: (172 * Math.PI) / 15,
};

export interface Disk {
  x0: number;
  x1: number;
  radius: number;
}

export function disks(s: SolidFn, n: number, rule: RiemannRule): Disk[] {
  const dx = (s.b - s.a) / n;
  const out: Disk[] = [];
  for (let i = 0; i < n; i++) {
    const x0 = s.a + i * dx;
    const xs = rule === "left" ? x0 : rule === "right" ? x0 + dx : x0 + dx / 2;
    out.push({ x0, x1: x0 + dx, radius: s.r(xs) });
  }
  return out;
}

export function diskVolume(s: SolidFn, n: number, rule: RiemannRule): number {
  const dx = (s.b - s.a) / n;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const x0 = s.a + i * dx;
    const xs = rule === "left" ? x0 : rule === "right" ? x0 + dx : x0 + dx / 2;
    const r = s.r(xs);
    sum += Math.PI * r * r * dx;
  }
  return sum;
}

export function relativeError(approx: number, exact: number): number {
  return Math.abs(approx - exact) / Math.abs(exact);
}
