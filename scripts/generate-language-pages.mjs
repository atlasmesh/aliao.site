#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { applyCoreTemplates, applySharedHead, buildStructuredData, faqItems, renderFaqMarkdown } from "./lib/core-components.mjs";
import { canonicalPath, canonicalUrl, normalizeHtmlUrls, normalizeDiscoveryUrls, siteOrigin } from "./lib/canonical-urls.mjs";
import { localizedTextIssues } from "./lib/localization-checks.mjs";
import { applySecondaryMetadata, secondaryPages } from "./lib/secondary-pages.mjs";
import { publicHtmlFiles } from "./lib/static-preview.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(scriptDir, "..");
const { version } = JSON.parse(fs.readFileSync(path.join(projectDir, "package.json"), "utf8"));
// Explicit review date: regeneration alone does not constitute a new review.
const discoveryReviewDate = "2026-11-07";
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
    description: "Aliao AI offers customizable business messaging, customer service and private communities, with iOS, Android and Web apps, hosted plans and private deployment.",
    imageAlt: "Aliao AI business messaging and customer operations platform",
  },
  zh: {
    lang: "zh-CN",
    dir: "ltr",
    locale: "zh-CN",
    root: "zh",
    hreflang: "zh-CN",
    ogLocale: "zh_CN",
    title: "Aliao AI｜可定制的企业IM、客服与私有化部署",
    description: "Aliao AI提供可定制的企业即时通讯（IM）、客服会话与私域社群运营，支持托管方案、iOS、Android与网页端应用及私有化部署。",
    imageAlt: "Aliao AI企业即时通讯与客户运营平台",
  },
  ar: {
    lang: "ar-AE",
    dir: "rtl",
    locale: "ar-AE",
    root: "ar",
    hreflang: "ar-AE",
    ogLocale: "ar_AE",
    title: "Aliao AI — نظام مراسلة أعمال وخدمة عملاء قابل للتخصيص",
    description: "Aliao AI يوفر مراسلة أعمال قابلة للتخصيص وخدمة عملاء وتشغيل مجتمعات خاصة، مع خطط مستضافة وتطبيقات الويب وiOS وAndroid وخيارات النشر الخاص للمؤسسات.",
    imageAlt: "منصة Aliao AI لمراسلة الأعمال وعمليات العملاء",
  },
};

