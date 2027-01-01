import { expect, test, type Page } from "@playwright/test";
import { TOURS } from "../content/tours";
import { UNIT_LIST } from "../src/lessons/catalog";

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  return errors;
}

const panel = (page: Page) => page.locator("#tour-panel");

for (const tour of TOURS) {
  test.describe(`tour ${tour.id}`, () => {
    test("walks every step forward and back", async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(`/learn/${tour.slug}`);
      await expect(page.getByRole("heading", { level: 1, name: tour.title })).toBeVisible();
      for (let i = 0; i < tour.steps.length; i++) {
        const step = tour.steps[i];
        await expect(page.locator("main")).toHaveAttribute("data-step", step.id);
        await expect(page.getByTestId("step-counter")).toHaveText(`Step ${i + 1} of ${tour.steps.length}`);
        await expect(panel(page).getByRole("heading", { level: 2, name: step.title })).toBeVisible();
        await expect(panel(page).getByText(step.beats[0].text, { exact: true })).toBeVisible();
        if (step.law) await expect(panel(page).getByRole("math")).toBeVisible();
        if (step.takeaways) for (const k of step.takeaways) await expect(panel(page).getByText(k)).toBeVisible();
        if (i < tour.steps.length - 1) await page.getByRole("button", { name: "Next", exact: true }).click();
      }
      await page.getByRole("button", { name: "Back", exact: true }).click();
      await expect(page.locator("main")).toHaveAttribute("data-step", tour.steps.at(-2)!.id);
      expect(errors).toEqual([]);
    });

    test("try step: controls change the readings", async ({ page }) => {
      const errors = watchErrors(page);
      const i = tour.steps.findIndex((s) => s.section === "try");
      const step = tour.steps[i];
      await page.goto(`/learn/${tour.slug}`);
      await page.getByRole("button", { name: new RegExp(`^Step ${i + 1}:`) }).click();
      await expect(panel(page).getByTestId("suggestion")).toContainText(step.suggestion!);
      const readings = panel(page).getByTestId("readouts");
      await expect(readings).not.toContainText("…");
      const before = await readings.textContent();
      const c = step.controls![0];
      if (c.kind === "range") {
        const slider = panel(page).locator('input[type="range"]').first();
        await slider.focus();
        // Move to whichever end the slider isn't at already.
        await page.keyboard.press(Number(await slider.inputValue()) >= c.max ? "Home" : "End");
      } else {
        await panel(page).getByRole("radio", { name: c.options.at(-1)!.label }).click();
      }
      await expect(readings).not.toHaveText(before ?? "", { timeout: 5000 });
      expect(errors).toEqual([]);
    });
  });
}

test("keyboard: arrows move between steps, Space pauses", async ({ page }) => {
  await page.goto("/learn/simple-pendulum");
  await page.locator("body").press("ArrowRight");
  await expect(page.locator("main")).toHaveAttribute("data-step", "see");
  await page.locator("body").press("ArrowLeft");
  await expect(page.locator("main")).toHaveAttribute("data-step", "what");
  await page.locator("body").press("Space");
  await expect(page.getByRole("button", { name: "Play", exact: true })).toBeVisible();
});

test("speed and replay controls work", async ({ page }, info) => {
  await page.goto("/learn/newtons-second-law");
  if (info.project.name === "mobile") {
    // Phones have one speed button that steps 1× → ½× → ¼×.
    const speed = page.getByRole("button", { name: /^Speed/ });
    await speed.click();
    await speed.click();
    await expect(speed).toHaveText("¼×");
  } else {
    await page.getByRole("radio", { name: "¼×" }).click();
    await expect(page.getByRole("radio", { name: "¼×" })).toHaveAttribute("aria-checked", "true");
  }
  await page.getByRole("button", { name: "Replay" }).click();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
});

test("law step: choosing a symbol lights it up", async ({ page }) => {
  const t = TOURS.find((x) => x.id === "newtons-second-law")!;
  const i = t.steps.findIndex((s) => s.law);
  await page.goto(`/learn/${t.slug}`);
  await page.getByRole("button", { name: new RegExp(`^Step ${i + 1}:`) }).click();
  const sym = panel(page).getByRole("button", { name: /Mass/ });
  await sym.click();
  await expect(sym).toHaveAttribute("aria-pressed", "true");
  await expect(panel(page).locator(".law-eq .sym-active")).toHaveCount(1);
});

