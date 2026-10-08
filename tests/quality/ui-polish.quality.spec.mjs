import { expect, test } from "@playwright/test";

const coreRoutes = [
  "/", "/features.html", "/faq.html", "/pricing.html",
  "/zh/", "/zh/features.html", "/zh/faq.html", "/zh/pricing.html",
  "/ar/", "/ar/features.html", "/ar/faq.html", "/ar/pricing.html",
];

const mobileHomeRoutes = ["/", "/zh/", "/ar/"];

for (const route of coreRoutes) {
  test(`${route} has no horizontal document overflow at 390px`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route, { waitUntil: "networkidle" });
    await page.evaluate(async () => document.fonts?.ready);

    const dimensions = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    expect(dimensions.scrollWidth, route).toBeLessThanOrEqual(dimensions.clientWidth);
  });
}

for (const route of mobileHomeRoutes) {
  test(`${route} exposes 44px mobile touch targets`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Open navigation|打开导航|افتح قائمة التنقل/ }).click();

    const undersized = await page.locator("a, button, summary, [role='button']").evaluateAll((elements) => elements.flatMap((element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      const hidden = element.closest("[hidden], [inert]")
        || style.display === "none"
        || style.visibility === "hidden"
        || rect.width === 0
        || rect.height === 0;
      if (hidden || element.matches(":disabled")) return [];
      if (rect.width >= 44 && rect.height >= 44) return [];
      return [{
        element: element.outerHTML.slice(0, 180),
        height: Math.round(rect.height * 10) / 10,
        width: Math.round(rect.width * 10) / 10,
      }];
    }));

    expect(undersized, route).toEqual([]);
  });
}

test("homepage keyboard targets expose a visible focus indicator", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });

  const selectors = [
    ".menu-toggle",
    ".hero-actions a:first-child",
    ".bento-card a:first-of-type",
    ".faq-list summary:first-of-type",
  ];

  for (const selector of selectors) {
    const target = page.locator(selector).first();
    await target.scrollIntoViewIfNeeded();
    await target.focus();
    const focusStyle = await target.evaluate((element) => {
      const style = getComputedStyle(element);
      return { outlineStyle: style.outlineStyle, outlineWidth: parseFloat(style.outlineWidth) };
    });
    expect(focusStyle.outlineStyle, selector).not.toBe("none");
    expect(focusStyle.outlineWidth, selector).toBeGreaterThanOrEqual(2);
  }
});

test("reduced motion reveals content without meaningful transitions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" });

  const revealStyle = await page.locator(".reveal").first().evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      opacity: style.opacity,
      transform: style.transform,
      transitionMilliseconds: style.transitionDuration.split(",").map((duration) => duration.trim().endsWith("ms")
        ? parseFloat(duration)
        : parseFloat(duration) * 1000),
    };
  });
  expect(revealStyle.opacity).toBe("1");
  // A computed identity matrix is equivalent to "none": the element is not displaced.
  expect(["none", "matrix(1, 0, 0, 1, 0, 0)"]).toContain(revealStyle.transform);
  expect(Math.max(...revealStyle.transitionMilliseconds)).toBeLessThanOrEqual(.1);
});

test("Arabic linked arrows point in the RTL direction", async ({ page }) => {
  await page.goto("/ar/", { waitUntil: "networkidle" });
  const arrow = page.locator(".bento-card a .lucide-arrow-up-right").first();
  await expect(arrow).toBeVisible();
  const horizontalScale = await arrow.evaluate((element) => new DOMMatrixReadOnly(getComputedStyle(element).transform).a);
  expect(horizontalScale).toBeLessThan(0);
});
