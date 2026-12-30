/**
 * Lessons saved for offline open and play with no connection. Each test gets
 * a fresh browser context, so its service worker and saved copies start empty.
 */
import { expect, test, type Page } from "@playwright/test";
import { TOURS } from "../content/tours";

async function saveLessons(page: Page) {
  await page.goto("/learn");
  const card = page.getByTestId("offline-card");
  await expect(card).toBeVisible();
  await card.getByRole("button", { name: "Save lessons for offline" }).click();
  await expect(card.getByText(/Saved on this device/)).toBeVisible({ timeout: 90_000 });
  await expect(card.getByRole("button", { name: "Remove saved lessons" })).toBeVisible();
}

test("saved lessons open and play offline, including links between them", async ({ page, context }) => {
  test.setTimeout(150_000);
  await saveLessons(page);
  await context.setOffline(true);

  const springs = TOURS.find((t) => t.id === "springs-and-stretching")!;
  await page.goto(`/learn/${springs.slug}?step=graph`);
  await expect(page.getByRole("heading", { level: 1, name: springs.title })).toBeVisible();
  await expect(page.locator("main")).toHaveAttribute("data-step", "graph");
  await expect(page.getByText("You're offline. Saved lessons still work.")).toBeVisible();
  // The lesson still works: next step, and the scene draws.
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.locator("main")).toHaveAttribute("data-step", springs.steps[springs.steps.findIndex((s) => s.id === "graph") + 1].id);
  await expect(page.locator("canvas").first()).toBeVisible();

  // A link to another lesson loads its saved copy (Next.js falls back to a full page load).
  await page.goto("/learn");
  await page.getByRole("link", { name: /The simple pendulum/ }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "The simple pendulum" })).toBeVisible();
});

test("a page that isn't saved shows the offline page, and removing the saved copies works", async ({ page, context }) => {
  test.setTimeout(150_000);
  await saveLessons(page);
  await context.setOffline(true);
  // The advanced experiments are not part of the saved set.
  await page.goto("/lesson/projectile-motion");
  await expect(page.getByRole("heading", { level: 1, name: "You're offline" })).toBeVisible();
  await expect(page.getByRole("link", { name: /What is a force/ })).toBeVisible();

  await context.setOffline(false);
  await page.goto("/learn");
  await page.getByTestId("offline-card").getByRole("button", { name: "Remove saved lessons" }).click();
  await expect(page.getByRole("button", { name: "Save lessons for offline" })).toBeVisible();
  // The saved copies are gone; only the offline page stays. (A deployed site's pages can still
  // come from the browser's own short-lived cache, so this checks the stored copies directly.)
  const left = await page.evaluate(async () => (await caches.keys()).filter((n) => n.startsWith("nodal-")));
  expect(left).toEqual(["nodal-shell-v1"]);
});
