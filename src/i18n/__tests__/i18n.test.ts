/** Languages: dictionaries, translated lessons and scene labels stay complete and line up with English. */
import { describe, expect, it } from "vitest";
import { LABELS, TOUR_TEXT, tourIn } from "@content/i18n";
import { TOURS } from "@content/tours";
import { getScene } from "@/tours/scenes";
import { cueTime } from "@/tours/engine";
import { explainLines } from "@/tours/narration";
import { tourSchema } from "@/tours/schema";
import { getDict, langPath, LANGS, PREFIXED, splitLangPath, switchPath } from "..";
import { isolateNumbers, labelWords, makeTranslator, textDir } from "../labels";

const slots = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
function leaves(o: unknown, path = ""): [string, string][] {
  if (typeof o === "string") return [[path, o]];
  return Object.entries(o as Record<string, unknown>).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
}

describe("addresses", () => {
  it("puts other languages under a prefix and finds the way back", () => {
    expect(langPath("en", "/learn")).toBe("/learn");
    expect(langPath("ur", "/")).toBe("/ur");
    expect(langPath("es", "/learn/friction")).toBe("/es/learn/friction");
    expect(splitLangPath("/ur/learn/friction")).toEqual({ lang: "ur", rest: "/learn/friction" });
    expect(splitLangPath("/learn")).toEqual({ lang: "en", rest: "/learn" });
    expect(splitLangPath("/es")).toEqual({ lang: "es", rest: "/" });
    expect(switchPath("/learn/friction", "ur")).toBe("/ur/learn/friction");
    expect(switchPath("/ur/learn", "en")).toBe("/learn");
    // Pages without a translation send the reader to the lessons list in that language.
    expect(switchPath("/about", "es")).toBe("/es/learn");
  });
});

describe.each(PREFIXED.map((l) => [l] as const))("%s", (lang) => {
  it("has every interface string, with the same {slots} as English", () => {
    const en = new Map(leaves(getDict("en")));
    const other = leaves(getDict(lang));
    expect(other.length).toBe(en.size);
    for (const [k, v] of other) {
      expect(v.trim().length, k).toBeGreaterThan(0);
      expect(slots(v), k).toEqual(slots(en.get(k)!));
    }
  });

  it.each(Object.keys(TOUR_TEXT[lang]).map((id) => [id] as const))("lesson %s lines up with English and still passes the lesson rules", (id) => {
    const base = TOURS.find((t) => t.id === id);
    expect(base, `no tour ${id}`).toBeDefined();
    const text = TOUR_TEXT[lang][id];
    for (const stepId of Object.keys(text.steps)) expect(base!.steps.some((s) => s.id === stepId), `${id}: no step ${stepId}`).toBe(true);
    for (const step of base!.steps) {
      const t = text.steps[step.id];
      expect(t, `${id}/${step.id} is not translated`).toBeDefined();
      const same = (a: unknown[] | undefined, b: unknown[] | undefined, what: string) => expect(a?.length ?? 0, `${id}/${step.id}: ${what}`).toBe(b?.length ?? 0);
      same(t.beats, step.beats, "beats");
      same(t.terms, step.terms, "terms");
      same(t.examples, step.examples, "examples");
      same(t.goals, step.goals, "goals");
      same(t.takeaways, step.takeaways, "takeaways");
      same(t.quiz?.options, step.quiz?.options, "quiz options");
      same(t.law?.symbols, step.law?.symbols, "law symbols");
      if (t.law?.latex) {
        const keys = (x: string) => [...x.matchAll(/\\sym\{(\w+)\}/g)].map((m) => m[1]).sort();
        expect(keys(t.law.latex), `${id}/${step.id}: formula symbols`).toEqual(keys(step.law!.latex));
      }
      for (const c of step.controls ?? []) {
        expect(t.controls?.[c.id]?.label, `${id}/${step.id}: control ${c.id}`).toBeTruthy();
        if (c.kind === "choice") same(t.controls?.[c.id]?.options, c.options, `control ${c.id} options`);
      }
      // A sentence copied over in English is a sentence not translated.
      step.beats.forEach((b, i) => expect(t.beats?.[i], `${id}/${step.id} beat ${i + 1}`).not.toBe(b.text));
      expect(t.title ?? "", `${id}/${step.id} title`).not.toBe("");
      expect(t.alt, `${id}/${step.id} alt`).toBeTruthy();
    }
    const { tour, translated } = tourIn(base!, lang);
    expect(translated).toBe(true);
    const r = tourSchema.safeParse(tour);
    expect(r.success ? [] : r.error.issues.map((x) => `${x.path.join(".")}: ${x.message}`)).toEqual([]);
    // Read aloud has every slot filled in this language too.
    for (const step of tour.steps) for (const l of explainLines(step, getDict(lang).narration)) expect(l.text, `${id}/${step.id}`).not.toMatch(/[{}]|undefined/);
  });

  it("translates every word drawn in every scene", () => {
    const tl = makeTranslator(LABELS[lang]);
    const keys = Object.keys(LABELS[lang]).sort((a, b) => b.length - a.length);
    const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const covered = new RegExp(`(^|[^\\p{L}])(${keys.map(esc).join("|")})(?=$|[^\\p{L}])`, "gu");
    const missing = new Set<string>();
    const check = (text: string) => {
      if (!text) return;
      // What is left once every known phrase is taken out: only symbols such as A, B, v or a may remain.
      const rest = labelWords(text.replace(covered, " ")).replace(/(^|\s)[A-Za-z](?=\s|$)/g, " ").trim();
      if (rest) missing.add(`${text} → "${rest}"`);
      expect(tl(text).length).toBeGreaterThan(0);
    };
    for (const tour of TOURS) {
      const scene = getScene(tour.scene);
      for (const r of Object.values(scene.readouts)) check(r.label);
      for (const step of tour.steps) {
        const params = { ...scene.defaults, ...step.params };
        const variants = [params, ...(step.controls ?? []).flatMap((c) => (c.kind === "choice" ? c.options.map((o) => ({ ...params, [c.id]: o.value })) : [{ ...params, [c.id]: c.min }, { ...params, [c.id]: c.max }]))];
        for (const p of variants)
          for (const t of [0, 0.3, 1, 2.5, 5, 9]) {
            for (const prim of scene.frame(cueTime(t, scene.cues[step.cue]), p, step.cue).prims) {
              if (prim.k === "label") check(prim.text);
              if ((prim.k === "arrow" || prim.k === "bar") && prim.label) check(prim.label);
              if (prim.k === "plot") [prim.xLabel, prim.yLabel, ...prim.series.map((x) => x.label ?? "")].forEach(check);
            }
          }
      }
    }
    expect([...missing]).toEqual([]);
  });
});

