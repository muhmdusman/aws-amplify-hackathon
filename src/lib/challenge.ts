import type { Lesson, Outputs } from "@/lib/schema/lesson";

type Challenge = Lesson["challenge"];

/** True when the current outputs satisfy the challenge target. */
export function meetsTarget(c: Challenge, outputs: Outputs): boolean {
  const v = outputs[c.targetMetric];
  if (!Number.isFinite(v)) return false;
  switch (c.comparator) {
    case "below":
      return v < c.targetValue;
    case "above":
      return v > c.targetValue;
    case "within":
      return Math.abs(v - c.targetValue) <= c.tolerance;
  }
}

export interface HoldState {
  since: number | null;
  done: boolean;
}

/**
 * Hold-time gate: the target must stay satisfied for holdSeconds, so
 * sweeping a slider through the answer doesn't count as solving it.
 */
export function updateHold(s: HoldState, ok: boolean, nowMs: number, holdSeconds: number): HoldState {
  if (s.done) return s;
  if (!ok) return { since: null, done: false };
  const since = s.since ?? nowMs;
  return { since, done: nowMs - since >= holdSeconds * 1000 };
}

/** Hint tier from failed attempts: tier 1 after 2, tier 2 after 4. */
export function hintTier(failedAttempts: number, requested: number): 0 | 1 | 2 {
  const fromAttempts = failedAttempts >= 4 ? 2 : failedAttempts >= 2 ? 1 : 0;
  return Math.min(2, Math.max(fromAttempts, requested)) as 0 | 1 | 2;
}
