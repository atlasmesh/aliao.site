import { expect, test } from "@playwright/test";

const prepare = async (page, route, viewport) => {
  await page.setViewportSize(viewport);
  await page.goto(route, { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    await document.fonts?.ready;
    document.querySelectorAll(".reveal").forEach((element) => element.classList.add("visible"));
  });
};

test("homepage desktop", async ({ page }) => {
  await prepare(page, "/", { width: 1440, height: 1000 });
  await expect(page).toHaveScreenshot("home-desktop.png");
});

test("pricing desktop full page", async ({ page }) => {
  await prepare(page, "/pricing.html", { width: 1440, height: 1000 });
  await expect(page).toHaveScreenshot("pricing-desktop-full.png", { fullPage: true });
});

test("FAQ mobile navigation", async ({ page }) => {
  await prepare(page, "/faq.html", { width: 390, height: 844 });
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(page.locator("#mobileNav")).toBeVisible();
  await expect(page).toHaveScreenshot("faq-mobile-menu.png");
});

test("Arabic mobile RTL", async ({ page }) => {
  await prepare(page, "/ar/", { width: 390, height: 844 });
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page).toHaveScreenshot("home-ar-mobile.png");
});
