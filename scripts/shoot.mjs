// Visual QA: screenshot pages at desktop and mobile, light and dark, and
// record console errors. Usage: node scripts/shoot.mjs [baseUrl] [outDir] [paths...] [--full]
// --full captures the whole page (names end in -full) instead of the first screen.
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const base = process.argv[2] ?? "http://localhost:3100";
const out = process.argv[3] ?? "docs/evidence/screens";
const full = process.argv.includes("--full");
const rest = process.argv.slice(4).filter((a) => a !== "--full");
const paths = rest.length ? rest : ["/", "/lesson/limits-dt"];
const VIEWPORTS = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };

fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const report = [];
for (const [vp, size] of Object.entries(VIEWPORTS)) {
  for (const theme of ["light", "dark"]) {
    const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, colorScheme: theme, isMobile: vp === "mobile", hasTouch: vp === "mobile" });
    for (const p of paths) {
      const page = await ctx.newPage();
      const errors = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      page.on("pageerror", (e) => errors.push(String(e)));
      page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
      await page.goto(base + p, { waitUntil: "load" });
      await page.waitForTimeout(1500);
      const name = `${p === "/" ? "home" : p.replace(/^\//, "").replaceAll("/", "_").replaceAll("?", "_")}-${vp}-${theme}${full ? "-full" : ""}.png`;
      await page.screenshot({ path: path.join(out, name), fullPage: full });
      report.push({ page: p, vp, theme, errors });
      await page.close();
    }
    await ctx.close();
  }
}
await browser.close();
console.log(JSON.stringify(report.filter((r) => r.errors.length), null, 1));
console.log(`shots: ${report.length}, with errors: ${report.filter((r) => r.errors.length).length}`);
