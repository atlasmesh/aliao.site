import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { test } from "node:test";
import { attributes, metadataIssues, uniqueMetadataIssues, readHead, schemaIssues, publicClaimIssues, factSummaryIssues, salesConfirmation } from "./lib/seo-geo-checks.mjs";
import { secondaryPages, secondaryLocales, secondaryFaqPairs, secondarySchema, secondarySchemaIssues } from "./lib/secondary-pages.mjs";
import { localizationIssues } from "./lib/localization-checks.mjs";

const root = new URL("../", import.meta.url);
const read = (file) => fs.readFileSync(new URL(file, root), "utf8");
const locales = [
  { lang: "en", prefix: "", hreflang: "en", ogLocale: "en_US" },
  { lang: "zh-CN", prefix: "/zh", hreflang: "zh-CN", ogLocale: "zh_CN" },
  { lang: "ar-AE", prefix: "/ar", hreflang: "ar-AE", ogLocale: "ar_AE" },
];
const page = { ...locales[0], route: "/", canonical: "https://www.aliao.ai/", faq: true };
const html = read("index.html");
const check = (source, model = page) => metadataIssues(source, model, locales, (pathname) => fs.existsSync(new URL(`.${pathname}`, root)));
const schema = JSON.parse(html.match(/<script type="application\/ld\+json" id="structured-data">([\s\S]*?)<\/script>/)[1]);
const schemaContext = { homeDescription: readHead(html).meta("description")[0] };
const facts = JSON.parse(read("data/public-facts.json"));

