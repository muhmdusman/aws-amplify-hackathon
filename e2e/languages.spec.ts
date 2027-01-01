/** Lessons in other languages: Urdu (right to left) and Spanish. */
import { expect, test, type Page } from "@playwright/test";
import { TOUR_TEXT } from "../content/i18n";
import { TOURS } from "../content/tours";

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  return errors;
}

// A lesson whose try step shows a net force reading.
const first = TOURS.find((t) => t.id === "what-is-a-force")!;

test("Urdu lesson: right to left, Urdu words and labels, and every step works", async ({ page }) => {
  const errors = watchErrors(page);
  const ur = TOUR_TEXT.ur[first.id];
  await page.goto(`/ur/learn/${first.slug}`);
  await expect(page.locator("html")).toHaveAttribute("lang", "ur");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { level: 1, name: ur.title })).toBeVisible();
  await expect(page.getByText(ur.steps.what.beats![0])).toBeVisible();
  await expect(page.getByRole("button", { name: "آگے" })).toBeVisible();
  // Step through to the end: each step's Urdu title shows.
  for (const step of first.steps.slice(1)) {
    await page.getByTestId("next-step").or(page.getByRole("link", { name: "اگلا سبق" })).first().click();
    await expect(page.locator("main")).toHaveAttribute("data-step", step.id);
    await expect(page.getByRole("heading", { level: 2, name: ur.steps[step.id].title! })).toBeVisible();
    if (step.id === "try") break;
  }
  // Readings are labelled in Urdu.
  await expect(page.getByTestId("readouts")).toContainText("کل قوت");
  expect(errors).toEqual([]);
});

test("Spanish lessons list: translated cards link to Spanish, the others say they are in English", async ({ page }) => {
  await page.goto("/es/learn");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByRole("heading", { level: 1, name: "Todas las lecciones" })).toBeVisible();
  const es = TOUR_TEXT.es[first.id];
  await expect(page.getByRole("link", { name: new RegExp(es.title.replace(/[?¿]/g, ".")) }).first()).toHaveAttribute("href", `/es/learn/${first.slug}`);
  const untranslated = TOURS.find((t) => !TOUR_TEXT.es[t.id]);
  if (untranslated) {
    const card = page.getByRole("link", { name: new RegExp(untranslated.title.replace(/[()?']/g, ".")) }).first();
    await expect(card).toHaveAttribute("href", `/learn/${untranslated.slug}`);
    await expect(card).toContainText("Por ahora en inglés");
  }
});

test("the language menu switches to the same page in another language and back", async ({ page }) => {
  await page.goto(`/learn/${first.slug}`);
  await page.getByTestId("language-button").click();
  await page.getByRole("link", { name: /اردو/ }).click();
  await expect(page).toHaveURL(new RegExp(`/ur/learn/${first.slug}$`));
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.getByTestId("language-button").click();
  await page.getByRole("link", { name: /English/ }).click();
  await expect(page).toHaveURL(new RegExp(`/learn/${first.slug}$`));
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("Urdu home page is right to left, with Urdu headings", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/ur");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { level: 1, name: "سائنس کو کام کرتے دیکھ کر سمجھیں" })).toBeVisible();
  await expect(page.getByRole("link", { name: "نیوٹن کے قوانین سے شروع کریں" })).toBeVisible();
  expect(errors).toEqual([]);
});
