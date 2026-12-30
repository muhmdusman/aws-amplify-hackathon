/**
 * Fixed-timestep accumulator. Real frame time is clamped so a slow phone
 * (30 Hz) and a fast laptop (144 Hz) advance the same simulated physics.
 * See "Fix Your Timestep!" (Glenn Fiedler, 2004).
 */
export const MAX_FRAME_DT = 0.05;

export interface FixedStepper {
  /** Advance by a real frame duration; calls step(h) zero or more times. */
  advance(frameDt: number, step: (h: number) => void): number;
  reset(): void;
  readonly accumulator: number;
}

export function createFixedStepper(
  h: number,
  opts: { maxFrameDt?: number; maxStepsPerFrame?: number } = {},
): FixedStepper {
  const maxFrameDt = opts.maxFrameDt ?? MAX_FRAME_DT;
  const maxSteps = opts.maxStepsPerFrame ?? 2000;
  let acc = 0;
  return {
    advance(frameDt, step) {
      const dt = Math.min(Math.max(frameDt, 0), maxFrameDt);
      acc += dt;
      let n = 0;
      // Tolerance so rounding (0.05 − 4·0.01 = 0.00999…) does not drop a step.
      const eps = h * 1e-9;
      while (acc + eps >= h && n < maxSteps) {
        step(h);
        acc -= h;
        n++;
      }
      // Drop backlog we could not simulate instead of spiralling.
      if (n === maxSteps || acc < 0) acc = 0;
      return n;
    },
    reset() {
      acc = 0;
    },
    get accumulator() {
      return acc;
    },
  };
}
