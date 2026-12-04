import { test, expect } from "./fixtures";

/**
 * Smoke — the key pages load and show what they are for.
 * Real Next.js server, no internal mocks; only city search is stubbed
 * (see fixtures.ts).
 */

test.describe("Accueil", () => {
  test("la promesse, le formulaire et la roue sont au premier écran", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/portrait psychologique/);
    await expect(page.locator("#accueil-prenom")).toBeVisible();
    await expect(page.locator("figcaption")).toBeVisible();
  });
});

test.describe("Signes du zodiaque", () => {
  test("la page index liste les 12 signes et navigue vers un signe", async ({ page }) => {
    await page.goto("/signe");
    await expect(page.getByRole("heading", { name: "Les 12 signes du zodiaque" })).toBeVisible();
    // The SVG dial also exposes role=link for Bélier: target the card <a>.
    const belier = page.locator("a[href='/signe/belier']");
    await expect(belier.first()).toBeVisible();
    await belier.first().click();
    await expect(page).toHaveURL(/\/signe\/belier/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Bélier/);
  });
});

test.describe("Pages clés", () => {
  for (const url of ["/synastrie", "/calendrier", "/mercure-retrograde", "/premium", "/a-propos", "/contact"]) {
    test(`${url} se charge`, async ({ page }) => {
      await page.goto(url);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    });
  }

  test("le blogue liste des articles, du plus récent au plus ancien", async ({ page }) => {
    await page.goto("/blog");
    const dates = await page.locator("main time").evaluateAll((els) => els.map((e) => e.getAttribute("datetime") ?? ""));
    expect(dates.length).toBeGreaterThan(1);
    expect([...dates].sort().reverse()).toEqual(dates);
  });
});
