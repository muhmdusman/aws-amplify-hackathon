/**
 * Prints the coverage table for the README from content/coverage.json.
 * Usage: npm run coverage:table
 * content/coverage.test.ts already fails if coverage.json disagrees with the code.
 */
import coverage from "../content/coverage.json" with { type: "json" };

type Concept = { id: string; title: string; unit: string; grades: string[]; kind: string; status: string };
const concepts = coverage.concepts as Concept[];

const count = (status: string, kind?: string) => concepts.filter((c) => c.status === status && (!kind || c.kind === kind)).length;
const grades = (g: string[]) => (g.length > 1 ? `${g[0]}–${g.at(-1)}` : g[0]);

const lines = [
  "| Status | Guided tours | Advanced experiments | Planned topics |",
  "| --- | --- | --- | --- |",
  `| verified | ${count("verified", "tour")} | ${count("verified", "experiment")} | – |`,
  `| built | ${count("built", "tour")} | ${count("built", "experiment")} | – |`,
  `| planned | – | – | ${count("planned")} |`,
  "",
  "| Lesson | Kind | Grade | Status |",
  "| --- | --- | --- | --- |",
  ...concepts.map((c) => `| ${c.title} | ${c.kind === "tour" ? "guided tour" : c.kind === "experiment" ? "advanced experiment" : "planned"} | ${grades(c.grades)} | ${c.status} |`),
];
console.log(lines.join("\n"));
