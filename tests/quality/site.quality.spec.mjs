import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import fs from "node:fs";

// Page budget for first-party HTML, CSS, JS and images. Self-hosted font binaries are excluded because
// they are split by unicode-range and fetched per script; the render-blocking fonts.css is counted by
// extending the budget with its exact size, so growth of the font stylesheet must be a conscious change.
const BASE_LOCAL_TRANSFER_BUDGET = 260_000;
const LOCAL_TRANSFER_BUDGET = BASE_LOCAL_TRANSFER_BUDGET + fs.statSync("fonts/fonts.css").size;

const coreRoutes = [
  "/", "/features.html", "/faq.html", "/pricing.html",
  "/zh/", "/zh/features.html", "/zh/faq.html", "/zh/pricing.html",
  "/ar/", "/ar/features.html", "/ar/faq.html", "/ar/pricing.html",
];

const auditRoutes = ["/", "/features.html", "/faq.html", "/pricing.html", "/ar/"];

const openWithDiagnostics = async (page, route) => {
  const failures = [];
  let localBytes = 0;
  page.on("console", (message) => {
    if (message.type() === "error") failures.push(`console: ${message.text()}`);
  });
  page.on("pageerror", (error) => failures.push(`page: ${error.message}`));
  page.on("response", (response) => {
    const url = new URL(response.url());
    if (url.origin !== "http://127.0.0.1:4175") return;
    if (response.status() >= 400) failures.push(`${response.status()} ${url.pathname}`);
    if (url.pathname.startsWith("/fonts/") && url.pathname.endsWith(".woff2")) return;
    localBytes += Number(response.headers()["content-length"] || 0);
  });
  await page.goto(route, { waitUntil: "networkidle" });
  await page.evaluate(async () => document.fonts?.ready);
  return { failures, localBytes };
};

for (const route of coreRoutes) {
  test(`${route} has a healthy static document`, async ({ page, request }) => {
    const { failures, localBytes } = await openWithDiagnostics(page, route);
    expect(failures).toEqual([]);
    expect(localBytes, `${route} local transfer budget`).toBeLessThanOrEqual(LOCAL_TRANSFER_BUDGET);
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator(".skip-link")).toHaveCount(1);
    await expect(page.locator("#siteHeader")).toHaveCount(1);
    await expect(page.locator(".site-footer")).toHaveCount(1);

    const duplicateIds = await page.locator("[id]").evaluateAll((elements) => {
      const counts = elements.reduce((map, element) => map.set(element.id, (map.get(element.id) || 0) + 1), new Map());
      return [...counts.entries()].filter(([, count]) => count > 1);
    });
    expect(duplicateIds).toEqual([]);

    const localLinks = await page.locator('a[href^="/"]').evaluateAll((links) => [...new Set(links.map((link) => new URL(link.href).pathname))]);
    for (const pathname of localLinks) {
      const response = await request.get(pathname);
      expect(response.status(), `${route} -> ${pathname}`).toBeLessThan(400);
    }
  });
}

for (const route of auditRoutes) {
  test(`${route} passes WCAG A/AA automated rules`, async ({ page }) => {
    await openWithDiagnostics(page, route);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    const violations = results.violations.map(({ id, impact, nodes }) => ({
      id,
      impact,
      targets: nodes.map((node) => node.target.join(" ")),
    }));
    expect(violations).toEqual([]);
  });
}

test("keyboard navigation opens and closes the mobile menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openWithDiagnostics(page, "/faq.html");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.getByRole("button", { name: "Open navigation" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#mobileNav")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#mobileNav")).toBeHidden();
  await expect(page.getByRole("button", { name: "Open navigation" })).toBeFocused();
});
