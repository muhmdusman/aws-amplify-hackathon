#!/usr/bin/env bash
# Mobile Lighthouse, 3 runs per page; keeps the median run (by performance score)
# as docs/evidence/lighthouse/<name>.json and prints a Markdown table row.
# Usage: CHROME_PATH=/path/to/chrome scripts/lighthouse-median.sh http://localhost:3100 name:/path [name:/path ...]
set -euo pipefail
base="$1"; shift
out="docs/evidence/lighthouse"
tmp="$(mktemp -d)"
mkdir -p "$out"
for pair in "$@"; do
  name="${pair%%:*}"; path="${pair#*:}"
  for k in 1 2 3; do
    prof="$(mktemp -d)"
    npx -y lighthouse@12 "$base$path" --quiet --form-factor=mobile --output=json --output-path="$tmp/$name-$k.json" \
      --chrome-flags="--headless=new --no-sandbox --disable-crash-reporter --no-crashpad --user-data-dir=$prof --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader" >/dev/null 2>&1 || true
    rm -rf "$prof"
  done
  node -e '
    const fs = require("fs");
    const [tmp, name, out, path] = process.argv.slice(1);
    const runs = [1, 2, 3].map((k) => `${tmp}/${name}-${k}.json`).filter((f) => fs.existsSync(f)).map((f) => ({ f, r: JSON.parse(fs.readFileSync(f, "utf8")) }));
    if (!runs.length) { console.log(`| ${path} | no result |`); process.exit(0); }
    runs.sort((a, b) => a.r.categories.performance.score - b.r.categories.performance.score);
    const m = runs[Math.floor((runs.length - 1) / 2)];
    fs.copyFileSync(m.f, `${out}/${name}.json`);
    const c = m.r.categories, a = m.r.audits, s = (k) => Math.round(c[k].score * 100);
    const perf = runs.map((x) => Math.round(x.r.categories.performance.score * 100)).join(", ");
    console.log(`| ${path} | ${s("performance")} (runs: ${perf}) | ${s("accessibility")} | ${s("best-practices")} | ${s("seo")} | ${a["largest-contentful-paint"].displayValue} | ${a["total-blocking-time"].displayValue} | ${a["cumulative-layout-shift"].displayValue} |`);
  ' "$tmp" "$name" "$out" "$path"
done
rm -rf "$tmp"
