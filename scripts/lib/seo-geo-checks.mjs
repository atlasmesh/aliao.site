import { decodeText, plainText } from "./localization-checks.mjs";

// These checks target the site's generated pages, not arbitrary HTML parsing.
export const attributes = (tag) => Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)]
  .map(([, name, double, single]) => [name.toLowerCase(), decodeText(double ?? single)]));

export const readHead = (html) => {
  const head = (html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] || "")
    .replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  const metas = [...head.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => attributes(tag));
  const links = [...head.matchAll(/<link\b[^>]*>/gi)].map(([tag]) => attributes(tag));
  return {
    titles: [...head.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)].map(([, text]) => plainText(text)),
    meta: (key) => metas.filter((tag) => tag[key.startsWith("og:") ? "property" : "name"] === key).map((tag) => tag.content ?? ""),
    links: (rel) => links.filter((tag) => tag.rel === rel),
  };
};

export const metadataIssues = (html, page, locales, imageExists) => {
  const issues = [];
  const head = readHead(html);
  const single = (values, label) => {
    if (values.length !== 1 || !values[0]?.trim()) issues.push(`${label}: expected one non-empty value`);
    return values[0] || "";
  };
  const title = single(head.titles, "title");
  const description = single(head.meta("description"), "description");
  const titlePrefix = page.lang === "zh-CN" ? "Aliao AI｜" : "Aliao AI — ";
  if (!title.startsWith(titlePrefix)) issues.push(`title: must start with ${titlePrefix}`);
  if (!description.startsWith("Aliao AI")) issues.push("description: must start with Aliao AI");
  if (/[【】!！]/u.test(description)) issues.push("description: marketing brackets and exclamation marks are not allowed");
  const [descriptionMin, descriptionMax] = page.lang === "zh-CN" ? [60, 80] : [140, 160];
  if ([...description].length < descriptionMin || [...description].length > descriptionMax) {
    issues.push(`description: expected ${descriptionMin}-${descriptionMax} characters (${[...description].length})`);
  }
  const values = {};
  for (const key of ["og:type", "og:site_name", "og:title", "og:description", "og:url", "og:image", "og:image:alt", "og:locale", "twitter:card", "twitter:title", "twitter:description", "twitter:image", "twitter:image:alt"]) {
    values[key] = single(head.meta(key), key);
  }
  for (const [label, value, limit] of [
    ["title", title, 60], ["description", description, 160],
    ["og:title", values["og:title"], 60], ["og:description", values["og:description"], 160],
    ["twitter:title", values["twitter:title"], 60], ["twitter:description", values["twitter:description"], 160],
  ]) {
    // Count decoded Unicode code points; zh/ar readability is also reviewed manually.
    if ([...value].length > limit) issues.push(`${label}: exceeds ${limit} characters (${[...value].length})`);
  }
  for (const [key, expected] of Object.entries({
    "og:title": title, "twitter:title": title, "og:description": description, "twitter:description": description,
    "og:type": page.article ? "article" : "website", "og:site_name": "Aliao AI", "twitter:card": "summary_large_image",
    "og:url": page.canonical, "og:locale": page.ogLocale,
    "twitter:image": values["og:image"], "twitter:image:alt": values["og:image:alt"],
  })) {
    if (values[key] !== expected) issues.push(`${key}: mismatch`);
  }
  const script = page.lang === "zh-CN" ? /\p{Script=Han}/u : page.lang === "ar-AE" ? /\p{Script=Arabic}/u : /[a-z]/i;
  for (const [key, value] of Object.entries({ title, description, "og:image:alt": values["og:image:alt"] })) {
    if (!script.test(value)) issues.push(`${key}: empty or untranslated`);
  }
  const root = attributes(html.match(/<html\b[^>]*>/i)?.[0] || "");
  if (root.lang !== page.lang || root.dir !== (page.lang === "ar-AE" ? "rtl" : "ltr")) issues.push("HTML language/direction mismatch");
  const canonical = single(head.links("canonical").map((tag) => tag.href || ""), "canonical");
  if (canonical !== page.canonical) issues.push("canonical URL mismatch");
  const alternates = head.links("alternate").filter((tag) => tag.hreflang !== undefined);
  const expectedLinks = locales.map((locale) => [locale.hreflang, `https://aliao.site${locale.prefix}${page.route}`]);
  expectedLinks.push(["x-default", `https://aliao.site${page.route}`]);
  if (alternates.length !== expectedLinks.length) issues.push("hreflang: unexpected or duplicate links");
  for (const [lang, href] of expectedLinks) {
    const matches = alternates.filter((tag) => tag.hreflang === lang);
    if (matches.length !== 1 || matches[0].href !== href) issues.push(`${lang} hreflang mismatch`);
  }
  const expectedLocales = locales.filter((locale) => locale.ogLocale !== page.ogLocale).map((locale) => locale.ogLocale).sort();
  if (JSON.stringify(head.meta("og:locale:alternate").sort()) !== JSON.stringify(expectedLocales)) issues.push("Open Graph locale alternates mismatch");
  for (const key of ["og:image", "twitter:image"]) {
    try {
      const url = new URL(values[key]);
      if (url.origin !== "https://aliao.site" || url.search || url.hash || !imageExists(url.pathname)) issues.push(`${key}: expected an existing canonical site image`);
    } catch { issues.push(`${key}: invalid absolute image URL`); }
  }
  return issues;
};

