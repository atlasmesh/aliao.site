#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const localeRoutes = [
  { root: "", lang: "en", prefix: "" },
  { root: "zh", lang: "zh-CN", prefix: "/zh" },
  { root: "ar", lang: "ar-AE", prefix: "/ar" },
];
const pageFamilies = [
  { source: "index.html", route: "/", faq: true, phrase: { en: "The answers modern teams need.", "zh-CN": "现代团队需要的清晰答案。", "ar-AE": "إجابات واضحة للفرق الحديثة." } },
  { source: "features.html", route: "/features.html", breadcrumb: true },
  { source: "faq.html", route: "/faq.html", faq: true, breadcrumb: true },
  { source: "pricing.html", route: "/pricing.html", breadcrumb: true },
];
const pages = localeRoutes.flatMap((locale) => pageFamilies.map((page) => ({
  ...page,
  file: locale.root ? `${locale.root}/${page.source}` : page.source,
  lang: locale.lang,
  canonical: page.route === "/"
    ? `https://aliao.site${locale.prefix}/`
    : `https://aliao.site${locale.prefix}${page.route}`,
  staticLocale: Boolean(locale.root),
  phrase: page.phrase?.[locale.lang],
})));

const requiredTypes = new Set(["Organization", "WebSite", "WebPage", "SoftwareApplication"]);
const failures = [];

for (const page of pages) {
  const html = fs.readFileSync(path.join(projectDir, page.file), "utf8");
  const block = html.match(/<script type="application\/ld\+json" id="structured-data">([\s\S]*?)<\/script>/);
  if (!block) {
    failures.push(`${page.file}: missing structured-data JSON-LD block`);
    continue;
  }

  let data;
  try {
    data = JSON.parse(block[1]);
  } catch (error) {
    failures.push(`${page.file}: invalid JSON-LD (${error.message})`);
    continue;
  }

  const graph = Array.isArray(data["@graph"]) ? data["@graph"] : [];
  const types = new Set(graph.map((item) => item["@type"]));
  requiredTypes.forEach((type) => {
    if (!types.has(type)) failures.push(`${page.file}: missing ${type} schema`);
  });
  if (page.faq && !types.has("FAQPage")) failures.push(`${page.file}: missing visible FAQ schema`);
  if (!page.faq && types.has("FAQPage")) failures.push(`${page.file}: FAQ schema has no matching visible FAQ section`);
  if (page.breadcrumb && !types.has("BreadcrumbList")) failures.push(`${page.file}: missing BreadcrumbList schema`);

  const website = graph.find((item) => item["@type"] === "WebSite");
  const webPage = graph.find((item) => item["@type"] === "WebPage");
  const application = graph.find((item) => item["@type"] === "SoftwareApplication");
  const faq = graph.find((item) => item["@type"] === "FAQPage");
  const breadcrumb = graph.find((item) => item["@type"] === "BreadcrumbList");
  if (website?.inLanguage !== page.lang) failures.push(`${page.file}: WebSite language mismatch`);
  if (application?.inLanguage !== page.lang) failures.push(`${page.file}: SoftwareApplication language mismatch`);
  const localeHome = page.canonical.replace(/(?:features|faq|pricing)\.html$/, "");
  if (website?.url !== localeHome) failures.push(`${page.file}: WebSite locale URL mismatch`);
  if (webPage?.url !== page.canonical) failures.push(`${page.file}: WebPage canonical mismatch`);
  if (webPage?.inLanguage !== page.lang) failures.push(`${page.file}: WebPage language mismatch`);
  if (page.faq && (!Array.isArray(faq?.mainEntity) || faq.mainEntity.length < 6)) failures.push(`${page.file}: incomplete FAQ schema`);
  if (page.breadcrumb && (!Array.isArray(breadcrumb?.itemListElement) || breadcrumb.itemListElement.length !== 2)) failures.push(`${page.file}: incomplete BreadcrumbList schema`);
  if (page.phrase && !html.includes(page.phrase)) failures.push(`${page.file}: missing static localized answer content`);
  if (page.staticLocale && html.includes('id="i18n-boot"')) failures.push(`${page.file}: still depends on localization boot script`);
}

for (const file of ["llms.txt", "llms-full.txt"]) {
  const fullPath = path.join(projectDir, file);
  if (!fs.existsSync(fullPath)) failures.push(`${file}: missing`);
  else if (!fs.readFileSync(fullPath, "utf8").includes("https://aliao.site/")) failures.push(`${file}: missing canonical site URL`);
}

if (failures.length) {
  failures.forEach((failure) => console.error(`ERROR: ${failure}`));
  process.exit(1);
}

console.log("SEO + GEO structured data and static localization checks passed.");
