#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { applyCoreTemplates, buildStructuredData, renderFaqMarkdown } from "./lib/core-components.mjs";
import { localizedTextIssues } from "./lib/localization-checks.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(scriptDir, "..");
// js/i18n.js owns the zh/ar catalogue, including homepage demonstration copy.
// createTranslator evaluates that same source for static HTML and FAQ JSON-LD.
const i18nSource = fs.readFileSync(path.join(projectDir, "js", "i18n.js"), "utf8");

const locales = {
  en: {
    lang: "en",
    dir: "ltr",
    locale: "en",
    root: "",
    hreflang: "en",
    ogLocale: "en_US",
    title: "Aliao AI — Custom IM & Customer Service Systems",
    description: "Aliao AI provides customizable business messaging (IM), customer service and private community operations, with hosted plans, iOS/Android/Web apps and private deployment.",
    ogTitle: "Aliao AI — Custom IM & Customer Service Systems",
    ogDescription: "Customizable business IM, customer service and private community operations, available through hosted plans or private deployment.",
    twitterDescription: "Business IM, customer service, private communities and apps, with hosted and private deployment options.",
    imageAlt: "Aliao AI business messaging and customer operations platform",
  },
  zh: {
    lang: "zh-CN",
    dir: "ltr",
    locale: "zh-CN",
    root: "zh",
    hreflang: "zh-CN",
    ogLocale: "zh_CN",
    title: "Aliao AI｜可定制的企业 IM、客服与私有化部署",
    description: "Aliao AI 提供可定制的企业即时通讯（IM）、客服会话与私域社群运营，支持托管方案、iOS、Android 与网页端应用及私有化部署。",
    ogTitle: "Aliao AI｜可定制的企业 IM 与客服系统",
    ogDescription: "企业 IM、客服会话与私域社群运营，可选择托管方案或私有化部署。",
    twitterDescription: "企业 IM、客服、私域运营与配套应用，支持托管和私有化部署。",
    imageAlt: "Aliao AI 企业即时通讯与客户运营平台",
  },
  ar: {
    lang: "ar-AE",
    dir: "rtl",
    locale: "ar-AE",
    root: "ar",
    hreflang: "ar-AE",
    ogLocale: "ar_AE",
    title: "Aliao AI — نظام مراسلة أعمال وخدمة عملاء قابل للتخصيص",
    description: "توفر Aliao AI مراسلة أعمال قابلة للتخصيص وخدمة عملاء وتشغيل مجتمعات خاصة، مع خطط مستضافة وتطبيقات الويب وiOS وAndroid وخيارات نشر خاص.",
    ogTitle: "Aliao AI — مراسلة أعمال وخدمة عملاء قابلة للتخصيص",
    ogDescription: "مراسلة أعمال وخدمة عملاء وتشغيل مجتمعات خاصة، عبر خطط مستضافة أو نشر خاص.",
    twitterDescription: "مراسلة أعمال وخدمة عملاء ومجتمعات خاصة وتطبيقات، مع استضافة أو نشر خاص.",
    imageAlt: "منصة Aliao AI لمراسلة الأعمال وعمليات العملاء",
  },
};