test("all 15 multilingual metadata sets pass, including reordered attributes and decoded entities", () => {
  for (const locale of locales) {
    for (const name of ["index", "features", "faq", "pricing", "download"]) {
      const route = name === "index" ? "/" : `/${name}`;
      const model = { ...locale, route, canonical: `https://www.aliao.ai${locale.prefix}${route}` };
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
    (s) => s.replace('<link rel="canonical" href="https://www.aliao.ai/"', '<link rel="canonical" href="https://www.aliao.ai/zh/"'),
    (s) => s.replace('hreflang="ar-AE" href="https://www.aliao.ai/ar/"', 'hreflang="ar-AE" href="https://www.aliao.ai/ar/faq"'),
    (s) => s.replace('hreflang="en"', 'hreflang="fr"'),
    (s) => s.replace('content="zh_CN"', 'content="ar_AE"'),
    (s) => s.replace('content="summary_large_image"', 'content="summary"'),
    (s) => s.replace('name="twitter:card"', 'property="twitter:card"'),
    (s) => s.replace('name="twitter:title" content="Aliao AI', 'name="twitter:title" content="Different'),
    (s) => s.replace('property="og:description" content="Aliao AI', 'property="og:description" content="Different'),
    (s) => s.replaceAll("/assets/og-aliao-ai.png", "/assets/not-present.png"),
    (s) => s.replace('property="og:image" content="https://', 'property="og:image" content="http://'),
    (s) => s.replace(/<title>[^<]*<\/title>/, `<title>${"A".repeat(61)}</title>`),
    (s) => s.replace(/name="description" content="[^"]*"/, `name="description" content="${"A".repeat(161)}"`),
    (s) => s.replace('lang="en" dir="ltr"', 'lang="en" dir="rtl"'),
  ];
  mutations.forEach((mutate, index) => assert.ok(check(mutate(html)).length, `mutation ${index}`));
});

test("brand-first copy is required even when social metadata stays in sync", () => {
  for (const locale of locales) {
    const source = read(`${locale.prefix.slice(1) || "."}/index.html`);
    const model = { ...locale, route: "/", canonical: `https://www.aliao.ai${locale.prefix}/` };
    const head = readHead(source);
    const title = head.titles[0];
    const description = head.meta("description")[0];
    const topic = title.replace(/^Aliao AI(?:｜| — )/, "");
    assert.ok(check(source.replaceAll(title, `${topic} | Aliao AI`), model).some((issue) => issue.startsWith("title: must start")));
    assert.ok(check(source.replaceAll(description, description.replace(/^Aliao AI/, "Other AI")), model).some((issue) => issue.startsWith("description: must start")));
    for (const replacement of [`Aliao AI【${description.slice(8)}】`, `${description}!`, `${description}！`]) {
      assert.ok(check(source.replaceAll(description, replacement), model).some((issue) => issue.includes("marketing brackets")));
    }
  }
});

test("schema identities are guarded and unconfirmed offers, prices and reviews are rejected", () => {
  assert.deepEqual(schemaIssues(schema, page, schemaContext), []);
  const mutations = [
    (data) => { data["@context"] = "https://example.com"; },
    (data) => { data.aggregateRating = { ratingValue: 5 }; },
    (data) => { data["@graph"].push(data["@graph"][0]); },
    (data) => { data["@graph"][0].email = "fiction@example.com"; },
    (data) => { data["@graph"][0].numberOfEmployees = 5000; },
    (data) => { data["@graph"][1].publisher["@id"] = "https://example.com/"; },
    (data) => { data["@graph"][3].offers = { "@type": "Offer", price: "0", priceCurrency: "USD" }; },
    (data) => { data["@graph"][3].price = "0"; },
    (data) => { data["@graph"][3].review = { "@type": "Review", reviewBody: "Unverified review" }; },
    (data) => { data["@graph"][3].aggregateRating = { ratingValue: 5 }; },
    (data) => { delete data["@graph"][3].featureList; },
    (data) => { data["@graph"][4].url = "https://www.aliao.ai/zh/#faq"; },
  ];
  mutations.forEach((mutate, index) => {
    const copy = structuredClone(schema);
    mutate(copy);
    assert.ok(schemaIssues(copy, page, schemaContext).length, `schema mutation ${index}`);
  });
});

test("titles and descriptions stay distinct across page families and languages", () => {
  const pages = locales.flatMap((locale) => ["index", "features", "faq", "pricing", "download"].map((name) => {
    const file = `${locale.prefix.slice(1) || "."}/${name}.html`;
    const head = readHead(read(file));
    return { file, title: head.titles[0], description: head.meta("description")[0] };
  }));
  assert.deepEqual(uniqueMetadataIssues(pages), []);
  for (const key of ["title", "description"]) {
    const copy = structuredClone(pages);
    copy[1][key] = copy[0][key];
    assert.ok(uniqueMetadataIssues(copy).some((issue) => issue.includes(`duplicate ${key}`)));
  }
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
  for (const text of ["MCP Native", "原生支持MCP", "دعم بروتوكول سياق النموذج أصلي", "Industry-leading messaging", "SOC 2 certified", "99.99% uptime SLA", "Trusted by 5000 customers", "全球最佳平台", "已获 ISO 27001 认证", "服务 5000 家企业", "الأفضل عالمياً", "معتمد من ISO", "نخدم 5000 عميل", "消息延迟下降 37%", "故障定位时长下降 42%", "交付周期：6 周", "24h 内响应", "官方签名", "稳定发布中", "基于真实交付结果", "支持与企业系统深度集成", "Latency reduced by 37%", "انخفاض زمن الاستجابة 37٪"]) {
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
  for (const text of ["Unlimited messages", "Unlimited members", "无限消息", "无限成员", "رسائل غير محدودة", "أعضاء غير محدودين"]) {
    assert.ok(publicClaimIssues(text).length, text);
  }
  assert.deepEqual(publicClaimIssues("Message and member limits require sales confirmation."), []);
  for (const text of ["沉淀交付治理经验", "很多项目只迁了聊天", "关键行为日志可追踪、可检索、可审计"]) {
    assert.ok(publicClaimIssues(text).length, text);
  }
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
    for (const mutate of [
      (graph) => { graph.find((node) => node["@type"] === "BreadcrumbList").itemListElement[0].name = "Wrong home"; },
      (graph) => { graph.find((node) => node["@type"] === "BreadcrumbList").itemListElement[1].item = "https://www.aliao.ai/"; },
      (graph) => { graph.splice(graph.findIndex((node) => node["@type"] === "BreadcrumbList"), 1); },
    ]) {
      const copy = structuredClone(data);
      mutate(copy["@graph"]);
      assert.ok(secondarySchemaIssues(copy, source, page).length, page.file);
    }
    const article = data["@graph"].find((node) => node["@type"] === "Article");
    assert.equal(Boolean(article), !page.file.endsWith("/index.html"));
    if (article) {
      for (const [key, value] of [["headline", "Unrelated headline"], ["datePublished", "2020-01-01"], ["author", { name: "Unverified author" }]]) {
        const copy = structuredClone(data);
        copy["@graph"].find((node) => node["@type"] === "Article")[key] = value;
        assert.ok(secondarySchemaIssues(copy, source, page).length, `${page.file}: ${key}`);
      }
      assert.ok(secondarySchemaIssues(data, source.replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/, "<h1>新的可见标题</h1>"), page).length);
      assert.ok(checkMetadata(source.replace('property="og:type" content="article"', 'property="og:type" content="website"')).length);
    }
    const fakeCase = structuredClone(data);
    fakeCase["@graph"][0]["@type"] = "CaseStudy";
    assert.ok(secondarySchemaIssues(fakeCase, source, page).length);
    const faq = data["@graph"].find((node) => node["@type"] === "FAQPage");
    if (faq) {
      for (const mutate of [
        (node) => { node.mainEntity[0].acceptedAnswer.text = "Unrelated legacy schema answer"; },
        (node) => { node.mainEntity.pop(); },
        (node) => { node.mainEntity.push(structuredClone(node.mainEntity[0])); },
        (node) => { node.mainEntity.reverse(); },
        (node) => { node.mainEntity[0]["@type"] = "Answer"; },
        (node) => { node.mainEntity[0].acceptedAnswer["@type"] = "Question"; },
      ]) {
        const copy = structuredClone(data);
        mutate(copy["@graph"].find((node) => node["@type"] === "FAQPage"));
        assert.ok(secondarySchemaIssues(copy, source, page).length, page.file);
      }
    }
  }
});