const pages = {
  download: {
    source: "download.html",
    template: "scripts/templates/download.html",
    relPath: "/download",
    localeMeta(locale) {
      return {
        title: locale === "zh" ? "Aliao AI｜应用下载与访问确认" : locale === "ar" ? "Aliao AI — تنزيل التطبيقات وتأكيد الوصول" : "Aliao AI — App Downloads & Access Review",
        description: locale === "zh"
          ? "Aliao AI应用下载与访问参考，涵盖iOS、Android、网页端与管理访问选项；下载渠道、版本、账号权限、部署和可用性需向销售确认。"
          : locale === "ar" ? "Aliao AI يعرض خيارات تطبيقات iOS وAndroid والويب والوصول الإداري؛ قنوات التنزيل والإصدارات وصلاحيات الحسابات وخيارات النشر والتوفر تحتاج إلى تأكيد المبيعات."
            : "Aliao AI application access options for iOS, Android, Web and management; confirm download channels, versions, accounts, deployment and availability with sales.",
        imageAlt: locale === "zh" ? "Aliao AI应用访问选项" : locale === "ar" ? "خيارات الوصول إلى تطبيقات Aliao AI" : "Aliao AI application access options",
      };
    },
  },
  index: {
    source: "index.html",
    relPath: "/",
    localeMeta(locale) {
      const base = locales[locale];
      return {
        title: base.title,
        description: base.description,
        imageAlt: base.imageAlt,
        schemaPath: "",
      };
    },
  },
  features: {
    source: "features.html",
    relPath: "/features",
    localeMeta(locale) {
      return {
        title: locale === "zh" ? "Aliao AI｜企业IM、客服系统与私域运营功能" : locale === "ar" ? "Aliao AI — ميزات مراسلة الأعمال وخدمة العملاء" : "Aliao AI — IM, Customer Service & Community Features",
        description: locale === "zh"
          ? "Aliao AI功能概览，涵盖企业IM、客服系统与私域运营、成长版客户管理和营销自动化，以及扩展接口与部署选项；具体实施范围需向销售确认。"
          : locale === "ar"
            ? "Aliao AI يعرض مراسلة الأعمال وخدمة العملاء والمجتمعات الخاصة وإدارة العملاء وأتمتة الحملات في باقة النمو؛ أكّد التوسعات وخيارات النشر ونطاق التنفيذ مع المبيعات."
            : "Aliao AI covers IM, customer service, private communities, Growth CRM and automation, extensions and deployment; confirm implementation scope with sales.",
        imageAlt: locale === "zh" ? "Aliao AI企业IM与客户运营功能" : locale === "ar" ? "ميزات مراسلة الأعمال وعمليات العملاء في Aliao AI" : "Aliao AI business IM and customer operations features",
        schemaPath: "features",
      };
    },
  },
  faq: {
    source: "faq.html",
    relPath: "/faq",
    localeMeta(locale) {
      return {
        title: locale === "zh" ? "Aliao AI｜企业即时通讯、套餐与部署常见问题" : locale === "ar" ? "Aliao AI — أسئلة مراسلة الأعمال والباقات والنشر" : "Aliao AI — Business IM, Plans & Deployment FAQ",
        description: locale === "zh"
          ? "Aliao AI常见问题涵盖产品范围、套餐额度、渠道集成与部署选项；采购前的数据控制、认证依据与服务条款，以及具体实施范围需向销售确认。"
          : locale === "ar"
            ? "Aliao AI يجيب عن نطاق المنتج وحصص الباقات وتكامل القنوات وخيارات النشر؛ ضوابط البيانات وأدلة الشهادات وشروط الخدمة تحتاج إلى تأكيد المبيعات قبل الشراء."
            : "Aliao AI product, plan and deployment answers; confirm channel integrations, data controls, certification evidence and service terms with sales.",
        imageAlt: locale === "zh" ? "Aliao AI企业即时通讯、套餐与部署常见问题" : locale === "ar" ? "أسئلة Aliao AI عن مراسلة الأعمال والباقات والنشر" : "Aliao AI business IM, plans and deployment FAQ",
        schemaPath: "faq",
      };
    },
  },
  pricing: {
    source: "pricing.html",
    relPath: "/pricing",
    localeMeta(locale) {
      return {
        title: locale === "zh" ? "Aliao AI｜企业IM价格与私有化部署" : locale === "ar" ? "Aliao AI — أسعار مراسلة الأعمال والنشر الخاص" : "Aliao AI — Business IM Pricing & Private Deployment",
        description: locale === "zh"
          ? "Aliao AI入门版、成长版与定制企业版方案比较，涵盖企业IM、AI工具、客户管理与私有化部署；具体集成、实施范围与服务条款需向销售确认。"
          : locale === "ar"
            ? "Aliao AI يقارن باقات البداية والنمو والمؤسسات المخصصة لمراسلة الأعمال والذكاء الاصطناعي وإدارة العملاء والنشر الخاص؛ أكّد النطاق وشروط الخدمة مع المبيعات."
            : "Aliao AI Starter, Growth and custom Enterprise plans cover business IM, AI tools, CRM and private deployment; confirm scope and service terms with sales.",
        imageAlt: locale === "zh" ? "Aliao AI企业IM价格与部署方案" : locale === "ar" ? "أسعار Aliao AI وخيارات النشر" : "Aliao AI business IM pricing and deployment options",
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
    .replace(/href="\/(features|faq|pricing|download)(?:\.html)?([?#][^"]*)?"/g, (_m, p1, p2) => `href="${prefix || ""}/${p1}${p2 || ""}"`)
    .replace(/href="\/"(?![^>]*data-locale-link="en")/g, `href="${localeRootHome}"`)
    ;
};

const canonicalFor = (localeKey, relPath) => {
  const localeRoot = locales[localeKey].root;
  if (relPath === "/") {
    return localeRoot ? `https://www.aliao.ai/${localeRoot}/` : "https://www.aliao.ai/";
  }
  return localeRoot ? `https://www.aliao.ai/${localeRoot}${relPath}` : `https://www.aliao.ai${relPath}`;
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
    isHomepage: pageKey === "index",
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
  const { alternateLinks, canonical, isHomepage, locale, metadata, openGraphLocales } = model;
  const linkBlock = alternateLinks.map(({ hreflang, href }) => `  <link rel="alternate" hreflang="${hreflang}" href="${href}">`);
  const openGraphBlock = openGraphLocales.map((value, index) => `  <meta property="og:locale${index ? ":alternate" : ""}" content="${value}">`);
  const metaValues = [
    ['name="description"', metadata.description],
    ['property="og:title"', metadata.title],
    ['property="og:description"', metadata.description],
    ['property="og:image:alt"', metadata.imageAlt],
    ['name="twitter:title"', metadata.title],
    ['name="twitter:description"', metadata.description],
    ['name="twitter:image:alt"', metadata.imageAlt],
  ];

  let output = html
    .replace('<html lang="en" dir="ltr" data-locale="en">', `<html lang="${locale.lang}" dir="${locale.dir}" data-locale="${locale.locale}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${metadata.title}</title>`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${canonical}">`)
    .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${canonical}">`);

  for (const [selector, value] of metaValues) output = replaceMeta(output, selector, value);

  if (isHomepage) {
    output = output.replace(/^[ \t]*<meta\b[^>]*name=["']google-site-verification["'][^>]*>\r?\n?/gm, "")
      .replace(/<head>/, '<head>\n  <meta name="google-site-verification" content="IEHhHv8XLrS2DHOCiuMsz6KSrvhbuHX-p_mwMB50vjs" />\n  <meta name="google-site-verification" content="9M9V4wEYse_Mb9Ha6JMbMrHN0-if3_lDkGH-CpywY5c" />');
  }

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
      if (stack.some(({ tag, localeLink }) => protectedTags.has(tag) || localeLink)) return token;
      const normalized = token.replace(/\s+/g, " ").trim();
      const translated = normalized ? translate(normalized) : normalized;
      return translated !== normalized ? token.replace(normalized, translated) : token;
    }

    const closing = token.match(/^<\s*\/\s*([a-zA-Z0-9-]+)/);
    if (closing) {
      const tag = closing[1].toLowerCase();
      const index = stack.findLastIndex((entry) => entry.tag === tag);
      if (index >= 0) stack.splice(index, 1);
      return token;
    }

    const opening = token.match(/^<\s*([a-zA-Z0-9-]+)/);
    // Keep template autonyms and their accessible text, just like runtime i18n.
    const localeLink = /\sdata-locale-link\s*=/.test(token) || stack.some((entry) => entry.localeLink);
    const translatedToken = localeLink ? token : token.replace(/\s(aria-label|title|placeholder|alt|content)=("([^"]*)"|'([^']*)')/g, (match, attribute, quoted, doubleValue, singleValue) => {
      // Technical meta values (URLs, locales, robots) are not prose.
      if (attribute === "content" && !/<meta\b[^>]*name=["']keywords["']/i.test(token)) return match;
      const value = doubleValue ?? singleValue;
      const translated = translate(value);
      if (translated === value) return match;
      const quote = quoted[0];
      return ` ${attribute}=${quote}${translated}${quote}`;
    });
    if (opening && !/\/\s*>$/.test(token) && !/^<\s*(meta|link|img|input|br|hr|source|area|base|col|embed|param|track|wbr)\b/i.test(token)) {
      stack.push({ tag: opening[1].toLowerCase(), localeLink });
    }
    return translatedToken;
  }).join("");
};

const checkMode = process.argv.includes("--check");
const sourcePages = new Map(Object.values(pages).map((page) => [page.source, fs.readFileSync(path.join(projectDir, page.template || page.source), "utf8")]));
const drift = [];

for (const localeKey of Object.keys(locales)) {
  const locale = locales[localeKey];
  const translate = localeKey === "en" ? (value) => value : createTranslator(`/${localeKey}/`);

  for (const [pageKey, page] of Object.entries(pages)) {
    const source = sourcePages.get(page.source);
    const model = buildPageModel(localeKey, pageKey, page, translate);

    let html = pageKey === "download" ? source.replace(/<script type="application\/ld\+json" id="structured-data">[\s\S]*?<\/script>/,
      `<script type="application/ld+json" id="structured-data">\n${model.structuredData}\n</script>`) : applyCoreTemplates(source, {
      pageKey,
      structuredData: model.structuredData,
    });
    html = applyPageMetadata(html, model);

    if (localeKey !== "en") {
      html = html.replace(/<script id="i18n-boot">[\s\S]*?<\/script>\n?/, "\n");
      html = html.replace(/^[ \t]*<link rel="preload" href="\/fonts\/geist-latin-wght-normal\.woff2"[^>]*>\r?\n?/m, "");
    }

    html = localizeLinks(html, locale.root);
    // Language choices stay within the same page family.
    html = html.replace(/<a\b[^>]*data-locale-link="([^"]+)"[^>]*>/g, (tag, lang) => {
      const key = lang === "zh-CN" ? "zh" : lang === "ar-AE" ? "ar" : "en";
      const route = canonicalFor(key, page.relPath).replace("https://www.aliao.ai", "");
      return tag.replace(/href="[^"]*"/, `href="${route}"`);
    });
    html = normalizeHtmlUrls(html, model.canonical);
    html = translateHtml(html, translate);
    html = html.replace(/(<span data-current-language>)[^<]*(<\/span>)/g,
      `$1${localeKey === "zh" ? "中文" : localeKey === "ar" ? "العربية" : "EN"}$2`);
    if (localeKey === "zh") {
      // Inline emphasis must not inherit English word separators in Chinese.
      // Preserve spaces around line breaks and the required term AI 智能体.
      html = html.replace(/([\p{Script=Han}\p{L}\p{N}])(<\/(?:strong|b|em)>) +(?=\p{Script=Han})/gu, "$1$2")
        .replace(/([\p{Script=Han}，。！？；：、]) +(?=<(?:strong|b|em)>[\p{Script=Han}\p{L}\p{N}])/gu, "$1");
    }

    html = applySharedHead(html);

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

for (const page of secondaryPages) {
  const outputPath = path.join(projectDir, page.file);
  const source = fs.readFileSync(outputPath, "utf8");
  const output = applySharedHead(applySecondaryMetadata(normalizeHtmlUrls(source, page.canonical), page));
  if (checkMode) {
    if (source !== output) drift.push(page.file);
  } else {
    fs.writeFileSync(outputPath, output);
    console.log(`Generated metadata and schema: ${page.file}`);
  }
}

// These files are also maintained by generation so shared content cannot drift.
const updateFile = (file, transform) => {
  const target = path.join(projectDir, file);
  const source = fs.readFileSync(target, "utf8");
  const output = transform(source);
  if (checkMode) {
    if (source !== output) drift.push(file);
  } else if (source !== output) {
    fs.writeFileSync(target, output);
    console.log(`Updated shared content: ${file}`);
  }
};

// pricing.html is the current full pricing page. The old directory index was
// only a noindex/meta-refresh stub and conflicts with /pricing asset routing.
const obsoletePricingIndex = path.join(projectDir, "pricing/index.html");
if (fs.existsSync(obsoletePricingIndex)) {
  if (checkMode) drift.push("obsolete pricing/index.html conflicts with /pricing");
  else {
    fs.unlinkSync(obsoletePricingIndex);
    console.log("Removed obsolete pricing/index.html redirect stub");
  }
}

for (const [file, title, description] of [
  ["403.html", "Aliao AI｜403 访问受限", "Aliao AI 403 访问受限页面，请联系客服。"],
  ["404.html", "Aliao AI｜404 页面未找到", "Aliao AI页面不存在或已被移动，请返回首页。"],
  ["405.html", "Aliao AI｜405 方法不允许", "Aliao AI 405 方法不允许页面。"],
]) {
  updateFile(file, (source) => normalizeHtmlUrls(source, `${siteOrigin}${canonicalPath(`/${file}`)}`)
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${description}$2`));
}

// Cover every deployed HTML file, including error pages and future pages that
// do not use a template. Respect the same publication exclusions as the audits.
for (const file of publicHtmlFiles(projectDir)) {
  updateFile(file, applySharedHead);
}

// Runtime navigation has both HTML hrefs and quoted route literals. Keep its
// filename comparison keys intact and adapt pathname detection to clean URLs.
for (const file of ["js/shared-header.js", "js/main.js", "js/pricingd-redirect.js"]) {
  updateFile(file, (source) => {
    const base = `${siteOrigin}${file === "js/shared-header.js" ? "/blog/" : "/"}`;
    let output = normalizeHtmlUrls(source, base).replace(/(["'])(\.?\.?\/[^"']*\.html(?:[?#][^"']*)?)\1/g,
      (_match, quote, value) => {
        // Relative subtab routes are reused for both /blog/ and /cases/.
        const clean = value.startsWith(".")
          ? value.replace(/index\.html(?=[?#]|$)/, "").replace(/\.html(?=[?#]|$)/, "")
          : canonicalUrl(value, base);
        return `${quote}${clean}${quote}`;
      });
    if (file === "js/shared-header.js") {
      output = output.replace('pathname.split("/").pop() || "index.html"',
        '(pathname.split("/").pop() || "index").replace(/\\.html$/, "") + ".html"');
    }
    return output;
  });
}

for (const file of ["llms.txt", "llms-full.txt"]) {
  updateFile(file, (source) => {
    let output = normalizeDiscoveryUrls(source).replace(/^Last reviewed: .*$/m,
      `Last reviewed: ${discoveryReviewDate} (${version})`);
    if (file === "llms-full.txt") {
      const definition = /## Product definition\n[\s\S]*?(?=\n## Intended evaluation areas)/;
      if (!definition.test(output)) throw new Error("llms-full.txt: missing Product definition section");
      output = output.replace(definition, () => `## Product definition\n\n${faqItems[0][1]}\n`);
      const section = /## Direct answers\n[\s\S]*?(?=\n## Evidence boundary)/;
      if (!section.test(output)) throw new Error("llms-full.txt: missing Direct answers section");
      output = output.replace(section, () => `## Direct answers\n\n${renderFaqMarkdown()}\n`);
    }
    return output;
  });
}
updateFile("scripts/seo-pages.txt", normalizeDiscoveryUrls);
updateFile("sitemap.xml", normalizeDiscoveryUrls);

// Keep the existing HTML revalidation policy on the final request paths too.
const htmlRoutes = [...Object.values(locales).flatMap((locale) => Object.values(pages)
  .map((page) => canonicalPath(`/${locale.root ? `${locale.root}/` : ""}${page.source}`))),
  ...secondaryPages.map((page) => page.route), "/403", "/404", "/405"].sort();
updateFile("_headers", (source) => source.replace(
  /# HTML: always revalidate[\s\S]*?(?=# Unversioned static files:)/,
  `# HTML: always revalidate so content and metadata updates are not held back.\n# Route list maintained by npm run generate.\n/*.html\n  Cache-Control: public, max-age=0, must-revalidate\n\n${htmlRoutes.map((route) => `${route}\n  Cache-Control: public, max-age=0, must-revalidate\n`).join("\n")}\n`,
));

if (checkMode) {
  if (drift.length) {
    drift.forEach((route) => console.error(`Template drift: ${route}`));
    console.error("Run: node scripts/generate-language-pages.mjs");
    process.exit(1);
  }
  console.log("Generated pages, runtime/discovery URLs, sitemap and HTML header routes are current.");
}
