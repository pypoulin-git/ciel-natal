import { test, expect, chartParam, CAMILLE } from "./fixtures";

/**
 * The main journey: birth details → chart, from the home page and from
 * /carte-natale. Real pages, real ephemeris; only city search is stubbed.
 */

test.describe("Parcours carte natale", () => {
  test("l'accueil refuse un formulaire vide, champ par champ", async ({ page }) => {
    await page.goto("/");
    await page.locator("form").getByRole("button", { name: /Voir ma carte du ciel/ }).click();
    await expect(page.getByText("Écris ton prénom.")).toBeVisible();
    await expect(page.getByText("Choisis ta date de naissance.")).toBeVisible();
    await expect(page.getByText("Choisis ta ville dans la liste.")).toBeVisible();
  });

  test("accueil → résultats, avec le bon Ascendant", async ({ page }) => {
    await page.goto("/");
    // The live wheel starts as "the sky right now"…
    await expect(page.locator("figcaption")).toContainText("Le ciel en ce moment");

    await page.locator("#accueil-prenom").fill("Camille");
    await page.locator("#accueil-date").fill("1990-06-15");
    await page.locator("#accueil-heure").fill("08:00");
    // …and redraws as soon as the birth date is known.
    await expect(page.locator("figcaption")).toContainText("Ton ciel de naissance");

    await page.locator("#accueil-lieu").fill("Montréal");
    await page.locator("#accueil-villes").getByRole("option", { name: /Montréal/ }).click();
    await expect(page.locator("figcaption")).toContainText("Ascendant compris");

    await page.locator("form").getByRole("button", { name: /Voir ma carte du ciel/ }).click();
    await expect(page).toHaveURL(/\/carte-natale\?c=/);
    // Montréal, 15 June 1990, 08:00 EDT → Ascendant Cancer. This line is the
    // regression guard for the Ascendant/houses/time-zone fix (PR #50).
    await expect(page.getByText(/Ascendant Cancer/).first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/Camille/).first()).toBeVisible();
  });

  test("/carte-natale : le formulaire est visible d'emblée et lance le calcul", async ({ page }) => {
    await page.goto("/carte-natale");
    await page.locator("#carte-prenom").fill("Alex");
    await page.locator("#carte-date").fill("1985-03-20");
    await page.getByLabel("Je ne la connais pas").check();
    await page.locator("#carte-lieu").fill("Paris");
    await page.locator("#carte-villes").getByRole("option", { name: /Paris/ }).click();
    await page.locator("form").getByRole("button", { name: /Voir ma carte du ciel/ }).click();
    await expect(page.getByText(/Alex/).first()).toBeVisible({ timeout: 15_000 });
  });

  test("un lien de partage rouvre la même carte", async ({ page }) => {
    await page.goto(`/carte-natale?c=${chartParam(CAMILLE)}`);
    await expect(page.getByText(/Ascendant Cancer/).first()).toBeVisible({ timeout: 15_000 });
  });

  test("la révolution solaire se calcule depuis la carte", async ({ page }) => {
    await page.goto(`/revolution-solaire?c=${chartParam(CAMILLE)}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/\d{4}–\d{4}/);
    await expect(page.getByText(/Ascendant de l'année/).first()).toBeVisible();
    await expect(page.getByText(/Retour exact/)).toBeVisible();
  });
});