const pages = {
  index: {
    source: "index.html",
    relPath: "/",
    localeMeta(locale) {
      const base = locales[locale];
      return {
        title: base.title,
        description: base.description,
        ogTitle: base.ogTitle,
        ogDescription: base.ogDescription,
        twitterDescription: base.twitterDescription,
        imageAlt: base.imageAlt,
        schemaPath: "",
      };
    },
  },
  features: {
    source: "features.html",
    relPath: "/features.html",
    localeMeta(locale) {
      return {
        title: locale === "zh" ? "企业 IM、客服与私域运营功能｜Aliao AI" : locale === "ar" ? "ميزات مراسلة الأعمال وخدمة العملاء | Aliao AI" : "Business IM, Customer Service & Community Features | Aliao AI",
        description: locale === "zh"
          ? "了解 Aliao AI 的企业即时通讯、客服与私域运营、成长版客户管理和营销自动化，以及扩展接口与部署选项。"
          : locale === "ar"
            ? "راجع مراسلة الأعمال وخدمة العملاء والمجتمعات الخاصة وإدارة علاقات العملاء وأتمتة الحملات ضمن باقة النمو، وواجهات التوسعة وخيارات النشر في Aliao AI."
            : "Review Aliao AI business messaging, customer service, private communities, Growth plan CRM and campaign automation, extension surfaces and deployment options.",
        ogTitle: locale === "zh" ? "Aliao AI｜企业 IM 与客户运营功能" : locale === "ar" ? "Aliao AI — مراسلة الأعمال وعمليات العملاء" : "Aliao AI — Business IM & Customer Operations",
        ogDescription: locale === "zh"
          ? "查看企业即时通讯、客服、私域社群、客户管理、营销自动化、扩展接口与部署选项。"
          : locale === "ar"
            ? "استعرض المراسلة وخدمة العملاء والمجتمعات الخاصة وإدارة علاقات العملاء والأتمتة وواجهات التوسعة وخيارات النشر."
            : "Explore messaging, customer service, private communities, CRM, automation, APIs and deployment capabilities.",
        twitterDescription: locale === "zh" ? "企业 IM、客服、私域运营、API 与部署能力概览。" : locale === "ar" ? "نظرة على المراسلة وخدمة العملاء والمجتمعات وواجهات API والنشر." : "Business IM, customer operations, APIs, apps and deployment capabilities.",
        imageAlt: locale === "zh" ? "Aliao AI 企业 IM 与客户运营功能" : locale === "ar" ? "ميزات مراسلة الأعمال وعمليات العملاء في Aliao AI" : "Aliao AI business IM and customer operations features",
        schemaPath: "features",
      };
    },
  },
  faq: {
    source: "faq.html",
    relPath: "/faq.html",
    localeMeta(locale) {
      return {
        title: locale === "zh" ? "企业即时通讯、套餐与部署常见问题｜Aliao AI" : locale === "ar" ? "أسئلة مراسلة الأعمال والباقات والنشر | Aliao AI" : "Business IM, Plans & Deployment FAQ | Aliao AI",
        description: locale === "zh"
          ? "了解 Aliao AI 的产品范围、套餐额度、渠道集成、部署选项，以及采购前需确认的数据控制、认证与服务条款。"
          : locale === "ar"
            ? "إجابات عن نطاق Aliao AI وحصص الباقات وتكامل القنوات وخيارات النشر وضوابط البيانات والشهادات وشروط الخدمة المطلوب تأكيدها قبل الشراء."
            : "Answers about Aliao AI product scope, plan allowances, channel integrations, deployment and the data controls, certifications and service terms to confirm before purchase.",
        ogTitle: locale === "zh" ? "Aliao AI｜企业即时通讯、套餐与部署问答" : locale === "ar" ? "Aliao AI — أسئلة المراسلة والباقات والنشر" : "Aliao AI — Business IM, Plans & Deployment FAQ",
        ogDescription: locale === "zh"
          ? "关于产品、套餐、集成与部署的解答，以及演示内容与采购承诺的区别。"
          : locale === "ar"
            ? "إجابات عن المنتج والباقات والتكامل والنشر، والفرق بين العروض التوضيحية والالتزامات التعاقدية."
            : "Answers about products, plans, integrations, deployment and the distinction between demonstrations and contractual commitments.",
        twitterDescription: locale === "zh" ? "了解产品范围、套餐、部署与采购确认事项。" : locale === "ar" ? "إجابات عن نطاق المنتج والباقات والنشر وما ينبغي تأكيده قبل الشراء." : "Review product scope, plans, deployment and procurement confirmation requirements.",
        imageAlt: locale === "zh" ? "Aliao AI 企业即时通讯、套餐与部署常见问题" : locale === "ar" ? "أسئلة Aliao AI عن مراسلة الأعمال والباقات والنشر" : "Aliao AI business IM, plans and deployment FAQ",
        schemaPath: "faq",
      };
    },
  },
  pricing: {
    source: "pricing.html",
    relPath: "/pricing.html",
    localeMeta(locale) {
      return {
        title: locale === "zh" ? "企业 IM 价格与私有化部署｜Aliao AI" : locale === "ar" ? "أسعار مراسلة الأعمال والنشر الخاص | Aliao AI" : "Business IM Pricing & Private Deployment | Aliao AI",
        description: locale === "zh"
          ? "比较 Aliao AI 入门版、成长版与定制企业版，覆盖企业即时通讯、AI 工具、客户管理与私有化部署。"
          : locale === "ar"
            ? "قارن باقات البداية والنمو والمؤسسات المخصصة من Aliao AI لمراسلة الأعمال وأدوات الذكاء الاصطناعي وإدارة علاقات العملاء والنشر الخاص."
            : "Compare Aliao AI Starter, Growth and custom Enterprise options for business messaging, AI tools, customer CRM and private deployment.",
        ogTitle: locale === "zh" ? "Aliao AI｜企业 IM 价格与部署方案" : locale === "ar" ? "Aliao AI — الأسعار وخيارات النشر" : "Aliao AI — IM Pricing & Deployment Options",
        ogDescription: locale === "zh"
          ? "已公开的入门版与成长版价格，以及定制企业版和私有化部署选项。"
          : locale === "ar"
            ? "الأسعار المنشورة لباقتي البداية والنمو، وخيارات باقة المؤسسات المخصصة والنشر الخاص."
            : "Published Starter and Growth pricing, plus custom Enterprise and private deployment options.",
        twitterDescription: locale === "zh" ? "查看入门版、成长版、定制企业版与私有化部署。" : locale === "ar" ? "راجع باقات البداية والنمو والمؤسسات المخصصة وخيارات النشر الخاص." : "Review Starter, Growth, custom Enterprise and private deployment options.",
        imageAlt: locale === "zh" ? "Aliao AI 企业 IM 价格与部署方案" : locale === "ar" ? "أسعار Aliao AI وخيارات النشر" : "Aliao AI business IM pricing and deployment options",
        schemaPath: "pricing",
      };
    },
  },
};

