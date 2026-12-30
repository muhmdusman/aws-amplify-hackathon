/**
 * Pure lesson models: control values → outputs. Used by the equation
 * readout, the challenge grader, the 3D scene and the 2D fallback, so every
 * view of a lesson agrees on the numbers.
 */
import type { LessonModel, Params } from "@/lib/schema/lesson";
import { CUBIC, diskVolume, relativeError, secantSlope, VASE, type RiemannRule } from "@/sim/calculus";
import type { IntegratorId } from "@/sim/integrators";
import { runOrbit } from "@/sim/orbit";
import { measuredPeriod, pendulumAccel, pendulumEnergy, simulate } from "@/sim/oscillators";
import { simulateTrajectory, vacuumRange } from "@/sim/projectile";

export const METHODS: IntegratorId[] = ["euler", "semi-implicit", "rk4"];
export const RULES: RiemannRule[] = ["left", "midpoint", "right"];

export function methodOf(v: number | undefined): IntegratorId {
  return METHODS[Math.round(v ?? 0)] ?? "euler";
}

const limitsDt: LessonModel = (p) => {
  const run = runOrbit(methodOf(p.method), p.dt, 1, 1);
  return { drift: run.energyDrift, poserr: run.positionError, steps: run.steps };
};

const projectile: LessonModel = (p) => {
  const launch = { speed: p.v, angleDeg: p.theta };
  const t = simulateTrajectory(launch, p.k);
  return { range: t.range, rvac: vacuumRange(launch), apex: t.apex, time: t.flightTime };
};

const secant: LessonModel = (p) => {
  const msec = secantSlope(CUBIC, p.x, p.h);
  const mtan = CUBIC.df(p.x);
  return { msec, mtan, err: Math.abs(msec - mtan) };
};

const disks: LessonModel = (p) => {
  const n = Math.max(1, Math.round(p.n));
  const vn = diskVolume(VASE, n, RULES[Math.round(p.rule)] ?? "left");
  return { vn, vex: VASE.exactVolume, err: relativeError(vn, VASE.exactVolume) };
};

export const PENDULUM_LENGTH = 1;
export const PENDULUM_THETA0 = 0.6;
export const SANDBOX_DURATION = 20;
const refCache = new Map<number, number>();

function referenceEnergy(c: number): number {
  const key = Math.round(c * 1000);
  const hit = refCache.get(key);
  if (hit !== undefined) return hit;
  const pp = { length: PENDULUM_LENGTH, damping: c };
  const s = simulate("rk4", pendulumAccel(pp), (y) => pendulumEnergy(pp, y), [PENDULUM_THETA0, 0], 0.001, SANDBOX_DURATION);
  const e = s.energy[s.energy.length - 1];
  refCache.set(key, e);
  return e;
}

const sandbox: LessonModel = (p) => {
  const pp = { length: PENDULUM_LENGTH, damping: p.c };
  const s = simulate(methodOf(p.method), pendulumAccel(pp), (y) => pendulumEnergy(pp, y), [PENDULUM_THETA0, 0], p.dt, SANDBOX_DURATION);
  const e0 = s.energy[0];
  const eEnd = s.energy[s.energy.length - 1];
  const ratio = Number.isFinite(eEnd) ? eEnd / e0 : Number.POSITIVE_INFINITY;
  const mismatch = p.c < 0 || !Number.isFinite(eEnd) ? 1 : Math.min(1, Math.abs(eEnd - referenceEnergy(p.c)) / e0);
  return { ratio: Math.min(ratio, 999), mismatch, period: measuredPeriod(s) };
};

export const MODELS: Record<string, LessonModel> = {
  "limits-dt": limitsDt,
  "projectile-motion": projectile,
  "derivative-secant": secant,
  "integration-disks": disks,
  "break-it-sandbox": sandbox,
};

export function runModel(lessonId: string, params: Params) {
  const m = MODELS[lessonId];
  if (!m) throw new Error(`No model for lesson ${lessonId}`);
  return m(params);
}
