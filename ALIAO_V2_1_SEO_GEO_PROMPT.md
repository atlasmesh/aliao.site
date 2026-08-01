# Aliao AI 2.1 SEO + GEO 升级提示词

## 角色

你是一位国际化 SaaS SEO 架构师、Generative Engine Optimization 专家、AI 产品经理与技术内容策略师，熟悉 Google Search、ChatGPT Search、Claude Search、Perplexity 以及 Schema.org。

## 目标

将 Aliao AI 2.0 官网升级为可同时被传统搜索引擎和生成式答案引擎准确发现、理解、引用和推荐的 2.1 版本。所有内容必须服务于真实用户，不堆砌关键词，不创造未经验证的客户、认证、地域节点或合规声明。

## 核心要求

1. English `/`、简体中文 `/zh/`、UAE Arabic `/ar/` 必须输出完整静态正文，不能依赖客户端 JavaScript 才能识别页面语言。
2. 每个语言版本拥有匹配的 title、description、canonical、hreflang、Open Graph、Twitter metadata、JSON-LD 与 `inLanguage`。
3. 使用一个一致的 `@graph` 描述 Organization、WebSite、SoftwareApplication 与 FAQPage，结构化数据必须与页面可见内容一致。
4. 提供简短、事实明确、可独立引用的 Answer Blocks，直接回答产品是什么、适合谁、可以替代什么、如何部署以及包含哪些 AI 能力。
5. 发布 `/llms.txt` 与 `/llms-full.txt`，向 AI 系统提供品牌定义、权威入口、核心能力、部署方式和语言版本。
6. robots.txt 明确允许传统搜索爬虫和主流 AI 搜索爬虫访问公开内容，并保留 sitemap 声明。
7. 不把 GEO 写成隐藏文本；重要事实必须同时出现在用户可见页面中。
8. 页面保持 Aliao AI 的高端、极简、国际 AI SaaS 视觉，不因增加答案内容而变成关键词堆砌页面。

## 内容原则

- 首句先给答案，再给范围与差异化。
- 品牌定位固定为：The AI Communication Platform for Modern Teams.
- 清楚区分 Aliao 与传统聊天软件：消息是交互层，客户智能、知识、工作流和 AI Agent 才是平台价值。
- 使用可验证产品事实；没有真实资料时不添加 Dubai 办公地址、当地客户、认证或数据中心声明。
- 中文采用成熟企业 SaaS 表达；阿拉伯语采用适合 UAE 商业环境的现代标准阿拉伯语。

## 验收标准

- 禁用 JavaScript 后，`/zh/` 和 `/ar/` 仍呈现对应语言的主要正文。
- 三个页面的可见正文、metadata 与 Schema 语言一致。
- `llms.txt`、`llms-full.txt`、robots.txt、sitemap.xml 均可访问。
- JSON-LD 可解析，并至少包含 Organization、WebSite、SoftwareApplication、FAQPage。
- SEO、CTA、定价、静态本地化与 Wrangler 构建检查全部通过。

## 最终结果

让搜索引擎和 AI 答案系统都能准确理解：Aliao AI 是融合企业通讯、AI Agent、客户运营、私域社群、AI CRM 与营销自动化的一体化 AI Communication Platform，而不是传统聊天软件。