test("recap quiz explains the answer", async ({ page }) => {
  const t = TOURS.find((x) => x.id === "simple-pendulum")!;
  await page.goto(`/learn/${t.slug}`);
  await page.getByRole("button", { name: new RegExp(`^Step ${t.steps.length}:`) }).click();
  const q = t.steps.at(-1)!.quiz!;
  await panel(page).getByRole("radio", { name: q.options.find((o) => o.id === q.correctId)!.text }).click();
  await expect(panel(page).getByText(q.why)).toBeVisible();
  // The recap lists the lesson's simplifications and links its sources.
  await panel(page).getByText("Sources and simplifications").click();
  await expect(panel(page).getByText(t.simplifications[0])).toBeVisible();
  await expect(panel(page).getByRole("link", { name: t.sources[0].title })).toHaveAttribute("href", t.sources[0].url);
});

test("try challenges tick off when their target is reached, and stay done", async ({ page }) => {
  const t = TOURS.find((x) => x.id === "friction")!;
  const i = t.steps.findIndex((s) => s.section === "try");
  await page.goto(`/learn/${t.slug}`);
  await page.getByRole("button", { name: new RegExp(`^Step ${i + 1}:`) }).click();
  const goals = panel(page).getByTestId("challenges");
  await expect(goals).toContainText("0 of 2 done");
  await panel(page).getByRole("radio", { name: "Ice" }).click();
  await panel(page).getByRole("slider", { name: /Box mass/ }).fill("1");
  await expect(goals.locator("li").first()).toHaveAttribute("data-done", "true");
  await expect(goals).toContainText("1 of 2 done");
  // Saved in this browser: still done after a reload.
  await page.reload();
  await page.getByRole("button", { name: new RegExp(`^Step ${i + 1}:`) }).click();
  await expect(panel(page).getByTestId("challenges")).toContainText("1 of 2 done");
});

test("a link can open one step, and the address follows the step", async ({ page }) => {
  await page.goto("/learn/friction?step=graph");
  await expect(page.locator("main")).toHaveAttribute("data-step", "graph");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page).toHaveURL(/\/learn\/friction\?step=surfaces$/);
  await page.getByRole("button", { name: /^Step 1:/ }).click();
  await expect(page).toHaveURL(/\/learn\/friction$/);
});

test("copy link and read aloud buttons work, and read aloud is remembered", async ({ page, context }, info) => {
  test.skip(info.project.name !== "desktop", "clipboard permission is granted on desktop Chromium only");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/learn/newtons-second-law?step=acceleration");
  await panel(page).getByRole("button", { name: /Copy a link to this step/ }).click();
  await expect(panel(page).getByText("Copied", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/learn\/newtons-second-law\?step=acceleration$/);
  const read = panel(page).getByRole("button", { name: "Read aloud" });
  await read.click();
  await expect(read).toHaveAttribute("aria-pressed", "true");
  // The animation keeps going even if this browser has no voice to read with.
  await expect(panel(page).locator("li [aria-current=true]")).not.toHaveText(/Acceleration is how much/, { timeout: 15_000 });
  await page.reload();
  await expect(panel(page).getByRole("button", { name: "Read aloud" })).toHaveAttribute("aria-pressed", "true");
});

test("read aloud explains the picture and every card, lighting up what it is reading", async ({ page }) => {
  // A stand-in voice: records each line and "finishes" it after 0.7 s.
  await page.addInitScript(() => {
    const said: string[] = [];
    (window as unknown as { __said: string[] }).__said = said;
    class FakeUtterance {
      text: string;
      lang = "";
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }
    let timer = 0;
    const synth = {
      speak(u: FakeUtterance) {
        said.push(u.text);
        // The picture's description takes longer, so the test can see its caption.
        timer = window.setTimeout(() => u.onend?.(), u.text.startsWith("In the picture:") ? 2500 : 700);
      },
      cancel() {
        window.clearTimeout(timer);
      },
      pause() {},
      resume() {},
      getVoices: () => [],
    };
    Object.defineProperty(window, "speechSynthesis", { value: synth });
    Object.defineProperty(window, "SpeechSynthesisUtterance", { value: FakeUtterance });
  });
  const t = TOURS.find((x) => x.id === "springs-and-stretching")!;
  const law = t.steps.find((s) => s.id === "law")!;
  await page.goto(`/learn/${t.slug}?step=law`);
  await panel(page).getByRole("button", { name: "Read aloud" }).click();
  // The sentences, then the rule in words and each symbol; the symbol being explained lights up.
  await expect(panel(page).locator(".law-eq .sym-active")).toHaveCount(1, { timeout: 20_000 });
  await expect.poll(() => page.evaluate(() => (window as unknown as { __said: string[] }).__said.join(" ")), { timeout: 30_000 }).toContain(law.law!.symbols[2].name);
  const said = await page.evaluate(() => (window as unknown as { __said: string[] }).__said);
  expect(said[0]).toContain(law.title);
  expect(said.some((x) => x.startsWith("In the picture:"))).toBe(true);
  expect(said.some((x) => x.startsWith("In symbols:") && x.includes(law.law!.spoken.replace(/\.$/, "")))).toBe(true);

  // The first step explains its new word, and shows the picture's description while it is read.
  await page.goto(`/learn/${t.slug}`);
  await expect(panel(page).getByRole("button", { name: "Read aloud" })).toHaveAttribute("aria-pressed", "true"); // remembered
  await expect(page.getByTestId("picture-caption")).toBeVisible({ timeout: 30_000 });
  await expect.poll(() => page.evaluate(() => (window as unknown as { __said: string[] }).__said.join(" ")), { timeout: 30_000 }).toContain(`New word: ${t.steps[0].terms[0].word}`);
});

test("2D fallback without WebGL draws every step", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/learn/newtons-first-law?webgl=0");
  await expect(page.locator("[data-scene-mode]")).toHaveAttribute("data-scene-mode", "2d");
  await expect(page.getByTestId("scene-2d")).toBeVisible();
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByTestId("scene-2d")).toBeVisible();
  expect(errors).toEqual([]);
});