test("blog and scenario FAQs use visible text and cannot silently lose malformed items", () => {
  for (const file of ["blog/private-deployment-7-steps.html", "cases/regional-platform.html"]) {
    const page = secondaryPages.find((page) => page.file === file);
    const original = read(file);
    assert.equal(secondarySchema(original, page)["@graph"].some((node) => node["@type"] === "FAQPage"), false);
    for (const markup of [
      '<article data-example="true" class="example compare-faq"><h3>接口&amp;部署？</h3><p>具体范围需向<strong>销售</strong>确认。</p></article>',
      '<details><summary>接口&amp;部署？</summary><p>具体范围需向<strong>销售</strong>确认。</p></details>',
    ]) {
      const source = original.replace("</body>", `<article class="resource"><section id="faq">${markup}</section></article></body>`);
      const data = secondarySchema(source, page);
      const faq = data["@graph"].find((node) => node["@type"] === "FAQPage");
      assert.deepEqual(faq.mainEntity, [{ "@type": "Question", name: "接口&部署？", acceptedAnswer: { "@type": "Answer", text: "具体范围需向销售确认。" } }]);
      assert.equal(faq.url, `${page.canonical}#faq`);
      assert.deepEqual(secondarySchemaIssues(data, source, page), []);
      assert.ok(secondarySchemaIssues(data, source.replace('id="faq"', 'id="other"'), page).length);
      assert.ok(secondarySchemaIssues(data, source.replace(/<p>具体范围[\s\S]*?<\/p>/, ""), page).length);
      faq.mainEntity[0].acceptedAnswer.text = "已上线集成";
      assert.ok(secondarySchemaIssues(data, source, page).length);
    }
  }
});

