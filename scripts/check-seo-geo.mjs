#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { faqItems, renderFaqMarkdown } from "./lib/core-components.mjs";
import { attributes, readHead, metadataIssues, uniqueMetadataIssues, schemaIssues, salesConfirmation, publicClaimIssues, factSummaryIssues } from "./lib/seo-geo-checks.mjs";
import { localizationIssues, plainText } from "./lib/localization-checks.mjs";
import { secondaryPages, secondaryLocales, secondarySchemaIssues, secondaryFaqPairs } from "./lib/secondary-pages.mjs";

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const localeRoutes = [
  { root: "", lang: "en", prefix: "", hreflang: "en", ogLocale: "en_US" },
  { root: "zh", lang: "zh-CN", prefix: "/zh", hreflang: "zh-CN", ogLocale: "zh_CN" },
  { root: "ar", lang: "ar-AE", prefix: "/ar", hreflang: "ar-AE", ogLocale: "ar_AE" },
];
const pageFamilies = [
  { source: "index.html", route: "/", faq: true, phrase: { en: "Custom and Hosted", "zh-CN": "定制与托管的", "ar-AE": "أنظمة مراسلة أعمال" } },
  { source: "features.html", route: "/features", breadcrumb: true },
  { source: "faq.html", route: "/faq", faq: true, breadcrumb: true },
  { source: "pricing.html", route: "/pricing", breadcrumb: true },
  { source: "download.html", route: "/download", breadcrumb: true },
];
const pages = localeRoutes.flatMap((locale) => pageFamilies.map((page) => ({
  ...page,
  file: locale.root ? `${locale.root}/${page.source}` : page.source,
  lang: locale.lang,
  ogLocale: locale.ogLocale,
  canonical: page.route === "/"
    ? `https://www.aliao.ai${locale.prefix}/`
    : `https://www.aliao.ai${locale.prefix}${page.route}`,
  staticLocale: Boolean(locale.root),
  phrase: page.phrase?.[locale.lang],
})));

const requiredTypes = new Set(["Organization", "WebSite", "WebPage", "SoftwareApplication"]);
const failures = [];
const facts = JSON.parse(fs.readFileSync(path.join(projectDir, "data/public-facts.json"), "utf8"));
const version = JSON.parse(fs.readFileSync(path.join(projectDir, "package.json"), "utf8")).version;
const faqByLanguage = new Map();
const stuckBreakPattern = /[^\s>]<br\b[^>]*>[^\s<]/i;
const excludedHtmlDirectories = new Set(["coverage", "dist", "node_modules", "playwright-report", "test-results", "scripts", "__MACOSX"]);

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
  // Include old resources and auxiliary routes, including embedded structured data.
  failures.push(...publicClaimIssues(plainText(html.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")))
    .map((issue) => `${relativePath}: ${issue}`));
}

const visibleFaq = (html) => {
  const list = html.match(/<div class="faq-list[^"\n]*">([\s\S]*?)<\/div>/)?.[1] || "";
  return [...list.matchAll(/<details\b[^>]*>\s*<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>\s*<\/details>/g)]
    .map(([, question, answer]) => [plainText(question), plainText(answer)]);
};
const publicText = (html) => plainText(html.replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " "));

