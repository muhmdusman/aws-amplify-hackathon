/**
 * Guest progress lives only in this browser's localStorage. Nothing personal
 * is stored: lesson ids, chosen option ids, and booleans.
 */
import { z } from "@/lib/zod";

const KEY = "nodal.progress.v1";

export const lessonProgressSchema = z.object({
  predicted: z.string().max(32).optional(),
  predictedCorrect: z.boolean().optional(),
  challengeDone: z.boolean().optional(),
  checkFirstTry: z.number().int().min(0).max(3).optional(),
  misconceptionsCleared: z.number().int().min(0).max(12).optional(),
  completedAt: z.string().max(40).optional(),
});
export type LessonProgress = z.infer<typeof lessonProgressSchema>;

const progressSchema = z.record(z.string().max(64), lessonProgressSchema);
export type Progress = z.infer<typeof progressSchema>;

export function readProgress(): Progress {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = progressSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}

export function updateLessonProgress(lessonId: string, patch: LessonProgress): Progress {
  const all = readProgress();
  all[lessonId] = { ...all[lessonId], ...patch };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(all));
    window.dispatchEvent(new Event("nodal:progress"));
  } catch {
    // Storage full or blocked: progress just isn't kept.
  }
  return all;
}

export function streakDays(p: Progress): number {
  const days = new Set(
    Object.values(p)
      .map((x) => x.completedAt?.slice(0, 10))
      .filter((d): d is string => !!d),
  );
  let n = 0;
  const d = new Date();
  for (;;) {
    const key = d.toISOString().slice(0, 10);
    if (!days.has(key)) break;
    n++;
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return n;
}