describe("label translator", () => {
  const tl = makeTranslator({ weight: "peso", "spring pull": "tirón del resorte", spring: "resorte", "Wood on wood": "Madera sobre madera" });
  it("replaces whole phrases, longest first, and keeps numbers and units", () => {
    expect(tl("weight 2.0 N")).toBe("peso 2.0 N");
    expect(tl("spring pull 1.0 N")).toBe("tirón del resorte 1.0 N");
    expect(tl("Wood on wood")).toBe("Madera sobre madera");
    expect(tl("weightless")).toBe("weightless"); // whole words only
    expect(tl("")).toBe("");
  });
  it("covers every language", () => {
    expect(Object.keys(LABELS).sort()).toEqual([...LANGS].sort());
  });
});

describe("numbers inside right-to-left labels", () => {
  const LRI = "\u2066";
  const PDI = "\u2069";
  it("wraps each number with its unit as one left-to-right island", () => {
    expect(isolateNumbers("0.1 kg")).toBe(`${LRI}0.1 kg${PDI}`);
    expect(isolateNumbers("0.5 m ڈوری")).toBe(`${LRI}0.5 m${PDI} ڈوری`);
    expect(isolateNumbers("کھنچاؤ 6 N")).toBe(`کھنچاؤ ${LRI}6 N${PDI}`);
    expect(isolateNumbers("2.0 m/s، 12 m²")).toBe(`${LRI}2.0 m/s${PDI}، ${LRI}12 m²${PDI}`);
    // A unit letter that starts a word stays with the word, and the number is wrapped alone.
    expect(isolateNumbers("5 کمیت")).toBe(`${LRI}5${PDI} کمیت`);
    expect(isolateNumbers("4 mass")).toBe(`${LRI}4${PDI} mass`);
  });
  it("reads a label's direction from its first letter outside the numbers", () => {
    expect(textDir(isolateNumbers("0.5 m ڈوری"))).toBe("rtl");
    expect(textDir(isolateNumbers("0.1 kg"))).toBe("ltr");
    expect(textDir("weight 2.0 N")).toBe("ltr");
    expect(textDir("")).toBe("ltr");
  });
  it("is used by a right-to-left translator only", () => {
    const labels = { string: "ڈوری" };
    expect(makeTranslator(labels, { isolate: true })("0.5 m string")).toBe(`${LRI}0.5 m${PDI} ڈوری`);
    expect(makeTranslator(labels)("0.5 m string")).toBe("0.5 m ڈوری");
  });
  it("is applied to Urdu lesson text but not to formulas or Spanish", () => {
    const pendulum = TOURS.find((t) => t.id === "simple-pendulum")!;
    const ur = tourIn(pendulum, "ur").tour;
    const length = ur.steps.find((s) => s.id === "length")!;
    expect(length.beats[0].text).toContain(`${LRI}0.5 m${PDI}`);
    for (const s of ur.steps) if (s.law) expect(s.law.latex).not.toMatch(/[\u2066-\u2069]/);
    const es = tourIn(pendulum, "es").tour;
    expect(JSON.stringify(es)).not.toMatch(/[\u2066-\u2069]/);
  });
});