test("the 2D canvas shows first; 3D takes over after the first tap", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/learn/newtons-second-law");
  await expect(page.getByTestId("scene-2d")).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.locator("[data-scene-mode]")).toHaveAttribute("data-scene-mode", "3d", { timeout: 20_000 });
  await expect(page.getByTestId("scene-3d")).toBeVisible();
  expect(errors).toEqual([]);
});

test("diagram steps use the 2D graph", async ({ page }) => {
  const t = TOURS.find((x) => x.id === "simple-pendulum")!;
  const i = t.steps.findIndex((s) => s.stage === "diagram");
  await page.goto(`/learn/${t.slug}`);
  await page.getByRole("button", { name: new RegExp(`^Step ${i + 1}:`) }).click();
  await expect(page.getByTestId("scene-2d")).toBeVisible();
});

test("phone: scene on top, lesson panel below, no overlap", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile");
  await page.goto("/learn/newtons-first-law");
  const scene = await page.getByRole("region", { name: "Animation" }).boundingBox();
  const lesson = await page.getByRole("complementary", { name: "Lesson" }).boundingBox();
  expect(scene!.y + scene!.height).toBeLessThanOrEqual(lesson!.y + 1);
  expect(scene!.height).toBeGreaterThan(250);
});

test("reduced motion: the landing animation starts paused", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Play animation" })).toBeVisible();
  await ctx.close();
});

test("landing: start button, topic path and lesson cards", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Understand science by watching it work" })).toBeVisible();
  await expect(page.getByText(/fully verified|Judge quick-tour|Δt/)).toHaveCount(0);
  await page.getByRole("link", { name: "Start with Newton's laws" }).click();
  await expect(page).toHaveURL(/\/learn\/newtons-first-law$/);
  expect(errors).toEqual([]);
});

test("lessons index: units, filters, search and start path", async ({ page }) => {
  await page.goto("/learn");
  const nn = (id: string) => String(UNIT_LIST.find((u) => u.id === id)!.n).padStart(2, "0");
  for (const u of UNIT_LIST) if (TOURS.some((t) => t.unit === u.id) || u.id === "advanced") await expect(page.getByRole("heading", { level: 2 }).filter({ hasText: String(u.n).padStart(2, "0") })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Start here" })).toBeVisible();
  await page.getByRole("radio", { name: "Grade 12" }).click();
  await expect(page.getByText("lessons match")).toBeVisible();
  // The units without grade 12 lessons disappear; the start-here path always stays.
  await expect(page.getByRole("heading", { level: 2, name: new RegExp(`${nn("forces")}\\s*Forces`) })).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 2, name: new RegExp(`${nn("advanced")}\\s*Advanced experiments`) })).toBeVisible();
  await page.getByRole("radio", { name: "All grades" }).click();
  await page.getByLabel("Find a lesson").fill("pendulum");
  // Lessons are numbered in course order, so the number follows the content.
  const n = TOURS.findIndex((t) => t.id === "simple-pendulum") + 1;
  await expect(page.getByRole("link", { name: new RegExp(`^${n}\\.\\s*The simple pendulum`) })).toBeVisible();
  await expect(page.getByRole("link", { name: /^1\.\s*What is a force/ })).toHaveCount(0);
});

test("old URLs redirect to the lessons index", async ({ page }) => {
  await page.goto("/explore");
  await expect(page).toHaveURL(/\/learn$/);
  await page.goto("/map");
  await expect(page).toHaveURL(/\/learn/);
});
