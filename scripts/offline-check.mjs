/**
 * Checks "Save lessons for offline" on a running site:
 *   node scripts/offline-check.mjs http://localhost:3100
 *   node scripts/offline-check.mjs https://pr-4-ls3e--nodal.amplify.app
 * Saves the lessons, then goes offline and opens every saved tour: each must
 * load, draw its scene in 3D after a tap, and step forward. Prints what was
 * stored and exits with 1 if anything failed.
 */
import { chromium } from "playwright";

const base = (process.argv[2] ?? "http://localhost:3100").replace(/\/$/, "");
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const problems = [];
page.on("pageerror", (e) => problems.push(`page error: ${e}`));

await page.goto(`${base}/learn`);
const t0 = Date.now();
await page.getByRole("button", { name: "Save lessons for offline" }).click();
await page.getByText(/Saved on this device/).waitFor({ timeout: 180_000 });
const stored = await page.evaluate(async () => {
  const caches_ = {};
  for (const n of await caches.keys()) caches_[n] = (await (await caches.open(n)).keys()).length;
  const meta = await (await (await caches.open("nodal-meta")).match("/__nodal/meta")).json();
  return { caches: caches_, meta, usage: (await navigator.storage.estimate()).usage };
});
console.log(`saved in ${((Date.now() - t0) / 1000).toFixed(1)} s, build ${stored.meta.build}, ${stored.meta.pages.length} pages, about ${(stored.usage / 1e6).toFixed(1)} MB`);
console.log("caches:", JSON.stringify(stored.caches));

await context.setOffline(true);
for (const path of stored.meta.pages.filter((p) => p.startsWith("/learn/"))) {
  await page.goto(base + path);
  const step0 = await page.locator("main").getAttribute("data-step");
  await page.mouse.click(200, 300); // a tap starts the 3D view
  await page.locator('[data-scene-mode="3d"], [data-scene-mode="diagram"]').first().waitFor({ timeout: 15_000 }).catch(() => problems.push(`${path}: no 3D view offline`));
  await page.getByRole("button", { name: "Next", exact: true }).click();
  const step1 = await page.locator("main").getAttribute("data-step");
  if (!step0 || step0 === step1) problems.push(`${path}: Next did not move on offline`);
  console.log(`${path}: ${await page.locator("[data-scene-mode]").first().getAttribute("data-scene-mode")}, ${step0} → ${step1}`);
}
await page.goto(`${base}/lesson/projectile-motion`);
if (!(await page.getByRole("heading", { name: "You're offline" }).isVisible())) problems.push("an unsaved page did not show the offline page");

await browser.close();
console.log(problems.length ? `problems:\n- ${problems.join("\n- ")}` : "problems: 0");
process.exit(problems.length ? 1 : 0);
