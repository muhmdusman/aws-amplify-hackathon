/**
 * All lessons, validated once at import. Server components import this to
 * prerender pages; it contains data only (no three.js).
 */
import { lessonSchema, type Lesson, type LessonInput } from "@/lib/schema/lesson";
import { breakItSandbox } from "@content/lessons/break-it-sandbox";
import { derivativeSecant } from "@content/lessons/derivative-secant";
import { integrationDisks } from "@content/lessons/integration-disks";
import { limitsDt } from "@content/lessons/limits-dt";
import { projectileMotion } from "@content/lessons/projectile-motion";

const RAW: LessonInput[] = [limitsDt, projectileMotion, derivativeSecant, integrationDisks, breakItSandbox];

export const LESSONS: Lesson[] = RAW.map((l) => {
  const r = lessonSchema.safeParse(l);
  if (!r.success) {
    throw new Error(`Lesson ${l.id} is invalid:\n${r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("\n")}`);
  }
  return r.data;
});

const BY_SLUG = new Map(LESSONS.map((l) => [l.slug, l]));

export function getLesson(slug: string): Lesson | undefined {
  return BY_SLUG.get(slug);
}

export function defaultParams(l: Lesson): Record<string, number> {
  return Object.fromEntries(l.controls.map((c) => [c.id, c.default]));
}