for (const page of pages) {
  const html = fs.readFileSync(path.join(projectDir, page.file), "utf8");
  failures.push(...localizationIssues(html, page.lang).map((issue) => `${page.file}: ${issue}`));
  const head = readHead(html);
  const title = head.titles[0];
  const description = head.meta("description")[0];
  if (page.route === "/" && JSON.stringify(head.meta("google-site-verification")) !== JSON.stringify(["IEHhHv8XLrS2DHOCiuMsz6KSrvhbuHX-p_mwMB50vjs", "9M9V4wEYse_Mb9Ha6JMbMrHN0-if3_lDkGH-CpywY5c"])) {
    failures.push(`${page.file}: expected both Google site verification meta tags`);
  }
  failures.push(...metadataIssues(html, page, localeRoutes, (pathname) => fs.existsSync(path.join(projectDir, pathname))).map((issue) => `${page.file}: ${issue}`));
  failures.push(...publicClaimIssues(publicText(html) + " " + JSON.stringify([...html.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => attributes(tag).content))).map((issue) => `${page.file}: ${issue}`));
  const jsonBlocks = [...html.matchAll(/<script\b[^>]*>/gi)].filter(([tag]) => attributes(tag).type === "application/ld+json");
  if (jsonBlocks.length !== 1) failures.push(`${page.file}: expected exactly one JSON-LD block`);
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

  const localeRoot = page.lang === "en" ? "" : page.lang === "zh-CN" ? "zh/" : "ar/";
  const homeHtml = fs.readFileSync(path.join(projectDir, `${localeRoot}index.html`), "utf8");
  failures.push(...schemaIssues(data, page, {
    homeDescription: readHead(homeHtml).meta("description")[0],
  }).map((issue) => `${page.file}: ${issue}`));
  failures.push(...publicClaimIssues(JSON.stringify(data)).map((issue) => `${page.file}: JSON-LD ${issue}`));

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
  const localeHome = page.canonical.replace(/(?:features|faq|pricing|download)$/, "");
  if (website?.url !== localeHome) failures.push(`${page.file}: WebSite locale URL mismatch`);
  if (webPage?.url !== page.canonical) failures.push(`${page.file}: WebPage canonical mismatch`);
  if (webPage?.inLanguage !== page.lang) failures.push(`${page.file}: WebPage language mismatch`);
  if (page.faq) {
    const visiblePairs = visibleFaq(html);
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
    for (const index of [2, 3, 4, 5, 6, 7]) {
      if (!salesConfirmation(visiblePairs[index]?.[1] || "", page.lang)) failures.push(`${page.file}: FAQ #${index + 1} missing sales confirmation`);
    }
    const expectedNumbers = ["pricing-starter-package", "pricing-growth-package"].flatMap((id) => facts.find((fact) => fact.id === id)?.claim.match(/\d[\d,]*/g) || []);
    const actualNumbers = visiblePairs[6]?.[1]?.match(/\d[\d,]*/g) || [];
    if (JSON.stringify(actualNumbers) !== JSON.stringify(expectedNumbers)) failures.push(`${page.file}: FAQ plan allowances differ from facts registry`);
    faqByLanguage.set(page.lang, visiblePairs);
  }
  if (page.breadcrumb && (!Array.isArray(breadcrumb?.itemListElement) || breadcrumb.itemListElement.length !== 2)) failures.push(`${page.file}: incomplete BreadcrumbList schema`);
  if (page.phrase && !html.includes(page.phrase)) failures.push(`${page.file}: missing static localized answer content`);
  if (page.staticLocale && html.includes('id="i18n-boot"')) failures.push(`${page.file}: still depends on localization boot script`);
}

let comparisonPairs = 0;
for (const page of secondaryPages) {
  const html = fs.readFileSync(path.join(projectDir, page.file), "utf8");
  failures.push(...metadataIssues(html, page, secondaryLocales, (pathname) => fs.existsSync(path.join(projectDir, pathname))).map((issue) => `${page.file}: ${issue}`));
  failures.push(...localizationIssues(html, page.lang).map((issue) => `${page.file}: ${issue}`));
  const blocks = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  try {
    if (blocks.length !== 1) failures.push(`${page.file}: expected one secondary JSON-LD block`);
    else failures.push(...secondarySchemaIssues(JSON.parse(blocks[0][1]), html, page).map((issue) => `${page.file}: ${issue}`));
  } catch (error) { failures.push(`${page.file}: invalid secondary schema (${error.message})`); }
  const pairs = secondaryFaqPairs(html);
  if (page.file.startsWith("compare/") && pairs.length !== 4) failures.push(`${page.file}: expected 4 visible comparison FAQs`);
  comparisonPairs += pairs.length;
  if (!salesConfirmation(publicText(html), page.lang)) failures.push(`${page.file}: missing visible sales confirmation`);
  if (page.file.startsWith("cases/") && !publicText(html).includes("不代表已交付客户项目")) failures.push(`${page.file}: missing illustrative scenario boundary`);
}