const createTranslator = (pathname) => {
  const classList = { add() {}, remove() {} };
  const location = { pathname };
  const sandbox = {
    window: {},
    location,
    localStorage: { setItem() {} },
    NodeFilter: { SHOW_TEXT: 4 },
    document: {
      title: "",
      body: {},
      documentElement: { lang: "en", dir: "ltr", dataset: {}, classList },
      querySelector: () => null,
      querySelectorAll: () => [],
      createTreeWalker: () => ({ currentNode: null, nextNode: () => false }),
    },
  };
  sandbox.window.location = location;
  vm.runInNewContext(i18nSource, sandbox, { filename: "js/i18n.js" });
  const { t, config } = sandbox.window.AliaoI18n;
  return (value) => {
    const translated = t(value);
    const issues = localizedTextIssues(translated, config.lang, "js/i18n.js translation");
    if (issues.length) throw new Error(issues.join("\n"));
    return translated;
  };
};

const replaceMeta = (html, selector, value) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return html.replace(new RegExp(`(<meta ${escaped} content=")[^"]*(")`), `$1${value}$2`);
};

const localizeLinks = (html, localeRoot) => {
  const prefix = localeRoot ? `/${localeRoot}` : "";
  const localeRootHome = localeRoot ? `/${localeRoot}/` : "/";

  return html
    .replace(/href="\/index\.html#([^"]*)"/g, `href="${prefix ? `${prefix}/` : "/"}#$1"`)
    .replace(/href="\/#([^"]*)"/g, `href="${prefix || ""}/#$1"`)
    .replace(/href="\/(features|faq|pricing)\.html(#[^"]*)?"/g, (_m, p1, p2) => `href="${prefix || ""}/${p1}.html${p2 || ""}"`)
    .replace(/href="\/"(?![^>]*data-locale-link="en")/g, `href="${localeRootHome}"`)
    ;
};

