# 3.0.7 静态验证记录

日期：2026-10-31。基于 `main` 分支 `99d12cc`（3.0.6），开始时工作区干净。仅修改仓库文件并运行静态检查，未执行 git commit、git push 或任何生产发布。`package.json` 和 `package-lock.json` 的顶层、根包版本均为 3.0.7，依赖未变。

## 范围与元数据

- 逐页检查 en/zh/ar × index/features/faq/pricing 共 12 个生成器管理的核心页面；同时检查生成器、共享 FAQ/JSON-LD、翻译来源、事实注册表及两份 AI 发现文件。
- 原英文首页和 FAQ 的 description 超过 160 字符，Features 标题为 61 字符；现已缩短。每页 `<title>`、`og:title`、`twitter:title` 共用标题，meta/OG/Twitter description 共用描述，避免摘要独立维护后丢失套餐范围或采购确认条件。
- 三语文案均与可见产品、套餐和部署范围一致。FAQ 摘要保留采购前确认数据控制、认证依据及服务条款的含义；Features 摘要中的 CRM/营销自动化明确属于 Growth / 成长版 / باقة النمو。
- 每页均有唯一 canonical、en/zh-CN/ar-AE/x-default 四个 alternate，指向同页面家族的实际语言路由；x-default 指向英文。检查全部 12 页即同时覆盖互相回链。OG URL 对应 canonical，locale 及两个 alternate locale 正确。
- Twitter 使用 `summary_large_image`；OG/Twitter 图片 URL 一致、使用站点 HTTPS 地址且本地文件存在，alt 文本非空、本地化且互相一致。

以下长度按实体解码后的 Unicode 字符计数，空格和标点计入。中阿另经可读性复查；数字不代表搜索引擎实际展示宽度。

| 页面 | title 字符 | description 字符 |
| --- | ---: | ---: |
| `index.html` | 47 | 143 |
| `features.html` | 52 | 158 |
| `faq.html` | 46 | 144 |
| `pricing.html` | 51 | 133 |
| `zh/index.html` | 27 | 70 |
| `zh/features.html` | 24 | 54 |
| `zh/faq.html` | 25 | 55 |
| `zh/pricing.html` | 23 | 52 |
| `ar/index.html` | 53 | 134 |
| `ar/features.html` | 45 | 147 |
| `ar/faq.html` | 47 | 132 |
| `ar/pricing.html` | 44 | 131 |

## GEO、事实及合规口径

- `llms.txt` 的产品定义与注册表一致，CRM、营销自动化和 Agent Studio 明确归入 Growth；部署、数据控制等实施细节补充向销售确认。两份文件均明确未证实的渠道集成状态，不将原生会话层等同于第三方渠道已上线。
- 两份文件补齐中阿 Features/Pricing/FAQ 链接，均涵盖全部 12 个核心 canonical，复查版本为 3.0.7。英文摘要仍为主要 AI 发现内容，新增的语言标签只用于发现已有本地化页面。
- 检查产品、应用端、部署选项、扩展接口、套餐名称与额度，以及六项待证据渠道。`llms-full.txt` 的摘要与直接问答分开检查，防止正确的 FAQ 掩盖摘要漂移；直接问答仍与 `faqItems` 的八题逐字一致。
- 英中阿首页、FAQ 各八题，共 48 组可见问答，与 FAQPage 逐字一致（解码 HTML 实体、规范展示空白后）；同语言两个页面一致。涉及渠道、部署、数据控制、集成和演示证据的答案均保留向销售确认。三语 FAQ 及 Pricing 的数字额度与注册表匹配。
- Organization 名称、网址、邮箱、描述与站点及对应语言首页一致；WebSite、WebPage、SoftwareApplication 的语言、网址、实体引用、标题和描述一致；FAQ URL 和面包屑目标正确。Starter Offer 的名称、价格、货币、价格页 URL 和额度与可见价格页及 FAQ 一致，并保留商务确认条件。现有应用端和六项 featureList 来自已登记产品范围，没有新增业务主张。
- JSON-LD 未包含客户数、员工数、评分、评论、认证或 SLA 保证等无依据数据。检查拒绝额外 JSON-LD 块、重复节点、未审查字段/类型及错误引用；未来添加字段时需同步检查规则和事实依据。
- 复查三语正文、元数据、JSON-LD 和 AI 摘要，未发现新增的绝对化/最高级、认证、客户数或 SLA 承诺。已登记的“无限消息/无限成员”仅为套餐额度。阿语演示中的 `معتمد` 表示示例中的获批模型/工作流，不是外部认证。
- `data/public-facts.json` 未改动：13 条事实，6 条渠道事实仍为 `needs-founder-evidence`，没有将待证据状态提升为已证实。

## 防回归与检查结果

`scripts/check-seo-geo.mjs` 调用新增 `scripts/lib/seo-geo-checks.mjs`，检查缺失、空值、重复、长度、社交摘要一致性、语言/方向、图片、canonical/hreflang、schema 身份与套餐、注册表摘要及销售确认边界。已知高风险表述检查覆盖全部 12 页及两份 AI 发现文件，不再只检查首页。

`scripts/test-seo-geo.mjs` 使用仓库页面的内存副本构造反例，不启动服务器、不更改页面。六组测试覆盖正常三语元数据、属性顺序/单双引号/实体编码，以及缺失/空白/重复字段、错误链接和 locale、错误卡片/图片、超长摘要、虚构 schema 字段/价格、错误额度和缺少渠道确认。数字比较保留千位数语义，5,000 改为 50,000 会被拒绝。正例保留证据边界与已登记的无限套餐额度。

| 检查 | 结果 |
| --- | --- |
| `node scripts/check-seo-geo.mjs` | 通过，12 套元数据、schema、48 组 FAQ、事实摘要与证据边界 |
| `npm run check:facts` | 通过，13 条事实，6 条待证据 |
| `node scripts/generate-language-pages.mjs --check` | 通过，无生成漂移 |
| `git diff --check` | 通过 |
| `node --test scripts/test-seo-geo.mjs` | 通过，6/6 组 |
| 四个变更/新增 JS/MJS 文件的 `node --check` | 通过 |
| 与 `99d12cc` 的正文及 FAQPage 比较 | 12 个 body 区块（排除 JSON-LD）及所有 FAQPage 数据未变 |

生成步骤使用 `node scripts/generate-language-pages.mjs`，所有页面变更均由共享生成器输出。CSS、布局、路由、视觉基线、依赖及部署配置没有修改。

## 验证边界

- 按本轮授权跳过 Playwright：已知沙箱预览监听端口会因 `listen EPERM` 失败，本轮未重试，也不声称浏览器测试通过。未验证实际浏览器交互、截图、可访问性或运行时元数据行为。
- 静态检查不验证线上 HTTP、爬虫实际抓取、搜索摘要截断、社交平台缓存或富结果资格。没有访问或发布生产环境。
- 本轮三语复查范围为上述 12 个核心页面；共用的中文旧下载页、博客、案例、对比页等不属于三语生成器范围，未据此声明全站旧文案或全站 SEO/合规通过。
- 注册表的 `verified-in-repo` 表示仓库内有对应内容，不代表独立外部证据。关键词/事实片段匹配及风险词规则只能捕获已覆盖的回归，不能自动证明翻译语义、所有新增主张或业务合规；未证实的渠道、认证、客户成果和服务条款继续需向销售确认。
