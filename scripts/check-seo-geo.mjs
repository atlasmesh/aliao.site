#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { faqItems, renderFaqMarkdown } from "./lib/core-components.mjs";
import { localizationIssues, plainText } from "./lib/localization-checks.mjs";

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const localeRoutes = [
  { root: "", lang: "en", prefix: "", hreflang: "en", ogLocale: "en_US" },
  { root: "zh", lang: "zh-CN", prefix: "/zh", hreflang: "zh-CN", ogLocale: "zh_CN" },
  { root: "ar", lang: "ar-AE", prefix: "/ar", hreflang: "ar-AE", ogLocale: "ar_AE" },
];
const pageFamilies = [
  { source: "index.html", route: "/", faq: true, phrase: { en: "Custom and Hosted", "zh-CN": "定制与托管的", "ar-AE": "أنظمة مراسلة أعمال" } },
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
const faqByLanguage = new Map();
const stuckBreakPattern = /[^\s>]<br\b[^>]*>[^\s<]/i;
const excludedHtmlDirectories = new Set(["coverage", "dist", "node_modules", "playwright-report", "test-results"]);

const hasStuckHeadingBreak = (headingHtml) => {
  if (stuckBreakPattern.test(headingHtml)) return true;
  const readableText = headingHtml
    .replace(/<br\b[^>]*>/gi, "⏎")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;|&#160;/gi, " ");
  return /\S⏎\S/u.test(readableText);
};

const collectHtmlFiles = (directory) => fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  if (entry.name.startsWith(".") || excludedHtmlDirectories.has(entry.name)) return [];
  const fullPath = path.join(directory, entry.name);
  if (entry.isDirectory()) return collectHtmlFiles(fullPath);
  return entry.isFile() && entry.name.endsWith(".html") ? [fullPath] : [];
});

for (const fullPath of collectHtmlFiles(projectDir)) {
  const relativePath = path.relative(projectDir, fullPath);
  const html = fs.readFileSync(fullPath, "utf8");
  const headings = [...html.matchAll(/<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1>/gi)];
  headings.forEach((heading, index) => {
    if (hasStuckHeadingBreak(heading[2])) failures.push(`${relativePath}: H${heading[1]} #${index + 1} has words joined across <br>`);
  });
}

const canonicalFor = (locale, route) => route === "/"
  ? `https://aliao.site${locale.prefix}/`
  : `https://aliao.site${locale.prefix}${route}`;

const metaContent = (html, attribute, value) => html.match(new RegExp(`<meta\\s+${attribute}="${value}"\\s+content="([^"]*)"`, "i"))?.[1];

for (const page of pages) {
  const html = fs.readFileSync(path.join(projectDir, page.file), "utf8");
  failures.push(...localizationIssues(html, page.lang).map((issue) => `${page.file}: ${issue}`));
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
  if (page.faq) {
    const faqList = html.match(/<div class="faq-list[^"\n]*">([\s\S]*?)<\/div>/)?.[1] || "";
    const visiblePairs = [...faqList.matchAll(/<details\b[^>]*>\s*<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>\s*<\/details>/g)]
      .map(([, question, answer]) => [plainText(question), plainText(answer)]);
    const schemaItems = Array.isArray(faq?.mainEntity) ? faq.mainEntity : [];
    const schemaPairs = schemaItems.map((item) => [item?.name, item?.acceptedAnswer?.text]);
    if (visiblePairs.length !== 8 || schemaPairs.length !== 8) failures.push(`${page.file}: expected 8 visible and structured FAQ answers`);
    const languageScript = page.lang === "ar-AE" ? /\p{Script=Arabic}/u : page.lang === "zh-CN" ? /\p{Script=Han}/u : /[a-z]/i;
    if (visiblePairs.some((pair) => pair.some((text) => !languageScript.test(text)))) failures.push(`${page.file}: FAQ has an empty or untranslated question/answer`);
    if (new Set(visiblePairs.map(([question]) => question)).size !== 8) failures.push(`${page.file}: FAQ questions must be distinct`);
    if (schemaItems.some((item) => item?.["@type"] !== "Question" || item?.acceptedAnswer?.["@type"] !== "Answer")) failures.push(`${page.file}: invalid FAQ question/answer types`);
    if (JSON.stringify(visiblePairs) !== JSON.stringify(schemaPairs)) failures.push(`${page.file}: visible FAQ and JSON-LD differ`);
    if (faq?.inLanguage !== page.lang) failures.push(`${page.file}: FAQ language mismatch`);
    const expected = page.lang === "en" ? faqItems : faqByLanguage.get(page.lang);
    if (expected && JSON.stringify(visiblePairs) !== JSON.stringify(expected)) failures.push(`${page.file}: FAQ differs from shared source or locale homepage`);
    faqByLanguage.set(page.lang, visiblePairs);
  }
  if (page.breadcrumb && (!Array.isArray(breadcrumb?.itemListElement) || breadcrumb.itemListElement.length !== 2)) failures.push(`${page.file}: incomplete BreadcrumbList schema`);
  if (page.phrase && !html.includes(page.phrase)) failures.push(`${page.file}: missing static localized answer content`);
  if (page.staticLocale && html.includes('id="i18n-boot"')) failures.push(`${page.file}: still depends on localization boot script`);
}

