import { describe, expect, it } from "vitest";
import coverage from "./coverage.json";
import { TOURS } from "./tours";
import { LESSONS } from "@/lessons/registry";

const ids = new Set(coverage.concepts.map((c) => c.id));

describe("coverage.json is honest", () => {
  it("has unique ids", () => {
    expect(ids.size).toBe(coverage.concepts.length);
  });

  it("lists every guided tour with its real status", () => {
    for (const t of TOURS) {
      const c = coverage.concepts.find((x) => x.lessonId === t.id);
      expect(c, t.id).toBeDefined();
      expect(c!.kind).toBe("tour");
      expect(c!.status).toBe(t.status);
    }
  });

  it("lists every advanced experiment with its real status", () => {
    for (const l of LESSONS) {
      const c = coverage.concepts.find((x) => x.lessonId === l.id);
      expect(c, l.id).toBeDefined();
      expect(c!.kind).toBe("experiment");
      expect(c!.status).toBe(l.status);
    }
  });

  it("never claims built or verified without a real lesson", () => {
    const real = new Set([...TOURS.map((t) => t.id), ...LESSONS.map((l) => l.id)]);
    for (const c of coverage.concepts) {
      if (c.status !== "planned") expect(real.has(c.lessonId ?? ""), c.id).toBe(true);
      else expect(c.lessonId, c.id).toBeUndefined();
    }
  });

  it("makes no syllabus claims", () => {
    expect(JSON.stringify(coverage)).not.toMatch(/curriculum|NCP|SLO|FBISE/i);
  });
});
