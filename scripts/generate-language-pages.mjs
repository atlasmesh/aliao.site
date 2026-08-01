#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(scriptDir, "..");
const sourcePath = path.join(projectDir, "index.html");
const source = fs.readFileSync(sourcePath, "utf8");
const i18nSource = fs.readFileSync(path.join(projectDir, "js", "i18n.js"), "utf8");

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

const faqItems = [
  ["What is Aliao AI?", "Aliao AI is a unified communication platform combining business messaging, AI agents, customer engagement, private communities, CRM and marketing automation. It replaces fragmented point solutions with one context-aware system."],
  ["Is Aliao another team chat app?", "No. Messaging is the interaction layer, but Aliao connects every conversation to customer intelligence, knowledge, workflows and autonomous agents. It is designed as an AI communication operating system."],
  ["Which customer channels does Aliao support?", "Aliao brings together native messaging, WhatsApp, Telegram, email, SMS, push notifications and in-app conversations, with more channels available through APIs and webhooks."],
  ["Can we deploy Aliao in our own infrastructure?", "Yes. Enterprise customers can choose Aliao Cloud, dedicated regional hosting, private VPC or on-premise deployment based on their security and compliance requirements."],
  ["How does Aliao protect our data when using AI?", "Customer data is not used to train shared models by default. Enterprise controls include approved model routing, data residency, retention policies, human approval gates and complete audit trails."],
  ["Can developers build custom agents and integrations?", "Yes. Use Agent Studio, APIs, webhooks, tool calling, plugins and MCP to build agents that connect with your existing stack and business processes."],
];

const structuredData = (locale, translate) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://aliao.site/#organization",
      name: "Aliao AI",
      url: "https://aliao.site/",
      email: "hello@aliao.site",
      description: locale.description,
    },
    {
      "@type": "WebSite",
      "@id": "https://aliao.site/#website",
      url: locale.canonical,
      name: "Aliao AI",
      inLanguage: locale.lang,
      publisher: { "@id": "https://aliao.site/#organization" },
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://aliao.site/#software",
      name: "Aliao AI",
      alternateName: "Aliao AI Communication Platform",
      url: locale.canonical,
      inLanguage: locale.lang,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web, iOS, Android, macOS, Windows",
      description: locale.description,
      brand: { "@id": "https://aliao.site/#organization" },
      featureList: ["AI Messaging", "AI Agents", "Customer Engagement", "Private Communities", "AI CRM", "Marketing Automation"],
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD", description: translate("Free to start · No credit card required · Setup in minutes") },
    },
    {
      "@type": "FAQPage",
      "@id": `${locale.canonical}#faq`,
      url: `${locale.canonical}#faq`,
      inLanguage: locale.lang,
      mainEntity: faqItems.map(([question, answer]) => ({
        "@type": "Question",
        name: translate(question),
        acceptedAnswer: { "@type": "Answer", text: translate(answer) },
      })),
    },
  ],
});

const replaceMeta = (html, selector, value) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return html.replace(new RegExp(`(<meta ${escaped} content=")[^"]*(")`), `$1${value}$2`);
};

for (const [directory, locale] of Object.entries(locales)) {
  const translate = createTranslator(`/${directory}/`);
  let html = source
    .replace('<html lang="en" dir="ltr" data-locale="en">', `<html lang="${locale.lang}" dir="${locale.dir}" data-locale="${locale.locale}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${locale.title}</title>`)
    .replace('<link rel="canonical" href="https://aliao.site/">', `<link rel="canonical" href="${locale.canonical}">`)
    .replace('<meta property="og:url" content="https://aliao.site/">', `<meta property="og:url" content="${locale.canonical}">`)
    .replace(/\s*<script id="i18n-boot">[\s\S]*?<\/script>\n/, "\n");

  html = replaceMeta(html, 'name="description"', locale.description);
  html = replaceMeta(html, 'property="og:title"', locale.ogTitle);
  html = replaceMeta(html, 'property="og:description"', locale.ogDescription);
  html = replaceMeta(html, 'name="twitter:title"', locale.ogTitle);
  html = replaceMeta(html, 'name="twitter:description"', locale.twitterDescription);
  html = html.replace(
    /<script type="application\/ld\+json" id="structured-data">[\s\S]*?<\/script>/,
    `<script type="application/ld+json" id="structured-data">\n${JSON.stringify(structuredData(locale, translate), null, 2)}\n  </script>`,
  );
  html = translateHtml(html, translate);

  const outputDir = path.join(projectDir, directory);
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, "index.html"), html);
  console.log(`Generated /${directory}/ (${locale.lang})`);
}
