import { test as base, expect, type Page } from "@playwright/test";

/**
 * Shared setup for every spec.
 *
 * - Cookie consent pre-answered (refused): the banner otherwise covers the
 *   form controls on a fresh browser.
 * - City search stubbed: Nominatim and GeoNames are third-party services; CI
 *   must not depend on them (or hammer them). The stub answers with a fixed
 *   list of real cities, shaped like Nominatim's response.
 */

const CITIES: Record<string, { display_name: string; lat: string; lon: string; city: string; state: string; country: string }> = {
  montreal: { display_name: "Montréal, Québec, Canada", lat: "45.5017", lon: "-73.5673", city: "Montréal", state: "Québec", country: "Canada" },
  paris: { display_name: "Paris, Île-de-France, France", lat: "48.8566", lon: "2.3522", city: "Paris", state: "Île-de-France", country: "France" },
};

function norm(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export async function stubCitySearch(page: Page) {
  await page.route(/nominatim\.openstreetmap\.org\/search/, async (route) => {
    const q = norm(new URL(route.request().url()).searchParams.get("q") ?? "");
    const hits = Object.entries(CITIES)
      .filter(([key]) => key.startsWith(q.slice(0, 4)) || q.startsWith(key.slice(0, 4)))
      .map(([, c]) => ({
        display_name: c.display_name,
        lat: c.lat,
        lon: c.lon,
        class: "place",
        type: "city",
        address: { city: c.city, state: c.state, country: c.country },
      }));
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(hits) });
  });
  await page.route(/geonames\.org/, (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ geonames: [] }) }),
  );
}

export const test = base.extend<{ page: Page }>({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem(
          "ciel-natal-cookie-consent-v3",
          JSON.stringify({ essential: true, analytics: false, marketing: false, timestamp: Date.now() }),
        );
      } catch {
        /* storage blocked: the banner will show, tests dismiss nothing */
      }
    });
    await stubCitySearch(page);
    await use(page);
  },
});

export { expect };

/** A birth chart payload in the site's ?c= share format. */
export function chartParam(p: Record<string, unknown>): string {
  return encodeURIComponent(Buffer.from(JSON.stringify(p), "latin1").toString("base64"));
}

/** Montréal, 15 June 1990, 08:00 local — Ascendant Cancer (verified in PR #50). */
export const CAMILLE = { n: "Camille", g: "femme", j: 15, m: 6, a: 1990, h: 8, mn: 0, ht: 1, l: "Montréal, Québec, Canada", la: 45.5017, lo: -73.5673, v: "sensible" };
