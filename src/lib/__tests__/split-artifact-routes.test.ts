import { describe, expect, it } from "vitest";
import { splitArtifactRoutes } from "../../../scripts/split-artifact-routes.mjs";

type Route = { source: string; target: { kind: string; computeName?: string }; methods?: string[] };

const files = [
  "about.html",
  "c/local.segments/c/$d$code/__PAGE__.segment.rsc.html",
  ...Array.from({ length: 40 }, (_, i) => `lesson/l${i}.segments/lesson/$d$slug/__PAGE__.segment.rsc.html`),
  "search.html",
];
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const big: Route = { source: `^/(?:${files.map(esc).join("|")})/?$`, target: { kind: "compute", computeName: "default" } };
const before: Route = { source: "^/a$", target: { kind: "static" }, methods: ["GET"] };
const after: Route = { source: "^/b$", target: { kind: "static" }, methods: ["GET"] };

describe("splitArtifactRoutes", () => {
  const { routes, changed } = splitArtifactRoutes([before, big, after]) as { routes: Route[]; changed: number };

  it("rewrites only the artifact rule and keeps order", () => {
    expect(changed).toBe(1);
    expect(routes[0]).toBe(before);
    expect(routes.at(-1)).toBe(after);
    expect(routes.length).toBeGreaterThan(3);
  });

  it("emits short rules with no escaped dollar", () => {
    for (const r of routes.slice(1, -1)) {
      expect(r.source.length).toBeLessThanOrEqual(200);
      expect(r.source).not.toContain("\\$");
      expect(r.target).toEqual(big.target);
    }
  });

  it("matches exactly the same paths as the original rule", () => {
    const original = new RegExp(big.source);
    const split = routes.slice(1, -1).map((r) => new RegExp(r.source));
    const probes = [...files.map((f) => `/${f}`), ...files.map((f) => `/${f}/`), "/about", "/lesson/l1", "/xabout.html", "/about.htmlx", "/c/local.segments/c/Xd$code/__PAGE__.segment.rsc.html"];
    for (const p of probes) expect(split.some((re) => re.test(p)), p).toBe(original.test(p));
  });

  it("leaves a short, clean rule untouched", () => {
    const small: Route = { source: "^/(?:about\\.html)/?$", target: { kind: "compute", computeName: "default" } };
    expect(splitArtifactRoutes([small]).routes[0]).toBe(small);
  });
});
