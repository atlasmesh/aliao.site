import { canonicalPath } from "./canonical-urls.mjs";
import { plainText } from "./localization-checks.mjs";
import { attributes } from "./seo-geo-checks.mjs";

// Existing Chinese-only resources keep their language and content. Do not advertise translations
// that do not exist. Copy lives in those source pages; metadata/schema are derived.
export const secondaryPages = [
  ["blog/index.html", "Aliao AI｜部署与治理技术文章", "Aliao AI部署与治理文章，提供私有化部署、容量规划、审计与升级治理的评估参考；产品实施范围、性能与服务条款需向销售确认。"],
  ["blog/private-deployment-7-steps.html", "Aliao AI｜企业IM私有化部署：7个评估步骤", "Aliao AI企业IM私有化部署评估参考，从业务目标、容量与数据边界梳理至迁移验收；具体实施范围和服务等级协议需向销售确认。"],
  ["blog/capacity-planning-cto-playbook.html", "Aliao AI｜企业IM容量规划评估方法", "Aliao AI企业IM容量规划参考，梳理连接并发、消息吞吐、热点与扩容需求；具体性能基线、测试条件和交付范围需向销售确认。"],
  ["blog/recall-and-audit-design.html", "Aliao AI｜消息撤回与审计设计参考", "Aliao AI消息撤回与审计设计参考，梳理消息处理、日志留存、数据边界与审计要求；具体功能、控制措施与实施范围需向销售确认。"],
  ["blog/upgrade-and-rollback-policy.html", "Aliao AI｜企业IM升级与回滚评估", "Aliao AI企业IM升级与回滚评估参考，梳理稳定分支、灰度发布、回滚与复盘要求；具体实施安排、交付范围及服务条款需向销售确认。"],
  ["blog/no-vendor-lockin-governance.html", "Aliao AI｜源码授权与长期治理评估", "Aliao AI源码授权与长期治理评估参考，梳理授权边界、技术资产、供应商依赖及后续维护要求；具体授权、交付与服务条款需向销售确认。"],
  ["cases/index.html", "Aliao AI｜企业通讯场景评估示例", "Aliao AI区域平台、企业客服与集团协同的评估示例，不代表已交付客户项目；实际客户证据、性能与具体交付周期需向销售确认。"],
  ["cases/regional-platform.html", "Aliao AI｜区域平台：多租户通讯评估示例", "Aliao AI多租户与跨区域通讯的假设场景，供讨论部署、容量与数据迁移要求；实际客户证据、性能与交付范围需向销售确认。"],
  ["cases/customer-service.html", "Aliao AI｜企业客服：会话系统评估示例", "Aliao AI客服系统会话替换的假设场景，供讨论数据边界、工单与迁移要求；集成状态、实际客户证据和实施范围需向销售确认。"],
  ["cases/group-collaboration.html", "Aliao AI｜集团协同：权限与审计评估示例", "Aliao AI集团协同的假设场景，供讨论组织权限、审批流程和审计要求；具体控制措施、实际客户证据与实施范围需向销售确认。"],
  ["compare/index.html", "Aliao AI｜企业通讯选型评估中心", "Aliao AI企业通讯选型参考，梳理数据控制、部署、集成与迁移需求；各产品当前能力需向对应厂商确认，本产品实施范围需向销售确认。"],
  ["compare/blu-ying-rongyun-huanxin.html", "Aliao AI｜蓝莺IM、融云、环信、网易云信选型参考", "Aliao AI选型参考，围绕SDK接入、私有化部署与长期替换成本整理问题；各产品能力需向对应厂商确认，本产品集成与交付范围需向销售确认。"],
  ["compare/workplus-lansin-360.html", "Aliao AI｜WorkPlus、蓝信、360织语选型参考", "Aliao AI从组织权限、集团协同与迁移治理梳理WorkPlus、蓝信、360织语选型要求；各产品能力需向对应厂商确认，本产品实施范围需向销售确认。"],
  ["compare/secret-message-suite.html", "Aliao AI｜默往、思语IM、信源密信、企业密信选型参考", "Aliao AI消息控制选型参考，梳理留存、删除、隐私边界与审计要求；各产品能力需向对应厂商确认，本产品控制措施与实施范围需向销售确认。"],
  ["compare/lanxin-qiananxin-qiliantong.html", "Aliao AI｜蓝信、企安信、企联通、企业传书选型参考", "Aliao AI梳理政企协同的组织层级、审批、集团部署与审计要求；各产品能力需向对应厂商确认，本产品权限与交付范围需向销售确认。"],
  ["compare/haiou-wildfire-xiaotian.html", "Aliao AI｜海鸥IM、野火IM、小天互连选型参考", "Aliao AI从二次开发、业务接口与部署成本梳理技术团队选型问题；各产品能力需向对应厂商确认，本产品具体集成状态和实施范围需向销售确认。"],
  ["compare/customer-message-migration.html", "Aliao AI｜客户会话与迁移选型参考", "Aliao AI评估客户会话、标签、历史记录与客户关系的迁移要求；各产品当前能力需向对应厂商确认，本产品数据边界和迁移可行性需向销售确认。"],
].map(([file, title, description]) => ({
  file, title, article: !file.endsWith("/index.html"),
  description,
  route: canonicalPath(`/${file}`),
  lang: "zh-CN", ogLocale: "zh_CN",
  canonical: `https://www.aliao.ai${canonicalPath(`/${file}`)}`,
}));

