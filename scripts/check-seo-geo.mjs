#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const localeRoutes = [
  { root: "", lang: "en", prefix: "", hreflang: "en", ogLocale: "en_US" },
  { root: "zh", lang: "zh-CN", prefix: "/zh", hreflang: "zh-CN", ogLocale: "zh_CN" },
  { root: "ar", lang: "ar-AE", prefix: "/ar", hreflang: "ar-AE", ogLocale: "ar_AE" },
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
  ogLocale: locale.ogLocale,
  canonical: page.route === "/"
    ? `https://aliao.site${locale.prefix}/`
    : `https://aliao.site${locale.prefix}${page.route}`,
  staticLocale: Boolean(locale.root),
  phrase: page.phrase?.[locale.lang],
})));

const requiredTypes = new Set(["Organization", "WebSite", "WebPage", "SoftwareApplication"]);
const failures = [];

const canonicalFor = (locale, route) => route === "/"
  ? `https://aliao.site${locale.prefix}/`
  : `https://aliao.site${locale.prefix}${route}`;

const metaContent = (html, attribute, value) => html.match(new RegExp(`<meta\\s+${attribute}="${value}"\\s+content="([^"]*)"`, "i"))?.[1];

for (const page of pages) {
  const html = fs.readFileSync(path.join(projectDir, page.file), "utf8");
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1];
  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i)?.[1];
  const description = metaContent(html, "name", "description");
  const ogUrl = metaContent(html, "property", "og:url");
  const ogLocale = metaContent(html, "property", "og:locale");
  const ogLocaleAlternates = [...html.matchAll(/<meta\s+property="og:locale:alternate"\s+content="([^"]*)"/gi)].map((match) => match[1]);
  const expectedOgAlternates = localeRoutes.filter((locale) => locale.ogLocale !== page.ogLocale).map((locale) => locale.ogLocale);
  const hreflangLinks = new Map([...html.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]*)"\s+href="([^"]*)"/gi)].map((match) => [match[1], match[2]]));

  if (canonical !== page.canonical) failures.push(`${page.file}: canonical URL mismatch`);
  if (ogUrl !== page.canonical) failures.push(`${page.file}: Open Graph URL mismatch`);
  if (ogLocale !== page.ogLocale) failures.push(`${page.file}: Open Graph locale mismatch`);
  if (ogLocaleAlternates.length !== expectedOgAlternates.length || expectedOgAlternates.some((value) => !ogLocaleAlternates.includes(value))) {
    failures.push(`${page.file}: Open Graph locale alternates mismatch`);
  }
  if (!metaContent(html, "property", "og:image:alt")) failures.push(`${page.file}: missing Open Graph image alt`);
  if (!metaContent(html, "name", "twitter:image:alt")) failures.push(`${page.file}: missing Twitter image alt`);
  localeRoutes.forEach((locale) => {
    if (hreflangLinks.get(locale.hreflang) !== canonicalFor(locale, page.route)) failures.push(`${page.file}: ${locale.hreflang} hreflang mismatch`);
  });
  if (hreflangLinks.get("x-default") !== canonicalFor(localeRoutes[0], page.route)) failures.push(`${page.file}: x-default hreflang mismatch`);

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
  if (webPage?.name !== title) failures.push(`${page.file}: title and WebPage name mismatch`);
  if (webPage?.description !== description) failures.push(`${page.file}: meta and WebPage description mismatch`);
  if (application?.description !== description) failures.push(`${page.file}: meta and SoftwareApplication description mismatch`);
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
