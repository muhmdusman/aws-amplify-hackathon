// Measure animation frame rate and stage-time progress for every step of a tour.
// Usage: node scripts/measure-fps.mjs <baseUrl> <slug> [--mobile] [--webgl=0]
import { chromium } from "@playwright/test";

const args = process.argv.slice(2);
const base = args[0] ?? "http://localhost:3100";
const slug = args[1];
const mobile = args.includes("--mobile");
const query = args.includes("--webgl=0") ? "?webgl=0" : "";
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const ctx = await browser.newContext({ viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: mobile, hasTouch: mobile });
const page = await ctx.newPage();
await page.goto(`${base}/learn/${slug}${query}`, { waitUntil: "load" });
const counter = page.getByTestId("step-counter");
await counter.waitFor();
const total = Number((await counter.textContent()).match(/of (\d+)/)[1]);
// three.js loads after the first key press or tap.
if (!query) {
  await page.keyboard.press("Shift");
  await page.waitForSelector('[data-scene-mode="3d"]', { timeout: 20000 });
}
await page.waitForTimeout(1500);
for (let i = 1; i <= total; i++) {
  const step = await page.locator("main[data-step]").getAttribute("data-step");
  const mode = await page.locator("[data-scene-mode]").first().getAttribute("data-scene-mode");
  const fps = await page.evaluate(
    () =>
      new Promise((resolve) => {
        let n = 0;
        let worst = 0;
        let prev = performance.now();
        const t0 = prev;
        const loop = (now) => {
          n++;
          worst = Math.max(worst, now - prev);
          prev = now;
          if (now - t0 < 2000) requestAnimationFrame(loop);
          else resolve({ fps: (n * 1000) / (now - t0), worst });
        };
        requestAnimationFrame(loop);
      }),
  );
  console.log(`${String(i).padStart(2)} ${step.padEnd(16)} ${mode.padEnd(8)} ${fps.fps.toFixed(1).padStart(5)} fps  worst frame ${fps.worst.toFixed(0)} ms`);
  if (i < total) {
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await page.waitForTimeout(400);
  }
}
await browser.close();
