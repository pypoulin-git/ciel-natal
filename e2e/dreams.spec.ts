import { test, expect } from "./fixtures";

/**
 * Journal de rêves — parcours visiteur (non connecté).
 *
 * On ne teste ici que ce qu'un visiteur anonyme peut voir : la page se charge,
 * le produit est expliqué, et l'accès est présenté comme Premium. Le parcours
 * connecté (capture → structuration → interprétation) demande un compte de
 * test et des appels au modèle — il reste vérifié à la main, cf. la section
 * Vérification du plan.
 */

test.describe("Journal de rêves", () => {
  test("la page se charge et explique la fonctionnalité", async ({ page }) => {
    await page.goto("/reves");
    await expect(page.getByRole("heading", { name: "Journal de rêves" })).toBeVisible();
    // L'exemple travaillé doit être visible avant tout paiement.
    await expect(page.getByText("La marée qui n'arrive jamais")).toBeVisible();
  });

  test("le partage gratuit / Premium est explicite pour un visiteur", async ({ page }) => {
    await page.goto("/reves");
    // Consigner ses rêves est gratuit — c'est la promesse à ne pas brouiller.
    await expect(page.getByText(/Gratuit · avec un compte/)).toBeVisible();
    await expect(page.getByText(/Note tes rêves à la main/)).toBeVisible();
    // L'IA, elle, est derrière la passe Premium.
    await expect(page.getByText(/Passe Premium/).first()).toBeVisible();
    await expect(page.getByText(/Trois lectures du même rêve/)).toBeVisible();
    await expect(page.locator("a[href^='/inscription']").first()).toBeVisible();
  });

  test("l'accueil expose le journal de rêves dans le comparatif", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("a[href='/reves']").first()).toBeVisible();
    // Dictation and AI analysis are Premium rows of the comparison table.
    const table = page.getByRole("table");
    await expect(table.getByRole("rowheader", { name: /Dicter ton rêve/ })).toBeVisible();
    await expect(table.getByRole("rowheader", { name: /Analyse IA/ })).toBeVisible();
  });

  test("un rêve individuel n'est pas indexable", async ({ page }) => {
    await page.goto("/reves/00000000-0000-0000-0000-000000000000");
    const robots = page.locator('meta[name="robots"]');
    await expect(robots).toHaveAttribute("content", /noindex/);
  });

  test("la navigation expose le journal", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("a[href='/reves']").first()).toBeVisible();
  });
});
