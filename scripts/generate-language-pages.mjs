#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(scriptDir, "..");
const i18nSource = fs.readFileSync(path.join(projectDir, "js", "i18n.js"), "utf8");

const locales = {
  en: {
    lang: "en",
    dir: "ltr",
    locale: "en",
    root: "",
    canonical: "https://aliao.site/",
    title: "Aliao AI — The AI Communication Platform for Modern Teams",
    description: "Aliao AI unifies AI messaging, AI agents, customer engagement, private communities, CRM and marketing automation in one intelligent communication platform.",
    ogTitle: "Aliao AI — The AI Communication Platform",
    ogDescription: "One intelligent platform for messaging, AI agents, customer growth and marketing automation.",
    twitterDescription: "AI powers every conversation.",
  },
  zh: {
    lang: "zh-CN",
    dir: "ltr",
    locale: "zh-CN",
    root: "zh",
    canonical: "https://aliao.site/zh/",
    title: "Aliao AI｜面向现代团队的 AI 通讯平台",
    description: "Aliao AI 将 AI 即时通讯、AI Agent、客户运营、私域社群、CRM 与营销自动化统一在一个智能平台中。",
    ogTitle: "Aliao AI — AI 通讯平台",
    ogDescription: "一个平台，统一 AI 通讯、AI Agent、客户增长与营销自动化。",
    twitterDescription: "让 AI 驱动每一次对话。",
  },
  ar: {
    lang: "ar-AE",
    dir: "rtl",
    locale: "ar-AE",
    root: "ar",
    canonical: "https://aliao.site/ar/",
    title: "Aliao AI — منصة التواصل بالذكاء الاصطناعي للفرق الحديثة",
    description: "تجمع Aliao AI المراسلة الذكية ووكلاء الذكاء الاصطناعي وتفاعل العملاء والمجتمعات الخاصة وإدارة علاقات العملاء وأتمتة التسويق في منصة واحدة.",
    ogTitle: "Aliao AI — منصة التواصل بالذكاء الاصطناعي",
    ogDescription: "منصة واحدة للمراسلة الذكية والوكلاء ونمو العملاء وأتمتة التسويق.",
    twitterDescription: "الذكاء الاصطناعي يدعم كل محادثة.",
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
        schemaPath: "",
      };
    },
  },
  features: {
    source: "features.html",
    relPath: "/features.html",
    localeMeta(locale) {
      return {
        title: locale === "zh" ? "Aliao AI — 功能矩阵" : locale === "ar" ? "Aliao AI — شبكة الميزات" : "Aliao AI — Feature Grid",
        description: locale === "zh"
          ? "浏览 Aliao AI 的核心能力矩阵：AI Messaging、客户增长、AI Marketing、AI Agents 与 Team Collaboration。"
          : locale === "ar"
            ? "استعرض بنية قدرات Aliao AI الأساسية: المراسلة الذكية والذكاء الاصطناعي ونمو العملاء والعملاء عبر الوكلاء والتعاون الجماعي."
            : "Browse Aliao AI's core platform modules: AI Messaging, Customer Growth, AI Marketing, AI Agents and Team Collaboration.",
        ogTitle: locale === "zh" ? "Aliao AI — 功能矩阵" : locale === "ar" ? "Aliao AI — شبكة الميزات" : "Aliao AI — Feature Grid",
        ogDescription: locale === "zh"
          ? "一站式体验 Aliao AI 的企业级 AI 通讯能力与增长引擎。"
          : locale === "ar"
            ? "استعرض قدرة منصة AI الاتصالية الشاملة على مواءمة الرسائل والعمالة الذكية والنمو."
            : "Discover Aliao AI’s enterprise AI communication modules and growth engine.",
        twitterDescription: locale === "zh" ? "AI 驱动的完整产品矩阵。" : locale === "ar" ? "مجموعة منتظمة لمكونات منصة AI الاتصالية." : "Product modules designed for AI-first organizations.",
        schemaPath: "features",
      };
    },
  },
  faq: {
    source: "faq.html",
    relPath: "/faq.html",
    localeMeta(locale) {
      return {
        title: locale === "zh" ? "Aliao AI — 常见问题" : locale === "ar" ? "Aliao AI — الأسئلة الشائعة" : "Aliao AI — FAQ",
        description: locale === "zh"
          ? "了解 Aliao AI 与传统聊天工具的区别、AI 能力边界、渠道覆盖与部署方式。"
          : locale === "ar"
            ? "اعرف الفرق بين Aliao AI وأدوات الدردشة التقليدية، نطاقات قدرات الذكاء الاصطناعي، قنوات الاتصال وخيارات النشر."
            : "Learn how Aliao AI differs from traditional chat, AI capabilities, channel coverage and deployment options.",
        ogTitle: locale === "zh" ? "Aliao AI — 常见问题" : locale === "ar" ? "Aliao AI — الأسئلة الشائعة" : "Aliao AI — FAQ",
        ogDescription: locale === "zh"
          ? "Aliao AI 如何支撑 AI 客户增长、沟通自动化和跨渠道触达？这里有清晰解答。"
          : locale === "ar"
            ? "كيف تدعم Aliao AI نمو العملاء والتواصل والأتمتة عبر القنوات؟ ستجد هنا إجابات واضحة."
            : "How does Aliao AI support AI customer growth, communication automation, and multi-channel journeys? Clear answers here.",
        twitterDescription: locale === "zh" ? "一分钟答疑，快速判断是否是你的 AI 时代协作平台。" : locale === "ar" ? "إجابات مركزة تساعدك على اتخاذ قرار سريع." : "Fast answers to evaluate your AI communication platform.",
        schemaPath: "faq",
      };
    },
  },
  pricing: {
    source: "pricing.html",
    relPath: "/pricing.html",
    localeMeta(locale) {
      return {
        title: locale === "zh" ? "Aliao AI — 价格方案" : locale === "ar" ? "Aliao AI — خطط التسعير" : "Aliao AI — Pricing",
        description: locale === "zh"
          ? "按团队规模与成长阶段选择方案：免费起步、团队协作与企业版，支持年度折扣。"
          : locale === "ar"
            ? "اختر الخطة التي تناسب حجم فريقك ومرحلة النمو: البدء المجاني والباقات المؤسسية مع خصم سنوي."
            : "Choose the plan that fits your team size and growth stage: free, pro, and enterprise with annual pricing options.",
        ogTitle: locale === "zh" ? "Aliao AI — 价格与部署方案" : locale === "ar" ? "Aliao AI — الخطط والأسعار" : "Aliao AI — Pricing",
        ogDescription: locale === "zh"
          ? "透明计费：AI 即时通讯、AI 助手能力与可扩展企业功能。"
          : locale === "ar"
            ? "أسعار واضحة: مراسلة AI ومساعدات AI ومزايا تشغيلية جاهزة للتوسع المؤسسي."
            : "Transparent pricing for secure AI messaging, built-in AI assistance, and enterprise-scale collaboration.",
        twitterDescription: locale === "zh" ? "从免费到企业版，按需扩展。" : locale === "ar" ? "من النسخة المجانية إلى المؤسسة، مع التوسع حسب الطلب." : "From free start to enterprise scale with controlled expansion.",
        schemaPath: "pricing",
      };
    },
  },
};