const canonicalFor = (localeKey, relPath) => {
  const localeRoot = locales[localeKey].root;
  if (relPath === "/") {
    return localeRoot ? `https://aliao.site/${localeRoot}/` : "https://aliao.site/";
  }
  return localeRoot ? `https://aliao.site/${localeRoot}${relPath}` : `https://aliao.site${relPath}`;
};

const buildPageModel = (localeKey, pageKey, page, translate) => {
  const locale = locales[localeKey];
  const metadata = {
    ...page.localeMeta(localeKey),
    lang: locale.lang,
  };
  const canonical = canonicalFor(localeKey, page.relPath);
  const siteUrl = canonicalFor(localeKey, "/");
  const alternateLinks = Object.entries(locales).map(([key, alternateLocale]) => ({
    hreflang: alternateLocale.hreflang,
    href: canonicalFor(key, page.relPath),
  }));
  alternateLinks.push({ hreflang: "x-default", href: canonicalFor("en", page.relPath) });

  return {
    canonical,
    locale,
    metadata,
    alternateLinks,
    openGraphLocales: [
      locale.ogLocale,
      ...Object.entries(locales)
        .filter(([key]) => key !== localeKey)
        .map(([, alternateLocale]) => alternateLocale.ogLocale),
    ],
    structuredData: buildStructuredData({
      canonicalUrl: canonical,
      description: metadata.description,
      lang: metadata.lang,
      pageKey,
      pageTitle: metadata.title,
      siteDescription: locale.description,
      siteUrl,
      translate,
    }),
  };
};