export const secondaryLocales = [{ lang: "zh-CN", prefix: "", hreflang: "zh-CN", ogLocale: "zh_CN" }];

// Both existing FAQ layouts are supported on any resource, including blog/cases.
// Scan openings so a surrounding article cannot swallow its FAQ descendants.
// Fail on incomplete/duplicate items instead of silently omitting schema data.
export const secondaryFaqPairs = (html) => {
  const source = html.replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  const openings = [...source.matchAll(/<(article|details)\b([^>]*)>/gi)]
    .filter(([, tag, attrs]) => tag.toLowerCase() === "details" || attributes(attrs).class?.split(/\s+/).includes("compare-faq"));
  const questions = new Set();
  return openings.map((opening) => {
    const tag = opening[1].toLowerCase();
    const heading = tag === "details" ? "summary" : "h3";
    const rest = source.slice(opening.index + opening[0].length);
    const end = rest.search(new RegExp(`</${tag}\\s*>`, "i"));
    const body = end < 0 ? "" : rest.slice(0, end);
    const match = body.match(new RegExp(`^\\s*<${heading}\\b[^>]*>([\\s\\S]*?)<\\/${heading}>\\s*<p\\b[^>]*>([\\s\\S]*?)<\\/p>\\s*$`, "i"));
    if (!match || match.slice(1).some((text) => /<\/?(?:article|details|summary|h[1-6]|p)\b/i.test(text))) {
      throw new Error("Incomplete secondary FAQ: expected one question and one paragraph answer");
    }
    const pair = match.slice(1).map((text) => plainText(text.replace(/<br\b[^>]*>/gi, " ")));
    if (pair.some((text) => !text)) throw new Error("Incomplete secondary FAQ: empty question or answer");
    if (questions.has(pair[0])) throw new Error("Duplicate secondary FAQ question");
    questions.add(pair[0]);
    return pair;
  });
};

export const secondaryBreadcrumbs = (html, page) => {
  const nav = [...html.matchAll(/<nav\b([^>]*)>([\s\S]*?)<\/nav>/g)]
    .find(([, attrs]) => attributes(attrs).class?.split(/\s+/).includes("compare-breadcrumbs"))?.[2] || "";
  return [...nav.matchAll(/<(a|span)\b([^>]*)>([\s\S]*?)<\/\1>/g)]
    .filter(([, , attrs]) => attributes(attrs)["aria-hidden"] !== "true")
    .map(([, tag, attrs, label], index) => ({
      "@type": "ListItem", position: index + 1, name: plainText(label),
      item: tag === "a" ? new URL(attributes(attrs).href, page.canonical).href : page.canonical,
    }));
};

const escape = (text) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
export const secondarySchema = (html, page) => {
  const graph = [{
    "@type": "WebPage", "@id": `${page.canonical}#webpage`,
    url: page.canonical, name: page.title, description: page.description, inLanguage: page.lang,
    isPartOf: { "@type": "WebSite", name: "Aliao AI", url: "https://www.aliao.ai/zh/" },
  }];
  if (page.article) graph.push({
    "@type": "Article", "@id": `${page.canonical}#article`, url: page.canonical,
    headline: plainText(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] || ""),
    inLanguage: page.lang, mainEntityOfPage: { "@id": `${page.canonical}#webpage` },
  });
  graph.push({
    "@type": "BreadcrumbList", "@id": `${page.canonical}#breadcrumb`,
    itemListElement: secondaryBreadcrumbs(html, page),
  });
  const pairs = secondaryFaqPairs(html);
  if (pairs.length) graph.push({
    "@type": "FAQPage", "@id": `${page.canonical}#faq`, url: `${page.canonical}${html.includes('id="compare-faq"') ? "#compare-faq" : "#faq"}`, inLanguage: page.lang,
    mainEntity: pairs.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
  });
  return { "@context": "https://schema.org", "@graph": graph };
};