test("resource FAQs reject duplicate or incomplete items and ignore non-visible markup", () => {
  for (const [tag, attrs, heading] of [["article", ' class="compare-faq"', "h3"], ["details", "", "summary"]]) {
    const markup = `<${tag}${attrs}><${heading}>部署范围？</${heading}><p>需向销售确认。</p></${tag}>`;
    assert.deepEqual(secondaryFaqPairs(`<!-- ${markup} --><script>${JSON.stringify(markup)}</script>${markup}`), [["部署范围？", "需向销售确认。"]]);
    assert.deepEqual(secondaryFaqPairs(markup.replace("需向销售确认。", "确认<strong>范围</strong>。<br>确认费用。")), [["部署范围？", "确认范围。 确认费用。"]]);
    for (const broken of [
      markup + markup,
      markup.replace(`</${tag}>`, ""),
      markup.replace("<p>需向销售确认。</p>", ""),
      markup.replace("需向销售确认。", "&nbsp;"),
      markup.replace("</p>", "</p><p>额外段落不能静默拼接。</p>"),
    ]) assert.throws(() => secondaryFaqPairs(broken), /secondary FAQ/i);
  }
});

test("Chinese spacing checks cross inline emphasis while preserving terms, brands and line breaks", () => {
  for (const source of ['<p>Aliao AI 集成</p>', '<p>联系 Aliao销售</p>', '<h1>再看 <strong>Aliao AI</strong></h1>', '<h1>中文 <em>标题</em></h1>', '<span><strong>4</strong> 类访问选项</span>']) {
    assert.ok(localizationIssues(source, "zh-CN").length, source);
  }
  for (const source of ['<p>Aliao AI集成需确认。</p>', '<p>AI 智能体与Agent Studio</p>', '<h1>中文 <br> 标题</h1>', '<span><strong>4</strong>类访问选项</span>']) {
    assert.deepEqual(localizationIssues(source, "zh-CN"), [], source);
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

test("English switcher autonyms require explicit matching language metadata without exempting other copy", () => {
  for (const label of ["English", "EN", "<span>English</span><small>EN</small>"]) {
    const link = `<a data-locale-link="en" lang="en">${label}</a>`;
    assert.deepEqual(localizationIssues(link, "ar-AE"), []);
    assert.deepEqual(localizationIssues(`<a lang='en' data-locale-link='en'>${label}</a>`, "ar-AE"), []);
    for (const source of [
      `<p>${label}</p>`,
      link.replace(' lang="en"', ""),
      link.replace('lang="en"', 'lang="ar"'),
      link.replace('data-locale-link="en"', 'data-locale-link="ar-AE"'),
      link.replace(label, "Contact sales"),
      link.replace('lang="en"', 'lang="en" aria-label="Contact sales"'),
    ]) assert.ok(localizationIssues(source, "ar-AE").length, source);
  }
});

test("localized page families retain matching structure, CTA destinations and sibling language routes", () => {
  const body = (html) => html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/)[1].replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  const tags = (html) => [...body(html).matchAll(/<\/?([a-z][\w-]*)\b/gi)].map(([tag]) => tag);
  const links = (html) => [...body(html).matchAll(/href="([^"]+)"/g)].map(([, href]) => href.replace(/^\/(?:zh|ar)(?=\/)/, ""));
  for (const name of ["index", "features", "faq", "pricing", "download"]) {
    const english = read(`${name}.html`);
    for (const prefix of ["zh", "ar"]) {
      const source = read(`${prefix}/${name}.html`);
      assert.deepEqual(localizationIssues(source, prefix === "zh" ? "zh-CN" : "ar-AE"), [], `${prefix}/${name} localized text`);
      if (name !== "download") assert.equal(source.match(/<span data-current-language>([^<]*)<\/span>/)?.[1], prefix === "zh" ? "中文" : "العربية");
      assert.deepEqual(tags(source), tags(english), `${prefix}/${name} structure`);
      assert.deepEqual(links(source), links(english), `${prefix}/${name} CTAs`);
      for (const tag of source.match(/<a\b[^>]*data-locale-link="[^"]+"[^>]*>/g)) {
        const href = tag.match(/href="([^"]+)"/)[1];
        assert.ok(name === "index" ? /\/$/.test(href) : href.endsWith(`/${name}`), tag);
      }
    }
  }
});

test("resource consultation buttons open the sales contact dialog", () => {
  let click;
  const body = {
    appendChild() {},
    addEventListener(event, handler) { if (event === "click") click = handler; },
  };
  const sandbox = {
    window: { matchMedia: () => ({ matches: true }) },
    document: {
      body, documentElement: { classList: { add() {} } },
      querySelector: () => null, createElement: () => ({}), addEventListener() {},
    },
    setTimeout() {},
  };
  // Expose the class only in this VM; exercise its actual delegated click handler.
  vm.runInNewContext(read("js/main.js").replace("  // ============== Initialize ==============",
    "  window.TestModalManager = ModalManager;\n  // ============== Initialize =============="), sandbox);
  const manager = new sandbox.window.TestModalManager();
  let destination;
  manager.open = (key) => { destination = key; };
  assert.match(manager.modals.get("contact_panel").content, /href="mailto:sales@aliao\.ai"/);

  for (const page of secondaryPages) {
    const buttons = [...read(page.file).matchAll(/<button\b([^>]*)>(联系销售|咨询方案)<\/button>/g)];
    assert.equal(buttons.length, page.file.startsWith("compare/") ? 6 : 4, page.file);
    for (const [markup, attrs] of buttons) {
      const values = attributes(attrs);
      const button = { dataset: { modalId: values["data-modal-id"], action: values["data-action"] } };
      destination = undefined;
      click({
        target: { closest: (selector) => selector === "[data-modal-id], [data-action]" ? button : null },
        preventDefault() {}, stopPropagation() {},
      });
      assert.equal(destination, "contact_panel", `${page.file}: ${markup}`);
    }
  }
});

// Minimal event surfaces for executing the real navigation handlers without HTTP.
class NavElement {
  constructor(attrs = {}) {
    this.attrs = { ...attrs };
    this.handlers = {};
    this.style = {};
    this.hidden = false;
    const classes = new Set();
    this.classList = {
      add: (...values) => values.forEach((value) => classes.add(value)),
      remove: (...values) => values.forEach((value) => classes.delete(value)),
      contains: (value) => classes.has(value),
      toggle: (value, on = !classes.has(value)) => on ? classes.add(value) : classes.delete(value),
    };
  }
  setAttribute(name, value) { this.attrs[name] = String(value); }
  getAttribute(name) { return this.attrs[name] ?? null; }
  addEventListener(event, handler) { (this.handlers[event] ||= []).push(handler); }
  fire(event, values = {}) { (this.handlers[event] || []).forEach((handler) => handler({ preventDefault() {}, stopPropagation() {}, ...values })); }
  focus() { this.focused = true; }
  querySelectorAll() { return []; }
}

test("core navigation keeps Escape, pointer/focus and translated mobile states consistent", () => {
  for (const locale of locales) {
    const document = new NavElement();
    const window = new NavElement();
    document.body = new NavElement();
    document.documentElement = { dataset: {}, classList: document.body.classList };
    document.createTreeWalker = () => ({ nextNode: () => false });
    document.querySelector = () => null;
    const sandbox = { document, window, location: { pathname: `${locale.prefix}/` }, localStorage: { setItem() {} }, NodeFilter: { SHOW_TEXT: 4 } };
    vm.runInNewContext(read("js/i18n.js"), sandbox);
    const t = window.AliaoI18n.t;
    const mobile = new NavElement();
    const mobileLink = new NavElement();
    const toggle = new NavElement({ "aria-expanded": "false", "aria-label": t("Open navigation") });
    const product = new NavElement();
    const button = new NavElement({ "aria-expanded": "false" });
    const productLink = new NavElement();
    product.querySelector = () => button;
    product.contains = (node) => node === button || node === productLink;
    product.matches = () => product.hovered;
    button.focus = () => { document.activeElement = button; product.fire("focusin"); };
    mobile.querySelectorAll = () => [mobileLink];
    const elements = { ".menu-toggle": toggle, "#mobileNav": mobile, ".nav-menu": product };
    document.querySelector = (selector) => elements[selector] || null;
    document.createElement = () => new NavElement();
    document.head = { append() {} };
    window.matchMedia = () => ({ matches: true });
    window.innerWidth = 390;
    sandbox.queueMicrotask = (callback) => callback();
    vm.runInNewContext(read("js/aliao-ai.js"), sandbox);

    product.hovered = true;
    product.fire("pointerenter");
    assert.equal(button.getAttribute("aria-expanded"), "true");
    document.activeElement = productLink;
    document.fire("keydown", { key: "Escape" });
    assert.equal(document.activeElement, button);
    assert.equal(button.getAttribute("aria-expanded"), "false", `${locale.lang}: Escape closes after restoring focus`);
    button.fire("click");
    assert.equal(button.getAttribute("aria-expanded"), "true", "keyboard activation reopens after Escape");
    document.activeElement = null;
    product.fire("focusout");
    assert.equal(button.getAttribute("aria-expanded"), "true", "pointer still within the dropdown");
    product.hovered = false;
    product.fire("pointerleave");
    assert.equal(button.getAttribute("aria-expanded"), "false");

    const expectMobile = (open) => {
      assert.equal(toggle.getAttribute("aria-expanded"), String(open));
      assert.equal(toggle.getAttribute("aria-label"), t(open ? "Close navigation" : "Open navigation"));
      assert.equal(mobile.hidden, !open);
      assert.equal(document.body.classList.contains("menu-open"), open);
    };
    for (const close of [() => toggle.fire("click"), () => mobileLink.fire("click"), () => document.fire("keydown", { key: "Escape" }), () => { window.innerWidth = 1280; window.fire("resize"); }]) {
      toggle.fire("click"); expectMobile(true);
      close(); expectMobile(false);
    }
    assert.equal(toggle.focused, true);
  }
  assert.match(read("css/aliao-ai.css"), /\.nav-menu > button\[aria-expanded="true"\] \+ \.nav-dropdown\s*\{[^}]*visibility: visible/);
  assert.doesNotMatch(read("css/aliao-ai.css"), /\.nav-menu:(?:hover|focus-within) \.nav-dropdown/);
});

test("download/resource navigation stays accessible on desktop and resets at the CSS breakpoint", () => {
  const document = new NavElement();
  document.body = new NavElement();
  document.documentElement = { classList: document.body.classList };
  const media = new NavElement();
  media.matches = false;
  const window = { matchMedia(query) { return query === "(prefers-reduced-motion: reduce)" ? { matches: true } : media; } };
  const nav = new NavElement();
  const toggle = new NavElement();
  const close = new NavElement();
  const mask = new NavElement();
  const link = new NavElement();
  const elements = { ".nav": nav, "#navToggle": toggle, ".nav-close": close, ".nav-mask": mask };
  nav.querySelector = (selector) => elements[selector] || null;
  document.querySelector = (selector) => elements[selector] || null;
  document.querySelectorAll = () => [link];
  const sandbox = { document, window, Element: NavElement, setTimeout() {} };
  vm.runInNewContext(read("js/main.js").replace("  // ============== Initialize ==============", "  window.TestNavManager = NavManager;\n  // ============== Initialize =============="), sandbox);
  new window.TestNavManager();
  assert.notEqual(nav.getAttribute("aria-hidden"), "true", "visible desktop navigation must not be hidden from assistive technology");
  assert.match(read("js/main.js"), /matchMedia\("\(max-width: 900px\)"\)/);
  assert.match(read("css/components/runtime.css"), /@media \(max-width: 900px\)/);
  media.matches = true;
  media.fire("change", { matches: true });
  const expectMenu = (open) => {
    assert.equal(toggle.getAttribute("aria-expanded"), String(open));
    assert.equal(nav.classList.contains("open"), open);
    assert.equal(mask.classList.contains("show"), open);
    assert.equal(document.body.classList.contains("nav-open"), open);
    if (open) assert.notEqual(nav.getAttribute("aria-hidden"), "true");
  };
  expectMenu(false);
  for (const dismiss of [() => close.fire("click"), () => mask.fire("click"), () => link.fire("click"), () => document.fire("keydown", { key: "Escape" })]) {
    toggle.fire("click"); expectMenu(true);
    dismiss(); expectMenu(false);
  }
  toggle.fire("click");
  media.matches = false;
  media.fire("change", { matches: false });
  expectMenu(false);
  assert.notEqual(nav.getAttribute("aria-hidden"), "true");
});