// No indexable routes may silently escape the metadata/content audit.
failures.push(...uniqueMetadataIssues([...pages, ...secondaryPages].map(({ file }) => {
  const head = readHead(fs.readFileSync(path.join(projectDir, file), "utf8"));
  return { file, title: head.titles[0], description: head.meta("description")[0] };
})));
const indexable = fs.readFileSync(path.join(projectDir, "scripts/seo-pages.txt"), "utf8").split("\n").filter((line) => line && !line.startsWith("#")).map((line) => line.split("|")[1]);
if (JSON.stringify([...indexable].sort()) !== JSON.stringify([...pages, ...secondaryPages].map((page) => page.file).sort())) failures.push("SEO inventory differs from audited page inventory");
for (const file of ["js/main.js", "js/shared-header.js"]) {
  failures.push(...publicClaimIssues(fs.readFileSync(path.join(projectDir, file), "utf8")).map((issue) => `${file}: ${issue}`));
}

const normalizeHref = (href) => href.replace(/^\/(?:zh|ar)(?=\/)/, "");
const textContent = (value) => value.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const requiredNavigationTargets = ["/features", "/download", "/pricing", "/faq", "/cases/", "/blog/"];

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
  const planCards = [...pricingBlock.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)];
  ["pricing-starter-package", "pricing-growth-package"].forEach((id, index) => {
    const allowances = plainText(planCards[index]?.[1]?.match(/<ul class="pricing-features">([\s\S]*?)<\/ul>/)?.[1] || "");
    const expected = facts.find((fact) => fact.id === id)?.claim.match(/\d[\d,]*/g) || [];
    if (JSON.stringify(allowances.match(/\d[\d,]*/g) || []) !== JSON.stringify(expected)) failures.push(`${pricingFile}: ${id} visible allowances differ from registry`);
  });
  const pricingBoundary = [...pricingBlock.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(([, text]) => plainText(text))
    .find((text) => /certification|认证|الشهادات/u.test(text));
  if (!salesConfirmation(pricingBoundary || "", locale.lang)) failures.push(`${pricingFile}: missing certification/service sales confirmation`);
}

failures.push(...factSummaryIssues(faqItems.map(([, answer]) => answer).join("\n"), facts).map((issue) => `shared FAQ: ${issue}`));
for (const file of ["llms.txt", "llms-full.txt"]) {
  const fullPath = path.join(projectDir, file);
  if (!fs.existsSync(fullPath)) { failures.push(`${file}: missing`); continue; }
  const discovery = fs.readFileSync(fullPath, "utf8");
  // Check the prose summary separately: repeated FAQ answers must not mask drift.
  const summary = discovery.replace(/## Direct answers\n[\s\S]*?\n## Evidence boundary/, "## Evidence boundary");
  failures.push(...factSummaryIssues(summary, facts).map((issue) => `${file}: ${issue}`));
  failures.push(...publicClaimIssues(discovery).map((issue) => `${file}: ${issue}`));
  if (!new RegExp(`Last reviewed: \\d{4}-\\d{2}-\\d{2} \\(${version.replaceAll(".", "\\.")}\\)`).test(discovery)) failures.push(`${file}: review version mismatch`);
  const urls = [...discovery.matchAll(/https:\/\/www\.aliao\.ai\/[^\s)]*/g)].map(([url]) => url);
  for (const page of pages) {
    if (!urls.includes(page.canonical)) failures.push(`${file}: missing core canonical source ${page.canonical}`);
  }
  if (!/does not (?:currently )?substantiate/.test(discovery) || !/certifications/.test(discovery) || !/SLA commitments|service-level commitments/.test(discovery)) failures.push(`${file}: missing evidence boundary`);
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

console.log(`SEO + GEO passed: ${pages.length + secondaryPages.length} unique metadata sets, schema identities without unconfirmed offers, 48 core + ${comparisonPairs} comparison FAQ pairs, registry summaries and site-wide evidence boundaries.`);
