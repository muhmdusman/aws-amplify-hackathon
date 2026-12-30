import { expect, test, type Page } from "@playwright/test";
import { LESSONS } from "../src/lessons/registry";

/** Settings each challenge hint promises will work (also unit-tested in Vitest). */
const SOLVED: Record<string, Record<string, number>> = {
  "limits-dt": { dt: 0.0015, method: 0 },
  "projectile-motion": { theta: 40, v: 18.7, k: 0.1 },
  "derivative-secant": { h: 0.01, x: 1.2 },
  "integration-disks": { n: 16, rule: 1 },
  "break-it-sandbox": { dt: 0.08, method: 2, c: 0.1 },
};

function fragment(lessonId: string, params: Record<string, number>, note?: string) {
  const json = JSON.stringify({ v: 1, lessonId, params, ...(note ? { note } : {}) });
  return Buffer.from(json, "utf8").toString("base64").replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  return errors;
}

/** The lesson panel, which is the only place the steps render. */
const panel = (page: Page) => page.locator("#lesson-panel");

for (const lesson of LESSONS) {
  test.describe(lesson.id, () => {
    test("walks all six stages", async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(`/lesson/${lesson.slug}`);
      const p = panel(page);

      // 1 Hook
      await expect(p.getByRole("heading", { name: lesson.hook.question })).toBeVisible();
      await p.getByRole("button", { name: "Make a prediction" }).click();

      // 2 Predict: later steps stay locked until a prediction is locked in.
      await expect(page.getByRole("button", { name: /Play/ })).toBeDisabled();
      await p.getByRole("radio", { name: lesson.predict.options[0].text }).click();
      await p.getByRole("button", { name: "Lock in my prediction" }).click();
      await expect(p.getByText(lesson.predict.revealExplanation)).toBeVisible();
      await p.getByRole("button", { name: "Now try it yourself" }).click();

      // 3 Play: a range slider changes a live readout.
      const slider = p.locator('input[type="range"]').first();
      await expect(slider).toBeVisible();
      const readout = p.locator("dl dd").first();
      const before = await readout.textContent();
      await slider.focus();
      for (let i = 0; i < 8; i++) await page.keyboard.press(i % 2 ? "PageDown" : "ArrowLeft");
      await page.keyboard.press("Home");
      await expect(readout).not.toHaveText(before ?? "");
      await p.getByRole("button", { name: "See the maths" }).click();

      // 4 Explain: a symbol inside the formula is itself a slider.
      const symbol = p.locator('.eq [data-bind][role="slider"]').first();
      await expect(symbol).toBeVisible();
      const v0 = await symbol.getAttribute("aria-valuenow");
      await symbol.focus();
      await page.keyboard.press("End");
      await expect(symbol).not.toHaveAttribute("aria-valuenow", v0 ?? "");
      await p.getByRole("button", { name: "Take the challenge" }).click();

      // 5 Challenge starts unsolved and offers a hint.
      await expect(p.getByTestId("challenge-status")).toHaveAttribute("data-status", "idle");
      await p.getByRole("button", { name: "Show a hint" }).click();
      await expect(p.getByText(lesson.challenge.hints[0])).toBeVisible();
      await page.getByRole("button", { name: /Check$/ }).click();

      // 6 Check: a wrong answer explains the misconception, then the right one passes.
      for (const q of lesson.check) {
        const wrong = q.options.find((o) => o.id !== q.correctId)!;
        await p.getByRole("radio", { name: wrong.text, exact: true }).click();
        await p.getByRole("button", { name: "Check answer" }).click();
        await expect(p.getByText(q.misconceptionFeedback[wrong.id])).toBeVisible();
        if (q.sceneHighlight) {
          await p.getByRole("button", { name: "Show me in the scene" }).click();
          await expect(page.getByText(q.sceneHighlight.note)).toBeVisible();
        }
        await p.getByRole("radio", { name: q.options.find((o) => o.id === q.correctId)!.text, exact: true }).click();
        await p.getByRole("button", { name: "Check answer" }).click();
        await p.getByRole("button", { name: /Next question|Finish lesson/ }).click();
      }
      await expect(p.getByRole("heading", { name: "Lesson complete" })).toBeVisible();
      expect(errors).toEqual([]);
    });

    test("shared link restores exact settings and the challenge can be solved", async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(`/c/local#${fragment(lesson.id, SOLVED[lesson.id], "Try this one")}`);
      await expect(panel(page).getByText("Can you solve it?", { exact: true })).toBeVisible();
      await expect(panel(page).getByText("Try this one")).toBeVisible();
      await expect(panel(page).getByTestId("challenge-status")).toHaveAttribute("data-status", "done", { timeout: 5000 });
      await expect(panel(page).getByText(lesson.challenge.winMessage)).toBeVisible();
      expect(errors).toEqual([]);
    });

    test("2D fallback works without WebGL", async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(`/lesson/${lesson.slug}?webgl=0`);
      await expect(page.getByTestId("scene-2d")).toBeVisible();
      await expect(page.locator("canvas")).toHaveCount(1);
      await expect(page.getByText(/2D view/)).toBeVisible();
      expect(errors).toEqual([]);
    });
  });
}

test("tampered share link is rejected", async ({ page }) => {
  await page.goto(`/c/local#${fragment("break-it-sandbox", { dt: 99 })}`);
  await expect(page.getByText("This challenge link is broken or has expired.")).toBeVisible();
});

test("mobile sheet stays within 35% of the viewport", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile");
  await page.goto("/lesson/projectile-motion");
  const box = await page.locator('aside[aria-label="Lesson steps panel"]').boundingBox();
  expect(box!.height).toBeLessThanOrEqual(844 * 0.35 + 1);
});

test("reduced motion renders cleanly", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto("/lesson/limits-dt");
  await expect(page.locator("canvas")).toBeVisible();
  expect(errors).toEqual([]);
  await ctx.close();
});

for (const path of ["/", "/learn", "/search", "/dashboard", "/about"]) {
  test(`page ${path} loads without errors and no three.js on catalog pages`, async ({ page }) => {
    test.setTimeout(30_000);
    const errors = watchErrors(page);
    const scripts: string[] = [];
    page.on("response", async (r) => {
      if (r.request().resourceType() === "script") scripts.push(await r.text().catch(() => ""));
    });
    await page.goto(path);
    await expect(page.locator("main#main")).toBeVisible();
    await page.waitForLoadState("networkidle").catch(() => {});
    if (path !== "/") expect(scripts.some((s) => s.includes("WebGLRenderer"))).toBe(false);
    expect(errors).toEqual([]);
  });
}
