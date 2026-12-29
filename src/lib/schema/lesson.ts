/**
 * Lesson schema. Every lesson is validated at build time (Vitest + the
 * validate-content script) and again when a lesson module is loaded.
 */
import { z } from "@/lib/zod";

export const GRADES = ["8", "9", "10", "11", "12"] as const;
export const SUBJECTS = [
  "maths",
  "physics",
  "chemistry",
  "biology",
  "general-science",
] as const;
export const STATUSES = ["planned", "built", "verified"] as const;
export const TEMPLATES = [
  "custom",
  "graph-3d",
  "vector-mechanics",
  "wave-field",
  "particle-matter",
  "molecule-atom",
  "circuit",
  "anatomy-bio",
] as const;

const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, "lowercase id");
const text = z.string().min(1).max(600);
const vec3 = z.tuple([z.number(), z.number(), z.number()]);

export const curriculumRefSchema = z.object({
  document: z.string().min(5),
  grade: z.enum(GRADES),
  chapter: z.string().min(1),
  slo: z.string().min(1),
  page: z.number().int().positive().optional(),
});

export const sourceSchema = z.object({
  title: z.string().min(3),
  url: z.url(),
  usedFor: z.string().min(3),
});

const rangeControl = z.object({
  kind: z.literal("range"),
  id,
  label: text,
  symbolLatex: z.string().min(1),
  min: z.number(),
  max: z.number(),
  step: z.number().positive(),
  default: z.number(),
  unit: z.string(),
  scale: z.enum(["linear", "log"]).default("linear"),
  /** Values outside safeRange are allowed but flagged as "breaking" the model. */
  safeRange: z.tuple([z.number(), z.number()]),
  description: text,
  decimals: z.number().int().min(0).max(5).default(2),
});

const choiceControl = z.object({
  kind: z.literal("choice"),
  id,
  label: text,
  symbolLatex: z.string().min(1),
  options: z
    .array(z.object({ value: z.number(), label: z.string().min(1) }))
    .min(2)
    .max(4),
  default: z.number(),
  unit: z.literal(""),
  safeRange: z.tuple([z.number(), z.number()]),
  description: text,
});

export const controlSchema = z.discriminatedUnion("kind", [rangeControl, choiceControl]);
export type Control = z.infer<typeof controlSchema>;
export type RangeControl = z.infer<typeof rangeControl>;

export const bindingSchema = z.object({
  /** Token id used in \bind{token}{...} and {{token}} placeholders. */
  token: id,
  controlId: id.optional(),
  outputId: id.optional(),
});

export const equationSchema = z.object({
  /** LaTeX where interactive symbols are written \bind{token}{symbol}. */
  latexTemplate: z.string().min(1),
  /** Same equation with numbers: {{token}} placeholders are filled live. */
  valuesTemplate: z.string().min(1),
  /** Plain-language reading for screen readers. */
  spoken: text,
  bindings: z.array(bindingSchema).min(1),
});

const optionSchema = z.object({ id, text });

export const predictSchema = z.object({
  prompt: text,
  options: z.array(optionSchema).min(3).max(4),
  correctId: id,
  revealExplanation: text,
});

export const outputSchema = z.object({
  id,
  label: text,
  symbolLatex: z.string().min(1),
  unit: z.string(),
  decimals: z.number().int().min(0).max(6).default(2),
  /** Multiply before display (e.g. 100 for a percent). */
  displayScale: z.number().default(1),
});

export const challengeSchema = z.object({
  prompt: text,
  targetMetric: id,
  comparator: z.enum(["within", "below", "above"]),
  targetValue: z.number(),
  /** For "within": absolute half-width of the accepted band in metric units. */
  tolerance: z.number().nonnegative(),
  holdSeconds: z.number().min(0.2).max(5),
  hints: z.tuple([text, text]),
  winMessage: text,
  presetOnStart: z.record(z.string(), z.number()).optional(),
});

export const checkQuestionSchema = z.object({
  id,
  prompt: text,
  options: z.array(optionSchema).min(3).max(4),
  correctId: id,
  misconceptionFeedback: z.record(z.string(), text),
  sceneHighlight: z
    .object({ preset: z.record(z.string(), z.number()), note: text })
    .optional(),
});