const faqItems = [
  ["What is Aliao AI?", "Aliao AI is a unified communication platform combining business messaging, AI agents, customer engagement, private communities, CRM and marketing automation. It replaces fragmented point solutions with one context-aware system."],
  ["Is Aliao another team chat app?", "No. Messaging is the interaction layer, but Aliao connects every conversation to customer intelligence, knowledge, workflows and autonomous agents. It is designed as an AI communication operating system."],
  ["Which customer channels does Aliao support?", "Aliao brings together native messaging, WhatsApp, Telegram, email, SMS, push notifications and in-app conversations, with more channels available through APIs and webhooks."],
  ["Can we deploy Aliao in our own infrastructure?", "Yes. Enterprise customers can choose Aliao Cloud, dedicated regional hosting, private VPC or on-premise deployment based on their security and compliance requirements."],
  ["How does Aliao protect our data when using AI?", "Customer data is not used to train shared models by default. Enterprise controls include approved model routing, data residency, retention policies, human approval gates and complete audit trails."],
  ["Can developers build custom agents and integrations?", "Yes. Use Agent Studio, APIs, webhooks, tool calling, plugins and MCP to build agents that connect with your existing stack and business processes."],
];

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
  return sandbox.window.AliaoI18n.t;
};

const replaceMeta = (html, selector, value) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return html.replace(new RegExp(`(<meta ${escaped} content=")[^"]*(")`), `$1${value}$2`);
};

