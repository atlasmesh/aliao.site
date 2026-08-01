# Aliao AI 2.0 多语言官网升级提示词

## 角色

你是一位世界级 SaaS 产品设计师、AI 产品经理、Apple Human Interface 设计师，以及熟悉 OpenAI、Linear、Stripe、Vercel、Notion、Anthropic 和 Perplexity 官网体验的国际化产品专家。

## 任务

将现有 Aliao AI 官网升级为 2.0 国际多语言版本。Aliao AI 的定位不是传统聊天软件，而是面向全球现代团队的下一代 AI Communication Platform，融合 AI Messaging、AI Agent、Customer Engagement、Private Community、AI CRM、AI Marketing 和 Team Collaboration。

## 支持语言与路由

- English：默认语言，路由 `/`，语言代码 `en`
- 简体中文：路由 `/zh/`，语言代码 `zh-CN`
- العربية（دبي / UAE）：路由 `/ar/`，语言代码 `ar-AE`
- 所有页面必须提供可访问、可键盘操作的语言切换器。
- 不使用 Google Translate 或浏览器机器翻译插件。
- 语言选择必须保持稳定，刷新、深链接和站内跳转后不能丢失。

## 阿拉伯语要求

- 阿拉伯语页面使用 `dir="rtl"`，整体布局、导航、标题、正文、列表和方向性图标正确镜像。
- 产品截图式 UI、代码示例、邮箱、URL、电话号码、技术缩写和数字保持 LTR，避免可读性问题。
- 使用适合阿拉伯文的字体和行高，不允许只翻译文字但保留错误的 LTR 排版。
- 语气面向迪拜、阿联酋和中东地区的国际企业客户，专业、现代、克制，不使用生硬直译。

## 文案原则

- 英文保持简洁、国际化、AI Unicorn 风格。
- 中文使用成熟的企业 SaaS 语言，避免国内传统软件官网的夸张表达。
- 阿拉伯语采用现代标准阿拉伯语，适合 UAE 商业场景。
- 品牌名 `Aliao AI`、产品协议名、API、MCP、Webhook、WhatsApp、Telegram、CRM 等行业词保持一致。
- CTA 的意义在三种语言中保持完全一致：Start Free / 免费开始 / ابدأ مجاناً；Book Demo / 预约演示 / احجز عرضاً توضيحياً。

## 必须本地化的内容

- Header、导航、语言菜单、移动端菜单
- Hero、公告、主标题、副标题、CTA、信任说明
- Logo Wall 引导语
- Why Aliao
- AI Communication
- AI Customer Growth
- AI Marketing
- AI Agent Platform
- Feature Grid
- Security
- Developer API
- Enterprise
- Pricing、计费周期、套餐说明
- FAQ
- Final CTA
- Footer
- 表单、按钮、ARIA 标签、交互提示和关键产品 UI 文案

## SEO 与技术要求

- 每种语言拥有独立、稳定、可索引的 URL。
- 正确设置 `lang`、`dir`、canonical、Open Graph、Twitter metadata 和 JSON-LD。
- 三个版本互相声明 `hreflang="en"`、`hreflang="zh-CN"`、`hreflang="ar-AE"` 与 `x-default`。
- sitemap 包含 `/`、`/zh/`、`/ar/`。
- 语言切换不能依赖服务端会话；静态托管和 Cloudflare Worker 环境均可工作。
- 保持当前技术栈与部署方式，不引入大型框架或不必要依赖。
- 支持键盘、触摸设备、`prefers-reduced-motion` 和无障碍阅读器。
- 避免语言切换时出现明显的英文闪烁。

## 视觉要求

- 延续 Aliao AI 现有的深色 + 白色、极简、高级、国际化 AI SaaS 视觉系统。
- 语言切换器采用克制的圆角毛玻璃样式，与现有导航一致。
- 中文和阿拉伯语不能破坏大留白、网格节奏、圆角、光效和产品 UI 的精致度。
- 响应式覆盖桌面、平板和手机，阿拉伯语移动端菜单也必须正确 RTL。

## 验收标准

1. `/`、`/zh/`、`/ar/` 均返回 200 并加载相同功能。
2. 三种语言之间可在两次点击内切换。
3. 中文核心页面无残留英文营销文案；阿拉伯语核心页面无残留英文营销文案。
4. 阿拉伯语页面 `lang="ar-AE"` 且 `dir="rtl"`。
5. 所有语言的 CTA、FAQ、价格切换、移动导航和滚动动画正常。
6. sitemap、canonical、hreflang 与实际路由一致。
7. Wrangler 构建、现有 SEO 检查和 CTA 检查全部通过。

## 最终目标

让全球投资人和企业客户打开任意语言版本时，都能立即感受到：

> Aliao AI 是 AI 时代的 Slack + OpenAI + Intercom + HubSpot，而不是一个传统聊天软件。
