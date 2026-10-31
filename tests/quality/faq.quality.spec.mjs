import { expect, test } from "@playwright/test";

const faqRoutes = ["/", "/faq.html", "/zh/", "/zh/faq.html", "/ar/", "/ar/faq.html"];

for (const route of faqRoutes) {
  test(`${route} FAQ text matches FAQPage JSON-LD verbatim`, async ({ page }) => {
    await page.goto(route, { waitUntil: "networkidle" });

    const faqPages = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
      scripts.flatMap((script) => {
        const data = JSON.parse(script.textContent);
        return data["@graph"] || [data];
      }).filter((node) => node["@type"] === "FAQPage"));
    expect(faqPages).toHaveLength(1);
    expect(faqPages[0].inLanguage).toBe(await page.locator("html").getAttribute("lang"));

    const items = page.locator(".faq-list details");
    await expect(items).toHaveCount(8);
    const visiblePairs = [];
    for (const item of await items.all()) {
      const question = item.locator("summary");
      if (!(await item.evaluate((element) => element.open))) await question.click();
      const answer = item.locator("p");
      await expect(question).toBeVisible();
      await expect(answer).toBeVisible();
      visiblePairs.push({
        question: (await question.innerText()).trim(),
        answer: (await answer.innerText()).trim(),
      });
    }

    expect(visiblePairs).toEqual(faqPages[0].mainEntity.map((item) => ({
      question: item.name,
      answer: item.acceptedAnswer.text,
    })));
  });
}