const structuredData = (localeMeta, translate, canonicalUrl) => {
  const baseUrl = "https://aliao.site/";
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${baseUrl}#organization`,
        name: "Aliao AI",
        url: baseUrl,
        email: "hello@aliao.site",
        description: localeMeta.description,
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}#website`,
        url: canonicalUrl,
        name: "Aliao AI",
        inLanguage: localeMeta.lang,
        publisher: { "@id": `${baseUrl}#organization` },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${baseUrl}#software`,
        name: "Aliao AI",
        alternateName: "Aliao AI Communication Platform",
        url: canonicalUrl,
        inLanguage: localeMeta.lang,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web, iOS, Android, macOS, Windows",
        description: localeMeta.description,
        brand: { "@id": `${baseUrl}#organization` },
        featureList: ["AI Messaging", "AI Agents", "Customer Engagement", "Private Communities", "AI CRM", "Marketing Automation"],
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD", description: translate("Free to start · No credit card required · Setup in minutes") },
      },
      {
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        url: `${canonicalUrl}#faq`,
        inLanguage: localeMeta.lang,
        mainEntity: faqItems.map(([question, answer]) => ({
          "@type": "Question",
          name: translate(question),
          acceptedAnswer: { "@type": "Answer", text: translate(answer) },
        })),
      },
    ],
  }, null, 2);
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

const addAlternateLinks = (html, relPath) => {
  const linkBlock = [
    `  <link rel="alternate" hreflang="en" href="${canonicalFor("en", relPath)}">`,
    `  <link rel="alternate" hreflang="zh-CN" href="${canonicalFor("zh", relPath)}">`,
    `  <link rel="alternate" hreflang="ar-AE" href="${canonicalFor("ar", relPath)}">`,
    `  <link rel="alternate" hreflang="x-default" href="${canonicalFor("en", relPath)}">`,
  ];

  return html.replace(/<link rel="alternate"[^>]*hreflang[^>]*>\n?/g, "").replace(/(<link rel="canonical"[^>]*>)/, `$1\n${linkBlock.join("\n")}`);
};

const makeCanonical = (locale, relPath) => {
  const root = locales[locale].root ? `/${locales[locale].root}` : "";
  if (relPath === "/") {
    return `https://aliao.site${root || ""}/`;
  }
  return locales[locale].root ? `https://aliao.site/${locales[locale].root}${relPath}` : `https://aliao.site${relPath}`;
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
    const translatedToken = token.replace(/\s(aria-label|title|placeholder)=("([^"]*)"|'([^']*)')/g, (match, attribute, quoted, doubleValue, singleValue) => {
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

for (const localeKey of Object.keys(locales)) {
  if (localeKey === "en") continue;
  const locale = locales[localeKey];
  const translate = createTranslator(`/${localeKey === "en" ? "" : `${localeKey}/`}`);

  for (const [pageKey, page] of Object.entries(pages)) {
    const sourcePath = path.join(projectDir, page.source);
    const source = fs.readFileSync(sourcePath, "utf8");
    const pageMeta = page.localeMeta(localeKey);
    const localeMeta = {
      ...pageMeta,
      lang: locale.lang,
    };
    const canonical = makeCanonical(localeKey, page.relPath);
    const canonicalTag = `<link rel="canonical" href="${canonical}">`;
    const ogUrlTag = `<meta property="og:url" content="${canonical}">`;

    let html = source
      .replace('<html lang="en" dir="ltr" data-locale="en">', `<html lang="${locale.lang}" dir="${locale.dir}" data-locale="${locale.locale}">`)
      .replace(/<title>[^<]*<\/title>/, `<title>${localeMeta.title}</title>`)
      .replace(/<link rel="canonical" href="[^"]*">/, canonicalTag)
      .replace(/<meta property="og:url" content="[^"]*">/, ogUrlTag)
      .replace(/<script id="i18n-boot">[\s\S]*?<\/script>\n?/, "\n")
      .replace(/<script type="application\/ld\+json" id="structured-data">[\s\S]*?<\/script>/, `<script type="application/ld+json" id="structured-data">\n${structuredData(localeMeta, translate, canonical)}\n</script>`)
      .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${localeMeta.description}">`)
      .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${localeMeta.ogTitle}">`)
      .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${localeMeta.ogDescription}">`)
      .replace(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${localeMeta.ogTitle}">`)
      .replace(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${localeMeta.twitterDescription}">`);

    html = replaceMeta(html, 'name="description"', localeMeta.description);
    html = replaceMeta(html, 'property="og:title"', localeMeta.ogTitle);
    html = replaceMeta(html, 'property="og:description"', localeMeta.ogDescription);
    html = replaceMeta(html, 'name="twitter:title"', localeMeta.ogTitle);
    html = replaceMeta(html, 'name="twitter:description"', localeMeta.twitterDescription);
    html = localizeLinks(html, locale.root);
    html = addAlternateLinks(html, page.relPath);
    html = translateHtml(html, translate);

    const outputDir = path.join(projectDir, locale.root ? locale.root : ".");
    const outputPath = path.join(outputDir, page.source);
    fs.mkdirSync(outputDir, { recursive: true });
    fs.writeFileSync(outputPath, html);
    const route = locale.root ? `/${locale.root}${page.relPath}` : page.relPath;
    console.log(`Generated ${route} (${locale.lang})`);
  }
}
