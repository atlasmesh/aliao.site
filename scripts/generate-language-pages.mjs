#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(scriptDir, "..");
const sourcePath = path.join(projectDir, "index.html");
const source = fs.readFileSync(sourcePath, "utf8");

const locales = {
  zh: {
    lang: "zh-CN",
    dir: "ltr",
    locale: "zh-CN",
    canonical: "https://aliao.site/zh/",
    title: "Aliao AI｜面向现代团队的 AI 通讯平台",
    description: "Aliao AI 将 AI 即时通讯、AI Agent、客户运营、私域社群、CRM 与营销自动化统一在一个智能平台中。",
    ogTitle: "Aliao AI｜AI 通讯平台",
    ogDescription: "一个平台，统一 AI 通讯、AI Agent、客户增长与营销自动化。",
    twitterDescription: "让 AI 驱动每一次对话。",
  },
  ar: {
    lang: "ar-AE",
    dir: "rtl",
    locale: "ar-AE",
    canonical: "https://aliao.site/ar/",
    title: "Aliao AI — منصة التواصل بالذكاء الاصطناعي للفرق الحديثة",
    description: "تجمع Aliao AI المراسلة الذكية ووكلاء الذكاء الاصطناعي وتفاعل العملاء والمجتمعات الخاصة وإدارة علاقات العملاء وأتمتة التسويق في منصة واحدة.",
    ogTitle: "Aliao AI — منصة التواصل بالذكاء الاصطناعي",
    ogDescription: "منصة واحدة للمراسلة الذكية والوكلاء ونمو العملاء وأتمتة التسويق.",
    twitterDescription: "الذكاء الاصطناعي يدعم كل محادثة.",
  },
};

const replaceMeta = (html, selector, value) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return html.replace(new RegExp(`(<meta ${escaped} content=")[^"]*(")`), `$1${value}$2`);
};

for (const [directory, locale] of Object.entries(locales)) {
  let html = source
    .replace('<html lang="en" dir="ltr" data-locale="en">', `<html lang="${locale.lang}" dir="${locale.dir}" data-locale="${locale.locale}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${locale.title}</title>`)
    .replace('<link rel="canonical" href="https://aliao.site/">', `<link rel="canonical" href="${locale.canonical}">`)
    .replace('<meta property="og:url" content="https://aliao.site/">', `<meta property="og:url" content="${locale.canonical}">`)
    .replace('"url": "https://aliao.site/"', `"url": "${locale.canonical}"`)
    .replace('"inLanguage": "en"', `"inLanguage": "${locale.lang}"`)
    .replace('"description": "The AI Communication Platform for Modern Teams."', `"description": ${JSON.stringify(locale.description)}`);

  html = replaceMeta(html, 'name="description"', locale.description);
  html = replaceMeta(html, 'property="og:title"', locale.ogTitle);
  html = replaceMeta(html, 'property="og:description"', locale.ogDescription);
  html = replaceMeta(html, 'name="twitter:title"', locale.ogTitle);
  html = replaceMeta(html, 'name="twitter:description"', locale.twitterDescription);

  const outputDir = path.join(projectDir, directory);
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, "index.html"), html);
  console.log(`Generated /${directory}/ (${locale.lang})`);
}