export const secondarySchemaIssues = (data, html, page) => {
  const issues = [];
  try {
    if (JSON.stringify(data) !== JSON.stringify(secondarySchema(html, page))) issues.push("secondary schema differs from visible copy/metadata");
    const headings = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)];
    if (headings.length !== 1 || !plainText(headings[0][1])) issues.push("expected one visible resource headline");
    const crumbs = secondaryBreadcrumbs(html, page);
    if (crumbs.length !== (page.article ? 3 : 2) || crumbs.some((item) => !item.name)
      || crumbs[0]?.item !== "https://www.aliao.ai/zh/" || crumbs.at(-1)?.item !== page.canonical
      || new Set(crumbs.map((item) => item.item)).size !== crumbs.length) issues.push("incomplete or duplicate visible breadcrumbs");
    if (secondaryFaqPairs(html).length && !/id="(?:compare-faq|faq)"/.test(html)) issues.push("FAQ schema target has no visible section");
  } catch (error) { issues.push(error.message); }
  return issues;
};

export const applySecondaryMetadata = (html, page) => {
  if (page.file.startsWith("compare/")) {
    // Consultation CTAs use the contact dialog, not the legacy download action.
    html = html.replace(/<button\b[^>]*>咨询方案<\/button>/g, (button) => button
      .replace('data-action="trial"', 'data-action="sales"')
      .replace('data-modal-id="idx_header_trial"', 'data-modal-id="idx_header_custom"'));
  }
  // Keep the outcome qualifier in the source transformation across regeneration.
  if (page.file === "blog/upgrade-and-rollback-policy.html") {
    html = html.replace("升级后有复盘闭环，确保每次变更都能沉淀为可复用经验。", "升级后有复盘闭环，有助于沉淀可复用经验。");
  }
  if (page.file === "blog/capacity-planning-cto-playbook.html") {
    html = html.replace("通过压测与分阶段扩容策略验证容量模型，让上线节奏可预测。", "通过压测与分阶段扩容策略验证容量模型，为上线节奏评估提供依据。");
  }
  if (page.file === "blog/no-vendor-lockin-governance.html") {
    html = html.replace("通过年度治理计划和交付审查机制，让系统演进持续可控。", "通过年度治理计划和交付审查机制，评估系统演进中的可控性与风险。");
  }
  const image = "https://www.aliao.ai/assets/og-aliao-ai.png";
  const alt = "Aliao AI企业通讯评估参考";
  const meta = (key, value) => `  <meta ${key.startsWith("og:") ? "property" : "name"}="${key}" content="${escape(value)}">`;
  const tags = [
    `  <title>${escape(page.title)}</title>`, meta("description", page.description),
    `  <link rel="canonical" href="${page.canonical}">`,
    ...["zh-CN", "x-default"].map((lang) => `  <link rel="alternate" hreflang="${lang}" href="${page.canonical}">`),
    ...Object.entries({ "og:type": page.article ? "article" : "website", "og:site_name": "Aliao AI", "og:title": page.title, "og:description": page.description,
      "og:url": page.canonical, "og:image": image, "og:image:alt": alt, "og:locale": "zh_CN", "twitter:card": "summary_large_image",
      "twitter:title": page.title, "twitter:description": page.description, "twitter:image": image, "twitter:image:alt": alt }).map(([key, value]) => meta(key, value)),
    `  <script type="application/ld+json" id="secondary-structured-data">\n${JSON.stringify(secondarySchema(html, page), null, 2)}\n  </script>`,
  ].join("\n");
  return html.replace(/<html\b[^>]*>/, '<html lang="zh-CN" dir="ltr">').replace(/<head>([\s\S]*?)<\/head>/, (_match, head) => {
    const cleaned = head.replace(/\s*<title>[\s\S]*?<\/title>/g, "")
      .replace(/\s*<meta\s+(?:name="(?:description|keywords|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/g, "")
      .replace(/\s*<link rel="(?:canonical|alternate)"[^>]*>/g, "")
      .replace(/\s*<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g, "");
    return `<head>${cleaned.trimEnd()}\n${tags}\n</head>`;
  });
};
