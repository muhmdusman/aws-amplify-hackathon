// Post-build workaround for @aws-amplifygen3/adapter-nextjs 1.1.1.
//
// The adapter writes one routing rule that lists every prerendered artifact
// file (about.html, lesson/limits-dt.segments/lesson/$d$slug/__PAGE__...) in a
// single ~1,900-character regex, including escaped `\$` from Next's segment
// file names. The Amplify edge rejected it ("Routing rules contain 1 rule(s)
// the edge would not serve: routingRules.routes[40].path"). This script
// rewrites only those artifact rules, keeping their order and meaning:
//   - splits the alternation into short rules (<= MAX_CHARS each)
//   - writes a literal `$` as `[$]` instead of `\$`
// Remove it once the adapter emits rules the edge accepts.
import fs from "node:fs";
import path from "node:path";

export const MAX_CHARS = 200;
const ARTIFACT = /^\^\/\(\?:(.*)\)\/\?\$$/;

export function splitArtifactRoutes(routes, maxChars = MAX_CHARS) {
  const out = [];
  let changed = 0;
  for (const r of routes) {
    const m = typeof r.source === "string" && r.target?.kind === "compute" && !r.methods ? ARTIFACT.exec(r.source) : null;
    if (!m || (r.source.length <= maxChars && !r.source.includes("\\$"))) {
      out.push(r);
      continue;
    }
    changed++;
    const alts = m[1].split("|").map((a) => a.replaceAll("\\$", "[$]"));
    let chunk = [];
    const flush = () => {
      if (chunk.length) out.push({ ...r, source: `^/(?:${chunk.join("|")})/?$` });
      chunk = [];
    };
    for (const a of alts) {
      if (chunk.length && `^/(?:${[...chunk, a].join("|")})/?$`.length > maxChars) flush();
      chunk.push(a);
    }
    flush();
  }
  return { routes: out, changed };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const file = path.resolve(process.argv[2] ?? ".amplify/deployment-manifest.json");
  if (!fs.existsSync(file)) {
    console.error(`split-artifact-routes: ${file} not found (did the adapter run?)`);
    process.exit(1);
  }
  const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
  const before = manifest.routes.length;
  const { routes, changed } = splitArtifactRoutes(manifest.routes);
  manifest.routes = routes;
  fs.writeFileSync(file, JSON.stringify(manifest, null, 2));
  const longest = Math.max(...routes.map((r) => r.source?.length ?? 0));
  console.log(`split-artifact-routes: rewrote ${changed} rule(s); ${before} -> ${routes.length} routes; longest source ${longest} chars`);
}
