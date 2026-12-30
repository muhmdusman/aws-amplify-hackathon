/**
 * Projectile motion near Earth's surface.
 * Vacuum model has closed forms (OpenStax University Physics Vol. 1, §4.3).
 * Optional linear drag F = −b v also has a closed form, used to test RK4.
 */
import { type Accel, integrateMechanical } from "./integrators";

export const G0 = 9.80665; // standard gravity, m/s² (CGPM 1901, NIST)

const DEG = Math.PI / 180;

export interface Launch {
  speed: number; // m/s
  angleDeg: number; // above horizontal
  height?: number; // launch height, m
  g?: number;
}

export function components({ speed, angleDeg }: Launch): [number, number] {
  return [speed * Math.cos(angleDeg * DEG), speed * Math.sin(angleDeg * DEG)];
}

/** Position at time t in vacuum. */
export function vacuumPosition(l: Launch, t: number): [number, number] {
  const g = l.g ?? G0;
  const [vx, vy] = components(l);
  return [vx * t, (l.height ?? 0) + vy * t - 0.5 * g * t * t];
}

/** Time of flight until y returns to 0 (ground). */
export function vacuumFlightTime(l: Launch): number {
  const g = l.g ?? G0;
  const [, vy] = components(l);
  const h = l.height ?? 0;
  return (vy + Math.sqrt(vy * vy + 2 * g * h)) / g;
}

/** Range on level ground from ground height: R = v² sin(2θ) / g. */
export function vacuumRange(l: Launch): number {
  const g = l.g ?? G0;
  if (!l.height) return (l.speed * l.speed * Math.sin(2 * l.angleDeg * DEG)) / g;
  const [vx] = components(l);
  return vx * vacuumFlightTime(l);
}

/** Maximum height above launch point: H = v² sin²θ / (2g). */
export function vacuumMaxHeight(l: Launch): number {
  const g = l.g ?? G0;
  const [, vy] = components(l);
  return (l.height ?? 0) + (vy * vy) / (2 * g);
}

/** Linear-drag acceleration: a = −g ŷ − k v, with k = b/m (1/s). */
export function dragAccel(k: number, g = G0): Accel {
  return (_t, _x, v, out) => {
    out[0] = -k * v[0];
    out[1] = -g - k * v[1];
  };
}

/** Closed-form position with linear drag (k > 0). */
export function linearDragPosition(
  l: Launch,
  k: number,
  t: number,
): [number, number] {
  if (k <= 0) return vacuumPosition(l, t);
  const g = l.g ?? G0;
  const [vx, vy] = components(l);
  const e = 1 - Math.exp(-k * t);
  return [(vx / k) * e, (l.height ?? 0) - (g / k) * t + ((vy + g / k) / k) * e];
}

/** Velocity at time t: closed form for vacuum (k = 0) and linear drag. */
export function velocityAt(l: Launch, k: number, t: number): [number, number] {
  const g = l.g ?? G0;
  const [vx, vy] = components(l);
  if (k <= 0) return [vx, vy - g * t];
  const e = Math.exp(-k * t);
  return [vx * e, (vy + g / k) * e - g / k];
}

export interface Trajectory {
  points: Float32Array; // interleaved x,y
  range: number;
  flightTime: number;
  apex: number;
}

/**
 * Sample a trajectory until it hits y = 0. Uses RK4 with drag (or vacuum
 * when k = 0) and linearly interpolates the ground crossing.
 */
export function simulateTrajectory(
  l: Launch,
  k = 0,
  h = 1 / 240,
  maxT = 60,
): Trajectory {
  const g = l.g ?? G0;
  const [vx, vy] = components(l);
  let y = [0, l.height ?? 0, vx, vy];
  const pts: number[] = [y[0], y[1]];
  let t = 0;
  let apex = y[1];
  const accel = dragAccel(k, g);
  while (t < maxT) {
    const prev = y;
    y = integrateMechanical("rk4", 2, accel, prev, t, t + h, h);
    t += h;
    if (y[1] > apex) apex = y[1];
    if (y[1] < 0 && t > 0) {
      const f = prev[1] / (prev[1] - y[1]);
      const xHit = prev[0] + f * (y[0] - prev[0]);
      pts.push(xHit, 0);
      return {
        points: Float32Array.from(pts),
        range: xHit,
        flightTime: t - h + f * h,
        apex,
      };
    }
    pts.push(y[0], y[1]);
  }
  return { points: Float32Array.from(pts), range: y[0], flightTime: t, apex };
}
