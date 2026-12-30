import katex from "katex";
import { describe, expect, it } from "vitest";
import { lessonSchema, presetFitsLesson, presetSchema } from "@/lib/schema/lesson";
import { prepareLatex } from "@/lib/equation";
import { defaultParams, getLesson, LESSONS } from "../registry";
import { MODELS, runModel } from "../models";
import { meetsTarget } from "@/lib/challenge";

const render = (tex: string) =>
  katex.renderToString(prepareLatex(tex), {
    throwOnError: true,
    trust: (ctx) => ctx.command === "\\htmlData",
    strict: "ignore",
    output: "html",
  });

describe("every lesson", () => {
  for (const l of LESSONS) {
    describe(l.id, () => {
      it("passes the schema", () => {
        expect(lessonSchema.safeParse(l).success).toBe(true);
      });

      it("has a model whose outputs cover every declared output", () => {
        expect(MODELS[l.id]).toBeTypeOf("function");
        const out = runModel(l.id, defaultParams(l));
        for (const o of l.outputs) expect(Number.isFinite(out[o.id]), o.id).toBe(true);
      });

      it("renders its equation and value line with KaTeX", () => {
        expect(() => render(l.equation.latexTemplate)).not.toThrow();
        const filled = l.equation.valuesTemplate.replace(/\{\{[a-z0-9-]+\}\}/g, "1.23");
        expect(() => render(filled)).not.toThrow();
        for (const c of l.controls) expect(() => render(c.symbolLatex)).not.toThrow();
      });

      it("starts its challenge unsolved", () => {
        const p = { ...defaultParams(l), ...l.challenge.presetOnStart };
        expect(meetsTarget(l.challenge, runModel(l.id, p))).toBe(false);
      });

      it("has 2+ sources and curriculum refs with SLO codes", () => {
        expect(l.sources.length).toBeGreaterThanOrEqual(2);
        for (const r of l.curriculumRefs) expect(r.slo).toMatch(/^[A-Z]-\d{2}-[A-Z]-\d+/);
      });
    });
  }
});

/** Each challenge hint promises a working setting; check that promise. */
describe("challenge hints are true", () => {
  const solved = (id: string, p: Record<string, number>) => {
    const l = getLesson(id)!;
    return meetsTarget(l.challenge, runModel(id, { ...defaultParams(l), ...p }));
  };

  it("limits-dt: Euler under 2% needs Δt below about 0.002", () => {
    expect(solved("limits-dt", { dt: 0.0015, method: 0 })).toBe(true);
    expect(solved("limits-dt", { dt: 0.003, method: 0 })).toBe(false);
  });

  it("projectile: θ ≈ 40°, v₀ 18.5–19 m/s with k = 0.1 lands on the pad", () => {
    expect(solved("projectile-motion", { theta: 40, v: 18.7, k: 0.1 })).toBe(true);
    expect(solved("projectile-motion", { theta: 30, v: 15, k: 0.1 })).toBe(false);
  });

  it("secant: h ≈ 0.01 at x₀ = 1.2 meets 0.01", () => {
    expect(solved("derivative-secant", { h: 0.01, x: 1.2 })).toBe(true);
    expect(solved("derivative-secant", { h: 0.02, x: 1.2 })).toBe(false);
  });

  it("disks: midpoint needs ~16, left needs ~22", () => {
    expect(solved("integration-disks", { n: 16, rule: 1 })).toBe(true);
    expect(solved("integration-disks", { n: 12, rule: 1 })).toBe(false);
    expect(solved("integration-disks", { n: 22, rule: 0 })).toBe(true);
    expect(solved("integration-disks", { n: 20, rule: 0 })).toBe(false);
  });

  it("sandbox: positive c plus semi-implicit or RK4 fixes it; Euler alone can't", () => {
    expect(solved("break-it-sandbox", { c: 0.1, method: 2, dt: 0.08 })).toBe(true);
    expect(solved("break-it-sandbox", { c: 0.1, method: 1, dt: 0.08 })).toBe(true);
    expect(solved("break-it-sandbox", { c: 0.1, method: 0, dt: 0.001 })).toBe(false);
    expect(solved("break-it-sandbox", { c: -0.1, method: 2, dt: 0.001 })).toBe(false);
    expect(solved("break-it-sandbox", { c: 0.1, method: 0, dt: 0.08 })).toBe(false);
  });

  it("sandbox: RK4 with c = −0.2 still gains energy (the damping bug)", () => {
    expect(runModel("break-it-sandbox", { c: -0.2, method: 2, dt: 0.005 }).ratio).toBeGreaterThan(1);
  });

  it("sandbox: semi-implicit, Δt = 0.08, c = 0 keeps energy within 10%", () => {
    expect(Math.abs(runModel("break-it-sandbox", { c: 0, method: 1, dt: 0.08 }).ratio - 1)).toBeLessThan(0.1);
  });

  it("sandbox broken preset really gains energy", () => {
    expect(runModel("break-it-sandbox", { dt: 0.08, method: 0, c: -0.1 }).ratio).toBeGreaterThan(2);
  });
});

describe("share presets", () => {
  const l = getLesson("break-it-sandbox")!;

  it("accept a valid broken preset", () => {
    const p = presetSchema.parse({ v: 1, lessonId: l.id, params: { dt: 0.08, method: 0, c: -0.1 }, note: "Fix my pendulum!" });
    expect(presetFitsLesson(p, l)).toBe(true);
  });

  it("reject unknown keys, out-of-range values, HTML and extra fields", () => {
    expect(presetFitsLesson(presetSchema.parse({ v: 1, lessonId: l.id, params: { hack: 1 } }), l)).toBe(false);
    expect(presetFitsLesson(presetSchema.parse({ v: 1, lessonId: l.id, params: { dt: 5 } }), l)).toBe(false);
    expect(presetSchema.safeParse({ v: 1, lessonId: l.id, params: {}, note: "<script>" }).success).toBe(false);
    expect(presetSchema.safeParse({ v: 1, lessonId: l.id, params: {}, extra: 1 }).success).toBe(false);
    expect(presetSchema.safeParse({ v: 1, lessonId: l.id, params: { a: 1, b: 2, c: 3, d: 4 } }).success).toBe(false);
  });
});
