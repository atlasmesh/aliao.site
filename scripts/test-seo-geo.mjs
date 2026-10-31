import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { faqItems } from "./lib/core-components.mjs";
import { metadataIssues, readHead, schemaIssues, publicClaimIssues, factSummaryIssues, salesConfirmation } from "./lib/seo-geo-checks.mjs";
import { secondaryPages, secondaryLocales, secondarySchemaIssues } from "./lib/secondary-pages.mjs";
import { localizationIssues } from "./lib/localization-checks.mjs";

const root = new URL("../", import.meta.url);
const read = (file) => fs.readFileSync(new URL(file, root), "utf8");
const locales = [
  { lang: "en", prefix: "", hreflang: "en", ogLocale: "en_US" },
  { lang: "zh-CN", prefix: "/zh", hreflang: "zh-CN", ogLocale: "zh_CN" },
  { lang: "ar-AE", prefix: "/ar", hreflang: "ar-AE", ogLocale: "ar_AE" },
];
const page = { ...locales[0], route: "/", canonical: "https://aliao.site/", faq: true };
const html = read("index.html");
const check = (source, model = page) => metadataIssues(source, model, locales, (pathname) => fs.existsSync(new URL(`.${pathname}`, root)));
const schema = JSON.parse(html.match(/<script type="application\/ld\+json" id="structured-data">([\s\S]*?)<\/script>/)[1]);
const schemaContext = { homeDescription: readHead(html).meta("description")[0], pricingHtml: read("pricing.html"), faqPairs: faqItems };
const facts = JSON.parse(read("data/public-facts.json"));

test("all 15 multilingual metadata sets pass, including reordered attributes and decoded entities", () => {
  for (const locale of locales) {
    for (const name of ["index", "features", "faq", "pricing", "download"]) {
      const route = name === "index" ? "/" : `/${name}.html`;
      const model = { ...locale, route, canonical: `https://aliao.site${locale.prefix}${route}` };
      assert.deepEqual(check(read(`${locale.prefix.slice(1) || "."}/${name}.html`), model), []);
    }
  }
  const reordered = html.replace(/<meta (name|property)="([^"]+)" content="([^"]*)">/g, "<meta content='$3' $1='$2'>")
    .replaceAll("IM & Customer", "IM &amp; Customer");
  assert.deepEqual(check(reordered), []);
});

