// Walk every step of each guided tour and screenshot it (JPEG), desktop and phone.
// Usage: node scripts/shoot-tours.mjs <baseUrl> <outDir> [slug...] [--webgl=0] [--theme=dark]
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const base = args[0] ?? "http://localhost:3100";
const out = args[1] ?? "docs/evidence/tours";
const flags = new Set(args.filter((a) => a.startsWith("--")));
const slugs = args.slice(2).filter((a) => !a.startsWith("--"));
const query = flags.has("--webgl=0") ? "?webgl=0" : "";
const theme = flags.has("--theme=dark") ? "dark" : "light";
const VPS = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const settle = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        let good = 0;
        let prev = performance.now();
        const start = prev;
        const loop = (now) => {
          good = now - prev < 50 ? good + 1 : 0;
          prev = now;
          if (good >= 10 || now - start > 4000) resolve();
          else requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      }),
  );
const problems = [];
let shots = 0;
for (const slug of slugs) {
  for (const [vp, size] of Object.entries(VPS)) {
    const ctx = await browser.newContext({ viewport: size, colorScheme: theme, isMobile: vp === "mobile", hasTouch: vp === "mobile" });
    const page = await ctx.newPage();
    page.on("console", (m) => m.type() === "error" && problems.push(`${slug} ${vp}: ${m.text()}`));
    page.on("pageerror", (e) => problems.push(`${slug} ${vp}: ${e}`));
    await page.goto(`${base}/learn/${slug}${query}`, { waitUntil: "load" });
    const dir = path.join(out, slug);
    fs.mkdirSync(dir, { recursive: true });
    const counter = page.getByTestId("step-counter");
    await counter.waitFor();
    // Tour pages load three.js after the first key press or tap: press a harmless key.
    if (!query) {
      await page.keyboard.press("Shift");
      await page.waitForSelector('[data-scene-mode="3d"]', { timeout: 20000 }).catch(() => problems.push(`${slug} ${vp}: 3D did not start`));
    }
    const total = Number((await counter.textContent()).match(/of (\d+)/)[1]);
    for (let i = 1; i <= total; i++) {
      // Software WebGL can stall for a moment when a step mounts new objects, and the
      // stage clock skips stalls; wait for smooth frames so every shot shows the same moment.
      await settle(page);
      await page.waitForTimeout(i === 1 ? 2600 : 2200);
      const step = await page.locator("main[data-step]").getAttribute("data-step");
      await page.screenshot({ path: path.join(dir, `${String(i).padStart(2, "0")}-${step}-${vp}${query ? "-2d" : ""}${theme === "dark" ? "-dark" : ""}.jpg`), type: "jpeg", quality: 62 });
      shots++;
      if (i < total) await page.getByRole("button", { name: "Next", exact: true }).click();
    }
    await ctx.close();
  }
}
await browser.close();
console.log(`shots: ${shots}; problems: ${problems.length}`);
for (const p of problems.slice(0, 20)) console.log(p);
