#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pages = [
  { file: "index.html", lang: "en", phrase: "The answers modern teams need.", canonical: "https://aliao.site/" },
  { file: "zh/index.html", lang: "zh-CN", phrase: "现代团队需要的清晰答案。", canonical: "https://aliao.site/zh/", staticLocale: true },
  { file: "ar/index.html", lang: "ar-AE", phrase: "إجابات واضحة للفرق الحديثة.", canonical: "https://aliao.site/ar/", staticLocale: true },
];

const requiredTypes = new Set(["Organization", "WebSite", "SoftwareApplication", "FAQPage"]);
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

  const website = graph.find((item) => item["@type"] === "WebSite");
  const application = graph.find((item) => item["@type"] === "SoftwareApplication");
  const faq = graph.find((item) => item["@type"] === "FAQPage");
  if (website?.inLanguage !== page.lang) failures.push(`${page.file}: WebSite language mismatch`);
  if (application?.inLanguage !== page.lang) failures.push(`${page.file}: SoftwareApplication language mismatch`);
  if (website?.url !== page.canonical) failures.push(`${page.file}: WebSite canonical mismatch`);
  if (!Array.isArray(faq?.mainEntity) || faq.mainEntity.length < 6) failures.push(`${page.file}: incomplete FAQ schema`);
  if (!html.includes(page.phrase)) failures.push(`${page.file}: missing static localized answer content`);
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