// New schema facts require a deliberate review. This prevents ratings, customer
// counts, certifications, locations or extra offers being added silently.
const schemaKeys = {
  Organization: ["@type", "@id", "name", "url", "email", "description"],
  WebSite: ["@type", "@id", "url", "name", "inLanguage", "publisher"],
  WebPage: ["@type", "@id", "url", "name", "description", "inLanguage", "isPartOf", "about"],
  SoftwareApplication: ["@type", "@id", "name", "alternateName", "url", "inLanguage", "applicationCategory", "operatingSystem", "description", "brand", "featureList", "offers"],
  Offer: ["@type", "name", "url", "price", "priceCurrency", "description"],
  FAQPage: ["@type", "@id", "url", "inLanguage", "mainEntity"],
  Question: ["@type", "name", "acceptedAnswer"],
  Answer: ["@type", "text"],
  BreadcrumbList: ["@type", "@id", "itemListElement"],
  ListItem: ["@type", "position", "name", "item"],
};

export const schemaIssues = (data, page, { homeDescription, pricingHtml, faqPairs }) => {
  const issues = [];
  const graph = Array.isArray(data?.["@graph"]) ? data["@graph"] : [];
  if (data?.["@context"] !== "https://schema.org") issues.push("schema context mismatch");
  if (JSON.stringify(Object.keys(data || {}).sort()) !== JSON.stringify(["@context", "@graph"])) issues.push("unreviewed schema root fields");
  const allowedTypes = ["Organization", "WebSite", "WebPage", "SoftwareApplication", ...(page.faq ? ["FAQPage"] : []), ...(page.breadcrumb ? ["BreadcrumbList"] : [])];
  if (JSON.stringify(graph.map((node) => node?.["@type"]).sort()) !== JSON.stringify(allowedTypes.sort())) issues.push("unexpected or duplicate schema nodes");
  const walk = (value) => {
    if (Array.isArray(value)) return value.forEach(walk);
    if (!value || typeof value !== "object") return;
    const keys = value["@type"] ? schemaKeys[value["@type"]] : ["@id"];
    if (!keys || JSON.stringify(Object.keys(value).sort()) !== JSON.stringify([...keys].sort())) issues.push(`missing/unreviewed schema fields/type: ${value["@type"] || "reference"}`);
    Object.values(value).forEach(walk);
  };
  graph.forEach(walk);
  const get = (type) => graph.find((node) => node?.["@type"] === type);
  const home = page.canonical.replace(/(?:features|faq|pricing|download)\.html$/, "");
  const base = "https://aliao.site/";
  const expect = (label, actual, expected) => {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) issues.push(`${label}: schema mismatch`);
  };
  const organization = get("Organization"), website = get("WebSite"), webPage = get("WebPage"), app = get("SoftwareApplication");
  expect("Organization identity", [organization?.["@id"], organization?.name, organization?.url, organization?.email, organization?.description], [`${base}#organization`, "Aliao AI", base, "hello@aliao.site", homeDescription]);
  expect("WebSite identity", [website?.["@id"], website?.name, website?.publisher], [`${home}#website`, "Aliao AI", { "@id": `${base}#organization` }]);
  expect("WebPage references", [webPage?.["@id"], webPage?.isPartOf, webPage?.about], [`${page.canonical}#webpage`, { "@id": `${home}#website` }, { "@id": `${base}#software` }]);
  expect("Application identity", [app?.["@id"], app?.name, app?.url, app?.brand, app?.applicationCategory, app?.operatingSystem], [`${base}#software`, "Aliao AI", home, { "@id": `${base}#organization` }, "BusinessApplication", "Web, iOS, Android"]);
  if (!app?.alternateName?.trim() || !Array.isArray(app?.featureList) || app.featureList.length !== 6 || app.featureList.some((feature) => typeof feature !== "string" || !feature.trim())) issues.push("missing application name/features");
  const cards = [...pricingHtml.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)];
  const starter = cards[0]?.[1] || "";
  const planName = plainText(starter.match(/<h2>([\s\S]*?)<\/h2>/)?.[1] || "");
  const price = starter.match(/<div class="price"><b>\$(\d+)<\/b>/)?.[1];
  expect("Offer matches visible Starter", [app?.offers?.["@type"], app?.offers?.name, app?.offers?.price, app?.offers?.priceCurrency, app?.offers?.url], ["Offer", planName, price, "USD", `${home}pricing.html`]);
  const starterAnswer = faqPairs?.[6]?.[1]?.split(/[.!。]/u)[0];
  if (!starterAnswer || !app?.offers?.description?.startsWith(starterAnswer)) issues.push("Offer allowances differ from visible FAQ");
  if (!salesConfirmation(app?.offers?.description || "", page.lang)) issues.push("Offer missing sales confirmation");
  if (page.faq) expect("FAQ URL", [get("FAQPage")?.["@id"], get("FAQPage")?.url], [`${page.canonical}#faq`, `${page.canonical}#faq`]);
  if (page.breadcrumb) {
    const crumb = get("BreadcrumbList");
    expect("Breadcrumb ID", crumb?.["@id"], `${page.canonical}#breadcrumb`);
    expect("Breadcrumb targets", crumb?.itemListElement?.map((item) => [item?.["@type"], item?.position, item?.item]), [["ListItem", 1, home], ["ListItem", 2, page.canonical]]);
    if (crumb?.itemListElement?.some((item) => !item?.name?.trim())) issues.push("empty breadcrumb name");
  }
  return issues;
};

