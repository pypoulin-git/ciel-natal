import AxeBuilder from "@axe-core/playwright";
import { test, expect, chartParam, CAMILLE } from "./fixtures";

/**
 * WCAG 2.1 A/AA with axe, in both themes. The site follows the device's
 * light/dark setting, so both palettes are first-class.
 */

const PAGES = ["/", "/carte-natale", "/premium", "/calendrier", "/blog", "/signe/lion", "/reves", `/revolution-solaire?c=${chartParam(CAMILLE)}`];

for (const scheme of ["light", "dark"] as const) {
  test.describe(`Accessibilité — thème ${scheme === "light" ? "clair" : "sombre"}`, () => {
    test.use({ colorScheme: scheme });

    for (const url of PAGES) {
      test(`${url.split("?")[0]} : aucune violation WCAG A/AA`, async ({ page }) => {
        await page.goto(url);
        await page.waitForLoadState("networkidle");
        const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        const summary = violations.map((v) => `${v.id} (${v.nodes.length}) : ${v.nodes[0]?.html.slice(0, 120)}`);
        expect(summary, summary.join("\n")).toEqual([]);
      });
    }
  });
}
