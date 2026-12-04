import { test, expect } from "./fixtures";

/**
 * Site-wide guarantees from the November 2026 QA that are easy to break
 * without noticing: real 404s, SEO plumbing, honest offer copy, theme.
 */

test.describe("Codes HTTP et SEO", () => {
  test("les adresses inconnues sont de vraies 404, les vraies pages 200", async ({ request }) => {
    for (const url of ["/blog/cet-article-nexiste-pas", "/signe/cet-astre-nexiste-pas", "/page-inexistante"]) {
      expect((await request.get(url)).status(), url).toBe(404);
    }
    for (const url of ["/", "/carte-natale", "/signe/lion", "/blog", "/premium", "/revolution-solaire"]) {
      expect((await request.get(url)).status(), url).toBe(200);
    }
  });

  test("la 404 propose des chemins utiles", async ({ page }) => {
    await page.goto("/blog/cet-article-nexiste-pas");
    await expect(page.getByRole("heading", { name: "Page introuvable" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Calculer ma carte natale/ })).toBeVisible();
  });

  test("flux RSS, sitemap et canoniques", async ({ request, page }) => {
    const rss = await request.get("/blog/rss.xml");
    expect(rss.headers()["content-type"]).toContain("application/rss+xml");
    expect(await rss.text()).toContain("<item>");

    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/revolution-solaire");

    // A child page must not inherit the home page's canonical.
    await page.goto("/signe");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://natalune.com/signe");
    await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute("content", /opengraph-image/);
  });
});

test.describe("Offre", () => {
  test("Premium présente un comparatif honnête", async ({ page }) => {
    await page.goto("/premium");
    const table = page.getByRole("table");
    await expect(table).toBeVisible();
    await expect(table.getByRole("rowheader", { name: /Chat avec ton astrologue IA/ })).toBeVisible();
    await expect(table).toContainText("200 par mois");
    await expect(page.getByText("Exemple réel : Vénus en maison 7")).toBeVisible();
    // Every Premium feature has a cap: none may be sold as unlimited.
    await expect(page.getByText(/illimité/i)).toHaveCount(0);
  });

  test("l'accueil reprend le comparatif court", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("table")).toBeVisible();
    await expect(page.getByRole("link", { name: "Voir tout le comparatif" })).toBeVisible();
  });
});

test.describe("Thème", () => {
  test("suit l'appareil, mémorise un choix, revient en automatique", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
    const stored = () => page.evaluate(() => localStorage.getItem("ciel-natal-theme"));

    expect(await theme()).toBe("light");
    await page.emulateMedia({ colorScheme: "dark" });
    await expect.poll(theme).toBe("dark");

    await page.emulateMedia({ colorScheme: "light" });
    await expect.poll(theme).toBe("light");
    const toggle = page.locator("header").getByRole("button", { name: /Passer en mode/ }).first();
    await toggle.click();
    await expect.poll(theme).toBe("dark");
    expect(await stored()).toBe("dark");

    await page.reload();
    expect(await theme()).toBe("dark");

    await page.locator("header").getByRole("button", { name: /Passer en mode/ }).first().click();
    await expect.poll(theme).toBe("light");
    expect(await stored()).toBeNull();
  });
});