export const salesConfirmation = (text, lang = "en") => lang === "zh-CN"
  ? /确认/u.test(text) && /销售/u.test(text)
  : lang === "ar-AE" ? /(?:أكّد|تأكيد|التأكد)/u.test(text) && /مبيعات/u.test(text)
    : /\bconfirm(?:ed|ation)?\b/i.test(text) && /\bsales\b/i.test(text);

// Target known unsupported affirmative claims; mentions in evidence boundaries
// remain valid. This is a regression guard, not a semantic/legal certification.
export const publicClaimIssues = (text) => {
  const patterns = [
    /Acme Inc\.|NORTHSTAR|HELIO|Formless|PARALLEL|continuum/i,
    /\b(?:world['’]s best|industry.leading|best (?:platform|messaging|service)|guaranteed|100% secure|zero downtime|SOC\s*2 certified|ISO\s*27001 certified|GDPR\s*ready|HIPAA\s*ready|24\/7 dedicated support)\b/i,
    /(?:99\.9+\s*%|99[٫.]9+\s*٪)/u,
    /\b(?:trusted by|serving)\s+[\d,.]+\+?\s+(?:customers|companies|businesses)\b/i,
    /(?:全球最佳|全球领先|行业领先|最强|绝对安全|零停机|保证可用|已获.{0,12}认证|已通过.{0,12}认证|服务\s*[\d,]+\+?\s*(?:家客户|家企业))/u,
    /(?:الأفضل عالمياً|الأفضل عالميًا|الرائد عالمياً|مضمون بالكامل|بدون توقف|معتمد من|حاصل.{0,12}شهادة|نخدم\s*[\d,٠-٩]+\s*عميل)/u,
    /(?:延迟|定位时长|效率|吞吐量).{0,12}(?:下降|降低|提升|提高)\s*\d+(?:\.\d+)?\s*[%％]/u,
    /(?:latency|response time|throughput).{0,24}(?:improved|reduced|increased|decreased).{0,8}\d+(?:\.\d+)?\s*%/i,
    /(?:انخفاض|تحسن|زيادة).{0,20}(?:زمن الاستجابة|الأداء).{0,12}[\d٠-٩]+\s*[%٪]/u,
    /(?:交付周期：\s*\d+\s*周|\d+\s*h\s*内响应|稳定发布中|官方签名|基于真实交付结果)/u,
    /(?:支持与企业系统深度集成|支持快速接入和企业级二开|支持归档、审计[与和]追溯)/u,
    /(?:交付治理经验|很多项目只迁了聊天|关键行为日志可追踪、可检索、可审计)/u,
  ];
  return patterns.filter((pattern) => pattern.test(text)).map((pattern) => `unsupported public claim: ${text.match(pattern)[0]}`);
};

const withoutNumberSeparators = (text) => text.replace(/(?<=\d),(?=\d)/g, "");
const normalizedFact = (text) => withoutNumberSeparators(text).toLowerCase().replace(/\band\b|\bor\b|[\s,;.]+/g, " ").replace(/\s+/g, " ").trim();

export const factSummaryIssues = (text, facts) => {
  const issues = [];
  const normalized = normalizedFact(text);
  // Clause matching keeps connective wording flexible while rejecting changed
  // allowances or dropped product/deployment/extension facts.
  for (const fact of facts) {
    if (fact.status === "needs-founder-evidence") {
      const channel = fact.claim.match(/status for (.+) with Aliao sales\./)?.[1];
      const paragraphs = channel ? text.split(/\n+/).filter((paragraph) => paragraph.toLowerCase().includes(channel.toLowerCase())) : [];
      if (!paragraphs.length) issues.push(`${fact.id}: missing pending channel`);
      if (!paragraphs.some((paragraph) => salesConfirmation(paragraph) && /not publicly confirmed|confirm specific channel availability/i.test(paragraph))) issues.push(`${fact.id}: missing channel evidence boundary`);
      continue;
    }
    const clauses = withoutNumberSeparators(fact.claim).replace(/^Starter includes /, "").replace(/\.$/, "").split(/[,;]|\band\b|\bor\b/).map(normalizedFact).filter(Boolean);
    for (const clause of clauses) {
      if (!` ${normalized} `.includes(` ${clause} `)) issues.push(`${fact.id}: summary missing registered fact clause: ${clause}`);
    }
  }
  return issues;
};
