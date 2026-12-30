/**
 * Circular orbit under an inverse-square central force, in scaled units
 * (GM = 1, r0 = 1, so v_circ = 1 and period = 2π). Used by the Limits hero:
 * the exact path is a unit circle, and every numerical method approaches it
 * as Δt → 0.
 */
import { type Accel, type IntegratorId, stepMechanical, type Vec } from "./integrators";

export const GM = 1;
export const R0 = 1;
export const PERIOD = 2 * Math.PI * Math.sqrt((R0 * R0 * R0) / GM);

export const gravityAccel: Accel = (_t, x, _v, out) => {
  const r2 = x[0] * x[0] + x[1] * x[1];
  const r = Math.sqrt(r2);
  const k = -GM / (r2 * r);
  out[0] = k * x[0];
  out[1] = k * x[1];
};

export function initialCircular(): Vec {
  return [R0, 0, 0, Math.sqrt(GM / R0)];
}

/** Exact position on the circular orbit at time t. */
export function exactPosition(t: number): [number, number] {
  const w = (2 * Math.PI) / PERIOD;
  return [R0 * Math.cos(w * t), R0 * Math.sin(w * t)];
}

/** Specific mechanical energy E = v²/2 − GM/r. Exact circular value: −0.5. */
export function energy(y: Vec): number {
  const r = Math.hypot(y[0], y[1]);
  return 0.5 * (y[2] * y[2] + y[3] * y[3]) - GM / r;
}

export const EXACT_ENERGY = -GM / (2 * R0);

export interface OrbitRun {
  /** Interleaved x,y samples, one per step. */
  path: Float32Array;
  finalState: Vec;
  /** |E_final − E_exact| / |E_exact| after the simulated time. */
  energyDrift: number;
  /** Distance from the exact position at the final time. */
  positionError: number;
  steps: number;
}

/** Simulate `periods` orbits with step dt and record the path. */
export function runOrbit(
  method: IntegratorId,
  dt: number,
  periods = 1,
  maxSamples = 4000,
): OrbitRun {
  const tEnd = periods * PERIOD;
  const steps = Math.max(1, Math.ceil(tEnd / dt));
  const h = tEnd / steps;
  const stride = Math.max(1, Math.ceil(steps / maxSamples));
  const samples = Math.floor(steps / stride) + 1;
  const path = new Float32Array(samples * 2);
  let y = initialCircular();
  path[0] = y[0];
  path[1] = y[1];
  let s = 1;
  let t = 0;
  for (let i = 1; i <= steps; i++) {
    y = stepMechanical(method, 2, gravityAccel, t, y, h);
    t += h;
    if (i % stride === 0 && s < samples) {
      path[2 * s] = y[0];
      path[2 * s + 1] = y[1];
      s++;
    }
  }
  const [ex, ey] = exactPosition(tEnd);
  return {
    path: path.subarray(0, s * 2),
    finalState: y,
    energyDrift: Math.abs((energy(y) - EXACT_ENERGY) / EXACT_ENERGY),
    positionError: Math.hypot(y[0] - ex, y[1] - ey),
    steps,
  };
}