const normalizeHref = (href) => href.replace(/^\/(?:zh|ar)(?=\/)/, "");
const textContent = (value) => value.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const requiredNavigationTargets = ["/features.html", "/download.html", "/pricing.html", "/faq.html", "/cases/", "/blog/"];

for (const locale of localeRoutes) {
  const homepageFile = locale.root ? `${locale.root}/index.html` : "index.html";
  const pricingFile = locale.root ? `${locale.root}/pricing.html` : "pricing.html";
  const homepageHtml = fs.readFileSync(path.join(projectDir, homepageFile), "utf8");
  const pricingHtml = fs.readFileSync(path.join(projectDir, pricingFile), "utf8");
  const h1Count = (homepageHtml.match(/<h1\b/gi) || []).length;
  if (h1Count !== 1) failures.push(`${homepageFile}: expected exactly one H1, found ${h1Count}`);

  const header = homepageHtml.match(/<!-- @generated:core-header:start -->([\s\S]*?)<!-- @generated:core-header:end -->/)?.[1] || "";
  const headerHrefs = [...header.matchAll(/href="([^"]+)"/g)].map((match) => normalizeHref(match[1]));
  requiredNavigationTargets.forEach((target) => {
    if (!headerHrefs.some((href) => href === target || href.startsWith(`${target}#`))) {
      failures.push(`${homepageFile}: core navigation missing ${target}`);
    }
  });

  const homepagePlans = [...homepageHtml.matchAll(/<span class="plan-name">([\s\S]*?)<\/span>/g)].map((match) => textContent(match[1]));
  const pricingBlock = pricingHtml.match(/<!-- @generated:pricing-plans:start -->([\s\S]*?)<!-- @generated:pricing-plans:end -->/)?.[1] || "";
  const pricingPlans = [...pricingBlock.matchAll(/<h2>([\s\S]*?)<\/h2>/g)].map((match) => textContent(match[1]));
  if (homepagePlans.length !== 3 || JSON.stringify(homepagePlans) !== JSON.stringify(pricingPlans)) {
    failures.push(`${homepageFile}: homepage plan names do not match ${pricingFile}`);
  }
}

const forbiddenHomepageClaims = /99\.99%|24\/7 dedicated support|SOC 2|ISO\s*27001|GDPR\s*READY|HIPAA\s*READY|Acme Inc\.|NORTHSTAR|HELIO|Formless|PARALLEL|continuum/i;
for (const locale of localeRoutes) {
  const homepageFile = locale.root ? `${locale.root}/index.html` : "index.html";
  const homepageHtml = fs.readFileSync(path.join(projectDir, homepageFile), "utf8");
  if (forbiddenHomepageClaims.test(homepageHtml)) failures.push(`${homepageFile}: contains an unsupported customer, certification or SLA claim`);
}

for (const file of ["llms.txt", "llms-full.txt"]) {
  const fullPath = path.join(projectDir, file);
  if (!fs.existsSync(fullPath)) failures.push(`${file}: missing`);
  else if (!fs.readFileSync(fullPath, "utf8").includes("https://aliao.site/")) failures.push(`${file}: missing canonical site URL`);
}

if (fs.existsSync(path.join(projectDir, "llms-full.txt"))) {
  const discovery = fs.readFileSync(path.join(projectDir, "llms-full.txt"), "utf8");
  const discoveryAnswers = discovery.match(/## Direct answers\n\n([\s\S]*?)\n## Evidence boundary/)?.[1]?.trim();
  if (discoveryAnswers !== renderFaqMarkdown()) failures.push("llms-full.txt: direct answers differ from the 8 shared FAQ items");
}

if (failures.length) {
  failures.forEach((failure) => console.error(`ERROR: ${failure}`));
  process.exit(1);
}

console.log("SEO + GEO, localized spacing/terminology, 48 FAQ pairs and AI discovery checks passed.");
