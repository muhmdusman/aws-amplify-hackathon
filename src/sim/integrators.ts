/**
 * Numerical integrators for first-order systems y' = f(t, y).
 * Pure TypeScript: no React, no three.js. All state is plain number arrays.
 */

export type Vec = number[];
export type Derivative = (t: number, y: Vec, out: Vec) => void;

export type IntegratorId = "euler" | "semi-implicit" | "rk4";

/** Explicit (forward) Euler: y_{n+1} = y_n + h f(t_n, y_n). First order. */
export function eulerStep(f: Derivative, t: number, y: Vec, h: number): Vec {
  const n = y.length;
  const k = new Array<number>(n);
  f(t, y, k);
  const out = new Array<number>(n);
  for (let i = 0; i < n; i++) out[i] = y[i] + h * k[i];
  return out;
}

/** Classical fourth-order Runge–Kutta. Local error O(h^5), global O(h^4). */
export function rk4Step(f: Derivative, t: number, y: Vec, h: number): Vec {
  const n = y.length;
  const k1 = new Array<number>(n);
  const k2 = new Array<number>(n);
  const k3 = new Array<number>(n);
  const k4 = new Array<number>(n);
  const tmp = new Array<number>(n);
  f(t, y, k1);
  for (let i = 0; i < n; i++) tmp[i] = y[i] + 0.5 * h * k1[i];
  f(t + 0.5 * h, tmp, k2);
  for (let i = 0; i < n; i++) tmp[i] = y[i] + 0.5 * h * k2[i];
  f(t + 0.5 * h, tmp, k3);
  for (let i = 0; i < n; i++) tmp[i] = y[i] + h * k3[i];
  f(t + h, tmp, k4);
  const out = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    out[i] = y[i] + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
  }
  return out;
}

/**
 * Second-order mechanical system with state [x_0..x_{d-1}, v_0..v_{d-1}].
 * accel(t, x, v, out) writes a = F/m into out.
 */
export type Accel = (t: number, x: Vec, v: Vec, out: Vec) => void;

export function mechanicalDerivative(dim: number, accel: Accel): Derivative {
  const x = new Array<number>(dim);
  const v = new Array<number>(dim);
  const a = new Array<number>(dim);
  return (t, y, out) => {
    for (let i = 0; i < dim; i++) {
      x[i] = y[i];
      v[i] = y[dim + i];
    }
    accel(t, x, v, a);
    for (let i = 0; i < dim; i++) {
      out[i] = v[i];
      out[dim + i] = a[i];
    }
  };
}

/**
 * Semi-implicit (symplectic) Euler: v_{n+1} = v_n + h a(x_n, v_n);
 * x_{n+1} = x_n + h v_{n+1}. First order, but energy stays bounded for
 * conservative systems instead of drifting.
 */
export function semiImplicitStep(
  dim: number,
  accel: Accel,
  t: number,
  y: Vec,
  h: number,
): Vec {
  const x = y.slice(0, dim);
  const v = y.slice(dim);
  const a = new Array<number>(dim);
  accel(t, x, v, a);
  const out = new Array<number>(2 * dim);
  for (let i = 0; i < dim; i++) {
    const vn = v[i] + h * a[i];
    out[dim + i] = vn;
    out[i] = x[i] + h * vn;
  }
  return out;
}

export function stepMechanical(
  method: IntegratorId,
  dim: number,
  accel: Accel,
  t: number,
  y: Vec,
  h: number,
): Vec {
  if (method === "semi-implicit") return semiImplicitStep(dim, accel, t, y, h);
  const f = mechanicalDerivative(dim, accel);
  return method === "rk4" ? rk4Step(f, t, y, h) : eulerStep(f, t, y, h);
}

/** Integrate a mechanical system from t0 to t1 with fixed step h. */
export function integrateMechanical(
  method: IntegratorId,
  dim: number,
  accel: Accel,
  y0: Vec,
  t0: number,
  t1: number,
  h: number,
  onStep?: (t: number, y: Vec) => void,
): Vec {
  let y = y0.slice();
  let t = t0;
  const steps = Math.max(1, Math.round((t1 - t0) / h));
  const dt = (t1 - t0) / steps;
  for (let i = 0; i < steps; i++) {
    y = stepMechanical(method, dim, accel, t, y, dt);
    t += dt;
    onStep?.(t, y);
  }
  return y;
}