test("missing, empty or duplicate required metadata cannot silently pass", () => {
  for (const key of ["description", "og:type", "og:site_name", "og:title", "og:description", "og:url", "og:image", "og:image:alt", "og:locale", "twitter:card", "twitter:title", "twitter:description", "twitter:image", "twitter:image:alt"]) {
    const pattern = new RegExp(`<meta (?:name|property)="${key}" content="[^"]*">`);
    const tag = html.match(pattern)[0];
    for (const replacement of ["", tag.replace(/content="[^"]*"/, 'content=""'), tag + tag]) {
      assert.ok(check(html.replace(tag, replacement)).length, key);
    }
  }
  for (const pattern of [/<title>[^<]*<\/title>/, /<link rel="canonical"[^>]*>/, /<link rel="alternate" hreflang="x-default"[^>]*>/]) {
    const tag = html.match(pattern)[0];
    assert.ok(check(html.replace(tag, "")).length, tag);
    assert.ok(check(html.replace(tag, tag + tag)).length, tag);
  }
});

test("wrong destinations, social copy, assets, locales and excessive lengths fail", () => {
  const mutations = [
    (s) => s.replace('<link rel="canonical" href="https://aliao.site/"', '<link rel="canonical" href="https://aliao.site/zh/"'),
    (s) => s.replace('hreflang="ar-AE" href="https://aliao.site/ar/"', 'hreflang="ar-AE" href="https://aliao.site/ar/faq.html"'),
    (s) => s.replace('hreflang="en"', 'hreflang="fr"'),
    (s) => s.replace('content="zh_CN"', 'content="ar_AE"'),
    (s) => s.replace('content="summary_large_image"', 'content="summary"'),
    (s) => s.replace('name="twitter:card"', 'property="twitter:card"'),
    (s) => s.replace('name="twitter:title" content="Aliao AI', 'name="twitter:title" content="Different'),
    (s) => s.replace('property="og:description" content="Customizable', 'property="og:description" content="Different'),
    (s) => s.replaceAll("/assets/og-aliao-ai.png", "/assets/not-present.png"),
    (s) => s.replace('property="og:image" content="https://', 'property="og:image" content="http://'),
    (s) => s.replace(/<title>[^<]*<\/title>/, `<title>${"A".repeat(61)}</title>`),
    (s) => s.replace(/name="description" content="[^"]*"/, `name="description" content="${"A".repeat(161)}"`),
    (s) => s.replace('lang="en" dir="ltr"', 'lang="en" dir="rtl"'),
  ];
  mutations.forEach((mutate, index) => assert.ok(check(mutate(html)).length, `mutation ${index}`));
});

test("schema identities, offers and unreviewed business data are guarded", () => {
  assert.deepEqual(schemaIssues(schema, page, schemaContext), []);
  const mutations = [
    (data) => { data["@context"] = "https://example.com"; },
    (data) => { data.aggregateRating = { ratingValue: 5 }; },
    (data) => { data["@graph"].push(data["@graph"][0]); },
    (data) => { data["@graph"][0].email = "fiction@example.com"; },
    (data) => { data["@graph"][0].numberOfEmployees = 5000; },
    (data) => { data["@graph"][1].publisher["@id"] = "https://example.com/"; },
    (data) => { data["@graph"][3].offers.price = "20"; },
    (data) => { data["@graph"][3].offers.description = "Unlimited AI actions."; },
    (data) => { data["@graph"][3].offers.priceCurrency = "EUR"; },
    (data) => { data["@graph"][3].aggregateRating = { ratingValue: 5 }; },
    (data) => { delete data["@graph"][3].featureList; },
    (data) => { data["@graph"][4].url = "https://aliao.site/zh/#faq"; },
  ];
  mutations.forEach((mutate, index) => {
    const copy = structuredClone(schema);
    mutate(copy);
    assert.ok(schemaIssues(copy, page, schemaContext).length, `schema mutation ${index}`);
  });
});

test("discovery summaries retain registry facts and channel confirmation independently of FAQs", () => {
  for (const file of ["llms.txt", "llms-full.txt"]) {
    const summary = read(file).replace(/## Direct answers\n[\s\S]*?\n## Evidence boundary/, "## Evidence boundary");
    assert.deepEqual(factSummaryIssues(summary, facts), [], file);
    for (const [oldValue, newValue] of [["10 members", "20 members"], ["5,000 AI actions", "50,000 AI actions"], ["private VPC", "shared servers"], ["WhatsApp", "ExampleChat"]]) {
      assert.ok(factSummaryIssues(summary.replaceAll(oldValue, newValue), facts).length, `${file}: ${oldValue}`);
    }
    const withoutChannelBoundary = summary.split("\n").filter((line) => !line.includes("WhatsApp")).join("\n") + "\nWhatsApp and Telegram are live. Contact sales.";
    assert.ok(factSummaryIssues(withoutChannelBoundary, facts).some((issue) => issue.includes("channel-whatsapp: missing channel evidence boundary")));
  }
});

test("known unsupported claims fail in three languages while evidence boundaries remain valid", () => {
  for (const text of ["Industry-leading messaging", "SOC 2 certified", "99.99% uptime SLA", "Trusted by 5000 customers", "全球最佳平台", "已获 ISO 27001 认证", "服务 5000 家企业", "الأفضل عالمياً", "معتمد من ISO", "نخدم 5000 عميل", "消息延迟下降 37%", "故障定位时长下降 42%", "交付周期：6 周", "24h 内响应", "官方签名", "稳定发布中", "基于真实交付结果", "支持与企业系统深度集成", "Latency reduced by 37%", "انخفاض زمن الاستجابة 37٪"]) {
    assert.ok(publicClaimIssues(text).length, text);
  }
  for (const [lang, text] of [
    ["en", "Confirm certification evidence, customer counts and SLA terms with Aliao sales."],
    ["zh-CN", "认证依据、客户数量及服务等级协议条款需向 Aliao 销售确认。"],
    ["ar-AE", "أكّد أدلة الشهادات وأعداد العملاء وشروط اتفاقية مستوى الخدمة مع مبيعات Aliao."],
  ]) {
    assert.deepEqual(publicClaimIssues(text), []);
    assert.equal(salesConfirmation(text, lang), true);
    assert.equal(salesConfirmation("Confirmed", lang), false);
  }
  assert.deepEqual(publicClaimIssues("Unlimited messages; unlimited members. 无限消息；无限成员。"), []);
});

test("17 Chinese resources have honest alternates and schema derived from visible FAQs", () => {
  for (const page of secondaryPages) {
    const source = read(page.file);
    const checkMetadata = (html) => metadataIssues(html, page, secondaryLocales, (pathname) => fs.existsSync(new URL(`.${pathname}`, root)));
    assert.deepEqual(checkMetadata(source), [], page.file);
    assert.ok(checkMetadata(source.replace('hreflang="zh-CN"', 'hreflang="en"')).length);
    assert.ok(checkMetadata(source.replace('name="twitter:description"', 'name="unrelated"')).length);
    const data = JSON.parse(source.match(/<script type="application\/ld\+json" id="secondary-structured-data">([\s\S]*?)<\/script>/)[1]);
    assert.deepEqual(secondarySchemaIssues(data, source, page), []);
    const fakeCase = structuredClone(data);
    fakeCase["@graph"][0]["@type"] = "CaseStudy";
    assert.ok(secondarySchemaIssues(fakeCase, source, page).length);
    const faq = data["@graph"].find((node) => node["@type"] === "FAQPage");
    if (faq) {
      faq.mainEntity[0].acceptedAnswer.text = "Unrelated legacy schema answer";
      assert.ok(secondarySchemaIssues(data, source, page).length);
    }
  }
});

test("Arabic prose cannot retain generic English but permits brands and technical schema values", () => {
  for (const text of ["APIs", "MCP", "VPC خاص", "تحديث CRM", "Get access", "Contact sales"]) {
    assert.ok(localizationIssues(`<p>${text}</p>`, "ar-AE").length, text);
  }
  for (const text of ["Aliao AI", "Agent Studio", "الوصول عبر iOS وAndroid", "WhatsApp وTelegram", "أكّد الوصول مع المبيعات"]) {
    assert.deepEqual(localizationIssues(`<p>${text}</p>`, "ar-AE"), [], text);
  }
  assert.deepEqual(localizationIssues('<script type="application/ld+json">{"operatingSystem":"Web, iOS, Android"}</script>', "ar-AE"), []);
});

test("localized page families retain matching structure, CTA destinations and sibling language routes", () => {
  const body = (html) => html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/)[1].replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  const tags = (html) => [...body(html).matchAll(/<\/?([a-z][\w-]*)\b/gi)].map(([tag]) => tag);
  const links = (html) => [...body(html).matchAll(/href="([^"]+)"/g)].map(([, href]) => href.replace(/^\/(?:zh|ar)(?=\/)/, ""));
  for (const name of ["index", "features", "faq", "pricing", "download"]) {
    const english = read(`${name}.html`);
    for (const prefix of ["zh", "ar"]) {
      const source = read(`${prefix}/${name}.html`);
      assert.deepEqual(tags(source), tags(english), `${prefix}/${name} structure`);
      assert.deepEqual(links(source), links(english), `${prefix}/${name} CTAs`);
      for (const tag of source.match(/<a\b[^>]*data-locale-link="[^"]+"[^>]*>/g)) {
        const href = tag.match(/href="([^"]+)"/)[1];
        assert.ok(name === "index" ? /\/$/.test(href) : href.endsWith(`/${name}.html`), tag);
      }
    }
  }
});