const applyPageMetadata = (html, model) => {
  const { alternateLinks, canonical, locale, metadata, openGraphLocales } = model;
  const linkBlock = alternateLinks.map(({ hreflang, href }) => `  <link rel="alternate" hreflang="${hreflang}" href="${href}">`);
  const openGraphBlock = openGraphLocales.map((value, index) => `  <meta property="og:locale${index ? ":alternate" : ""}" content="${value}">`);
  const metaValues = [
    ['name="description"', metadata.description],
    ['property="og:title"', metadata.ogTitle],
    ['property="og:description"', metadata.ogDescription],
    ['property="og:image:alt"', metadata.imageAlt],
    ['name="twitter:title"', metadata.ogTitle],
    ['name="twitter:description"', metadata.twitterDescription],
    ['name="twitter:image:alt"', metadata.imageAlt],
  ];

  let output = html
    .replace('<html lang="en" dir="ltr" data-locale="en">', `<html lang="${locale.lang}" dir="${locale.dir}" data-locale="${locale.locale}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${metadata.title}</title>`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${canonical}">`)
    .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${canonical}">`);

  for (const [selector, value] of metaValues) output = replaceMeta(output, selector, value);

  return output
    .replace(/^[ \t]*<link rel="alternate"[^>]*hreflang[^>]*>\r?\n?/gm, "")
    .replace(/\n[ \t]*(<meta property="og:type")/, "\n  $1")
    .replace(/(<link rel="canonical"[^>]*>)/, `$1\n${linkBlock.join("\n")}`)
    .replace(/^[ \t]*<meta property="og:locale(?::alternate)?"[^>]*>\r?\n?/gm, "")
    .replace(/(<meta property="og:image"[^>]*>)/, `$1\n${openGraphBlock.join("\n")}`);
};

const translateHtml = (html, translate) => {
  const protectedTags = new Set(["script", "style", "pre", "code"]);
  const stack = [];

  return (html.match(/<!--[\s\S]*?-->|<![^>]*>|<[^>]+>|[^<]+/g) || []).map((token) => {
    if (!token.startsWith("<")) {
      if (stack.some((tag) => protectedTags.has(tag))) return token;
      const normalized = token.replace(/\s+/g, " ").trim();
      const translated = normalized ? translate(normalized) : normalized;
      return translated !== normalized ? token.replace(normalized, translated) : token;
    }

    const closing = token.match(/^<\s*\/\s*([a-zA-Z0-9-]+)/);
    if (closing) {
      const tag = closing[1].toLowerCase();
      const index = stack.lastIndexOf(tag);
      if (index >= 0) stack.splice(index, 1);
      return token;
    }

    const opening = token.match(/^<\s*([a-zA-Z0-9-]+)/);
    const translatedToken = token.replace(/\s(aria-label|title|placeholder|alt|content)=("([^"]*)"|'([^']*)')/g, (match, attribute, quoted, doubleValue, singleValue) => {
      // Technical meta values (URLs, locales, robots) are not prose.
      if (attribute === "content" && !/<meta\b[^>]*name=["']keywords["']/i.test(token)) return match;
      const value = doubleValue ?? singleValue;
      const translated = translate(value);
      if (translated === value) return match;
      const quote = quoted[0];
      return ` ${attribute}=${quote}${translated}${quote}`;
    });
    if (opening && !/\/\s*>$/.test(token) && !/^<\s*(meta|link|img|input|br|hr|source|area|base|col|embed|param|track|wbr)\b/i.test(token)) {
      stack.push(opening[1].toLowerCase());
    }
    return translatedToken;
  }).join("");
};

const checkMode = process.argv.includes("--check");
const sourcePages = new Map(Object.values(pages).map((page) => [page.source, fs.readFileSync(path.join(projectDir, page.source), "utf8")]));
const drift = [];

for (const localeKey of Object.keys(locales)) {
  const locale = locales[localeKey];
  const translate = localeKey === "en" ? (value) => value : createTranslator(`/${localeKey}/`);

  for (const [pageKey, page] of Object.entries(pages)) {
    const source = sourcePages.get(page.source);
    const model = buildPageModel(localeKey, pageKey, page, translate);

    let html = applyCoreTemplates(source, {
      pageKey,
      structuredData: model.structuredData,
    });
    html = applyPageMetadata(html, model);

    if (localeKey !== "en") {
      html = html.replace(/<script id="i18n-boot">[\s\S]*?<\/script>\n?/, "\n");
      html = html.replace(/^[ \t]*<link rel="preload" href="\/fonts\/geist-latin-wght-normal\.woff2"[^>]*>\r?\n?/m, "");
    }

    html = localizeLinks(html, locale.root);
    html = translateHtml(html, translate);

    const outputDir = path.join(projectDir, locale.root ? locale.root : ".");
    const outputPath = path.join(outputDir, page.source);
    const route = locale.root ? `/${locale.root}${page.relPath}` : page.relPath;
    if (checkMode) {
      const current = fs.existsSync(outputPath) ? fs.readFileSync(outputPath, "utf8") : "";
      if (current !== html) drift.push(route);
    } else {
      fs.mkdirSync(outputDir, { recursive: true });
      fs.writeFileSync(outputPath, html);
      console.log(`Generated ${route} (${locale.lang})`);
    }
  }
}

const discoveryPath = path.join(projectDir, "llms-full.txt");
const discoverySource = fs.readFileSync(discoveryPath, "utf8");
const answersSection = /## Direct answers\n[\s\S]*?(?=\n## Evidence boundary)/;
if (!answersSection.test(discoverySource)) throw new Error("llms-full.txt: missing Direct answers section");
const discoveryOutput = discoverySource.replace(answersSection, () => `## Direct answers\n\n${renderFaqMarkdown()}\n`);
if (checkMode) {
  if (discoverySource !== discoveryOutput) drift.push("llms-full.txt FAQ");
} else {
  fs.writeFileSync(discoveryPath, discoveryOutput);
  console.log("Generated llms-full.txt FAQ");
}

if (checkMode) {
  if (drift.length) {
    drift.forEach((route) => console.error(`Template drift: ${route}`));
    console.error("Run: node scripts/generate-language-pages.mjs");
    process.exit(1);
  }
  console.log("Core templates, localized pages and llms-full.txt FAQ are current.");
}