export const lessonSchema = z
  .object({
    id,
    slug: id,
    wave: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    status: z.enum(STATUSES),
    title: text,
    summary: text,
    gradeBand: z.enum(GRADES),
    subject: z.enum(SUBJECTS),
    concepts: z.array(z.string().min(2)).min(1),
    prerequisites: z.array(id).default([]),
    difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    durationMin: z.number().int().min(2).max(30),
    curriculumRefs: z.array(curriculumRefSchema).min(1),
    sources: z.array(sourceSchema).min(2),
    simplifications: z.array(z.string().min(3).max(60)).min(1).max(4),
    template: z.enum(TEMPLATES),
    scene: id,
    hook: z.object({
      question: text,
      context: text,
      initialCamera: z.object({ position: vec3, target: vec3 }),
      brokenPreset: z.record(z.string(), z.number()).optional(),
    }),
    predict: predictSchema,
    controls: z.array(controlSchema).min(1).max(3),
    outputs: z.array(outputSchema).min(1).max(6),
    equation: equationSchema,
    explain: z.object({ intuition: text, keyIdea: text }),
    challenge: challengeSchema,
    check: z.array(checkQuestionSchema).length(3),
    i18nKeyPrefix: z.string().regex(/^lessons\.[a-z0-9-]+$/),
  })
  .superRefine((l, ctx) => {
    const controlIds = new Set(l.controls.map((c) => c.id));
    const outputIds = new Set(l.outputs.map((o) => o.id));
    const issue = (message: string, path: (string | number)[]) =>
      ctx.addIssue({ code: "custom", message, path });

    if (l.slug !== l.id) issue("slug must equal id", ["slug"]);
    if (l.i18nKeyPrefix !== `lessons.${l.id}`) issue("i18nKeyPrefix must be lessons.<id>", ["i18nKeyPrefix"]);

    for (const [i, c] of l.controls.entries()) {
      if (c.kind === "range") {
        if (!(c.min < c.max)) issue("min < max", ["controls", i]);
        if (c.default < c.min || c.default > c.max) issue("default outside [min,max]", ["controls", i]);
        if (c.scale === "log" && c.min <= 0) issue("log scale needs min > 0", ["controls", i]);
      } else if (!c.options.some((o) => o.value === c.default)) {
        issue("default must be one of the options", ["controls", i]);
      }
    }

    const presetOk = (p: Record<string, number> | undefined, path: (string | number)[]) => {
      if (!p) return;
      for (const [k, v] of Object.entries(p)) {
        const c = l.controls.find((x) => x.id === k);
        if (!c) issue(`preset key ${k} is not a control`, path);
        else if (c.kind === "range" && (v < c.min || v > c.max)) issue(`preset ${k} out of range`, path);
        else if (c.kind === "choice" && !c.options.some((o) => o.value === v)) issue(`preset ${k} not an option`, path);
      }
    };
    presetOk(l.hook.brokenPreset, ["hook", "brokenPreset"]);
    presetOk(l.challenge.presetOnStart, ["challenge", "presetOnStart"]);
    l.check.forEach((q, i) => presetOk(q.sceneHighlight?.preset, ["check", i, "sceneHighlight"]));

    if (!l.predict.options.some((o) => o.id === l.predict.correctId)) issue("predict.correctId not an option", ["predict"]);
    if (!outputIds.has(l.challenge.targetMetric)) issue("challenge.targetMetric must be an output id", ["challenge"]);

    for (const [i, q] of l.check.entries()) {
      if (!q.options.some((o) => o.id === q.correctId)) issue("correctId not an option", ["check", i]);
      for (const o of q.options) {
        if (o.id !== q.correctId && !q.misconceptionFeedback[o.id]) {
          issue(`wrong option ${o.id} needs misconception feedback`, ["check", i]);
        }
      }
    }

    const tokens = new Set<string>();
    for (const b of l.equation.bindings) {
      if (!!b.controlId === !!b.outputId) issue(`binding ${b.token} needs exactly one of controlId/outputId`, ["equation"]);
      if (b.controlId && !controlIds.has(b.controlId)) issue(`binding ${b.token}: unknown control`, ["equation"]);
      if (b.outputId && !outputIds.has(b.outputId)) issue(`binding ${b.token}: unknown output`, ["equation"]);
      tokens.add(b.token);
    }
    const used = [...l.equation.latexTemplate.matchAll(/\\bind\{([a-z0-9-]+)\}/g)].map((m) => m[1]);
    for (const t of used) if (!tokens.has(t)) issue(`\\bind{${t}} has no binding`, ["equation"]);
    for (const c of l.controls) {
      if (!l.equation.bindings.some((b) => b.controlId === c.id) && c.kind === "range") {
        issue(`range control ${c.id} must be bound in the equation`, ["equation"]);
      }
    }
    const placeholders = [...l.equation.valuesTemplate.matchAll(/\{\{([a-z0-9-]+)\}\}/g)].map((m) => m[1]);
    for (const t of placeholders) if (!tokens.has(t)) issue(`{{${t}}} has no binding`, ["equation"]);
  });

export type Lesson = z.infer<typeof lessonSchema>;
export type LessonInput = z.input<typeof lessonSchema>;
export type Params = Record<string, number>;
export type Outputs = Record<string, number>;

/** Pure model: maps control values to the outputs shown and graded. */
export type LessonModel = (params: Params) => Outputs;

/** Validated shared preset, used by /c/[code]. */
export const presetSchema = z
  .object({
    v: z.literal(1),
    lessonId: id,
    params: z.record(z.string().max(24), z.number().finite()).refine((p) => Object.keys(p).length <= 3, "max 3 params"),
    note: z
      .string()
      .max(140)
      .regex(/^[^<>]*$/, "no angle brackets")
      .optional(),
  })
  .strict();
export type Preset = z.infer<typeof presetSchema>;

/** Check a preset against the lesson's own control ranges. */
export function presetFitsLesson(p: Preset, l: Lesson): boolean {
  if (p.lessonId !== l.id) return false;
  return Object.entries(p.params).every(([k, v]) => {
    const c = l.controls.find((x) => x.id === k);
    if (!c) return false;
    if (c.kind === "range") return v >= c.min && v <= c.max;
    return c.options.some((o) => o.value === v);
  });
}
