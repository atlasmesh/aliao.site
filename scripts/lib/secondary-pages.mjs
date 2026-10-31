import { plainText } from "./localization-checks.mjs";

// Existing Chinese-only resources keep their URLs. Do not advertise translations
// that do not exist. Copy lives in those source pages; metadata/schema are derived.
export const secondaryPages = [
  ["blog/index.html", "部署与治理技术文章｜Aliao AI", "阅读私有化部署、容量规划、审计与升级治理的评估参考；产品实施范围、性能与服务条款需向销售确认。"],
  ["blog/private-deployment-7-steps.html", "企业IM私有化部署：7个评估步骤｜Aliao AI", "从业务目标、容量与数据边界到迁移验收的部署评估步骤；实施范围和服务等级协议需向销售确认。"],
  ["blog/capacity-planning-cto-playbook.html", "企业IM容量规划评估方法｜Aliao AI", "梳理连接并发、消息吞吐、热点与扩容需求；具体性能基线、测试条件和交付范围需向销售确认。"],
  ["blog/recall-and-audit-design.html", "消息撤回与审计设计参考｜Aliao AI", "评估消息撤回、日志留存与审计边界；具体功能、控制措施与实施范围需向销售确认。"],
  ["blog/upgrade-and-rollback-policy.html", "企业IM升级与回滚评估｜Aliao AI", "梳理稳定分支、灰度发布、回滚与复盘要求；具体实施安排及服务条款需向销售确认。"],
  ["blog/no-vendor-lockin-governance.html", "源码授权与长期治理评估｜Aliao AI", "评估授权边界、技术资产和供应商依赖；具体授权、交付与服务条款需向销售确认。"],
  ["cases/index.html", "企业通讯场景评估示例｜Aliao AI", "区域平台、企业客服与集团协同的评估示例，不代表已交付客户项目；客户证据、性能与交付周期需向销售确认。"],
  ["cases/regional-platform.html", "区域平台：多租户通讯评估示例｜Aliao AI", "多租户与跨区域通讯的假设场景，供讨论部署、容量与迁移要求；实际客户证据、性能与交付范围需向销售确认。"],
  ["cases/customer-service.html", "企业客服：会话系统评估示例｜Aliao AI", "客服会话替换的假设场景，供讨论数据边界、工单与迁移要求；集成状态、客户证据和实施范围需向销售确认。"],
  ["cases/group-collaboration.html", "集团协同：权限与审计评估示例｜Aliao AI", "集团协同的假设场景，供讨论组织权限、审批和审计要求；控制措施、客户证据与实施范围需向销售确认。"],
  ["compare/index.html", "企业通讯选型评估中心｜Aliao AI", "梳理企业通讯的数据控制、部署、集成与迁移需求；各产品当前能力需向对应厂商确认，Aliao AI实施范围需向销售确认。"],
  ["compare/blu-ying-rongyun-huanxin.html", "蓝莺IM、融云、环信、网易云信选型参考｜Aliao AI"],
  ["compare/workplus-lansin-360.html", "WorkPlus、蓝信、360织语选型参考｜Aliao AI"],
  ["compare/secret-message-suite.html", "默往、思语IM、信源密信、企业密信选型参考｜Aliao AI"],
  ["compare/lanxin-qiananxin-qiliantong.html", "蓝信、企安信、企联通、企业传书选型参考｜Aliao AI"],
  ["compare/haiou-wildfire-xiaotian.html", "海鸥IM、野火IM、小天互连选型参考｜Aliao AI"],
  ["compare/customer-message-migration.html", "客户会话与迁移选型参考｜Aliao AI"],
].map(([file, title, description]) => ({
  file, title,
  description: description || "从数据控制、组织权限、接口与迁移要求梳理选型问题；各产品当前能力需向对应厂商确认，Aliao AI集成与实施范围需向销售确认。",
  route: `/${file.replace(/index\.html$/, "")}`,
  lang: "zh-CN", ogLocale: "zh_CN",
  canonical: `https://aliao.site/${file.replace(/index\.html$/, "")}`,
}));

export const secondaryLocales = [{ lang: "zh-CN", prefix: "", hreflang: "zh-CN", ogLocale: "zh_CN" }];

export const comparisonFaqPairs = (html) => [...html.matchAll(/<article class="compare-faq">\s*<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>\s*<\/article>/g)]
  .map(([, question, answer]) => [plainText(question), plainText(answer)]);

const escape = (text) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
export const secondarySchema = (html, page) => {
  const graph = [{
    "@type": "WebPage", "@id": `${page.canonical}#webpage`,
    url: page.canonical, name: page.title, description: page.description, inLanguage: page.lang,
    isPartOf: { "@type": "WebSite", name: "Aliao AI", url: "https://aliao.site/zh/" },
  }];
  const pairs = comparisonFaqPairs(html);
  if (pairs.length) graph.push({
    "@type": "FAQPage", "@id": `${page.canonical}#faq`, url: `${page.canonical}#compare-faq`, inLanguage: page.lang,
    mainEntity: pairs.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
  });
  return { "@context": "https://schema.org", "@graph": graph };
};

export const secondarySchemaIssues = (data, html, page) => JSON.stringify(data) === JSON.stringify(secondarySchema(html, page))
  ? [] : ["secondary schema differs from visible copy/metadata"];

export const applySecondaryMetadata = (html, page) => {
  const image = "https://aliao.site/assets/og-aliao-ai.png";
  const alt = "Aliao AI企业通讯评估参考";
  const meta = (key, value) => `  <meta ${key.startsWith("og:") ? "property" : "name"}="${key}" content="${escape(value)}">`;
  const tags = [
    `  <title>${escape(page.title)}</title>`, meta("description", page.description),
    `  <link rel="canonical" href="${page.canonical}">`,
    ...["zh-CN", "x-default"].map((lang) => `  <link rel="alternate" hreflang="${lang}" href="${page.canonical}">`),
    ...Object.entries({ "og:type": "website", "og:site_name": "Aliao AI", "og:title": page.title, "og:description": page.description,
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
