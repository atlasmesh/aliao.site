# 3.0.4 验收记录

日期：2026-10-31。基于 `main` 分支 `3d48083`（3.0.3），开始时工作区干净。仅修改仓库文件，未执行 git commit、git push、任何发布或带生产参数的预检。

## 事实复核与修订

覆盖 en/zh/ar 的 index、features、faq、pricing 共 12 个核心路由，以及 `llms.txt`、`llms-full.txt` 和各页 JSON-LD。以 `data/public-facts.json` 为已登记范围，不把网站既有文案本身视为新的独立证明。

| 发现 | 3.0.4 处理 |
| --- | --- |
| 首页“Connect any system”、HubSpot 建单示例、智能体画布“Live” | 改为销售确认系统支持、通用客户管理示例、工作流示意；不再暗示 HubSpot 已接入 |
| 安全完成整套工作流、无需代码、完整可观测性、追踪每次决策 | 改为已登记的 Agent Studio/工具调用/扩展接口，以及需要确认的工作流、审批、安全和日志要求 |
| 实时全设备同步、自动更新所有客户画像/分群、从每次会话构建客户信息 | 改为已登记的平台与成长版套餐范围，具体工作流需确认 |
| Features “+34.8%”和基于历史数据改善效果的描述 | 改为非量化审阅示例，明确不代表实测或预测效果 |
| Features 已有 SDK、无限 API 能力表述 | 收敛至已登记的 API、事件回调、插件、MCP、工具调用，具体集成需确认 |
| Pricing “Scale without limits”、企业版推荐、SSO/SCIM 和定制数据驻留能力项 | 改为套餐比较、定制方案、身份/审计及数据驻留需求；企业范围仍需确认 |
| 年付“Save 20%”与既有 $18/$14 展示不一致，且无获批年付规则依据 | 移除折扣百分比，保留既有 $0/$18/$14 展示，补充币种、计价单位及现价、年付、税费、超额与合同条款的确认说明；不新增商业认证 |
| llms-full.txt 的加密、SSO/SCIM、日志和默认不训练共享模型断言 | 改成需就具体实施核验的控制与合同事项；移除未登记的 SDK、工单接入等能力断言 |
| FAQ 每次会话均连接自主智能体的泛化承诺 | 改为已登记产品范围和成长版套餐内容 |
| SoftwareApplication / Offer | 功能名称与登记的客户管理、分群、AI 营销自动化对齐；本地化 alternateName，并说明集成额度不证明渠道可用、现行商务条款需确认 |

事实登记文件逐字节不变：13 条记录，其中 7 条 `verified-in-repo`、6 条 `needs-founder-evidence`。没有改变 evidence/status，也没有新增认证、客户数量、性能或 SLA 事实。保留企业即时通讯、客服、私域运营、iOS/Android/Web、全部部署选项、Agent Studio/API/webhooks/工具调用/插件/MCP、套餐名称与 Starter/Growth 额度。

## FAQ 与语言一致性

- `scripts/lib/core-components.mjs` 的共享 `faqItems` 从 6 题增至 8 题：首页与 FAQ 页共用同一问答源，JSON-LD 使用同一翻译函数。
- 两条新增题分别解释入门版/成长版内容（依据 `pricing-starter-package`、`pricing-growth-package`），以及演示不能证明客户数量、实测成果、上线集成、认证或 SLA 承诺。后者说明证据边界，不增加产品能力事实。
- 三语题目顺序与含义一致：产品定义、团队聊天定位、渠道、部署、数据控制、开发扩展、套餐内容、演示证据边界。6 个首页/FAQ 页均为 8 题，共 48 组问答；可见 HTML 文本与 FAQPage 问答字符串逐字一致。Features/Pricing 没有 FAQPage。
- 统一中文及阿语的套餐译名；翻译原先的普通 Web/Webhook/SMS/SLA 标签和导航无障碍名称，修正中文“控制平面”等生硬表达。保留 Agent Studio、AI Agent、Aliao 等产品名；API/MCP/VPC/CRM 等标准缩写、iOS/Android、渠道品牌、语言切换标签与示例头像缩写/网址不作为未翻译正文处理。
- FAQ title/description/OG/Twitter 内容与新增采购问题同步；Features 描述明确成长版能力，Pricing 阿语元信息使用一致的套餐译名。canonical、互指 hreflang、x-default、OG URL/locale、schema URL/语言均通过 SEO/GEO 检查；阿语保持 `ar-AE`、`dir="rtl"`。

## 生成方式与版本

- 修改共享模板、`js/i18n.js`、生成器元数据和 `scripts/lib/public-copy.mjs`。后者在生成器中幂等修订英文输入文案，再交由统一翻译流程生成三语页面；未直接编辑生成后的 HTML。
- 执行 `node scripts/generate-language-pages.mjs` 生成全部 12 页，并用 `--check` 验证二次生成无漂移。
- `package.json`、`package-lock.json` 顶层及 lockfile 根包版本均为 3.0.4。
- 更新 `CHANGELOG.md`；资产审计刷新 `docs/ASSET_AUDIT.md`，新生成器模块使源文件计数由 71 变为 72。

## 检查结果

| 检查 | 结果 |
| --- | --- |
| `node scripts/generate-language-pages.mjs` | 通过，12 个核心路由由生成器输出 |
| `node scripts/generate-language-pages.mjs --check` | 通过，无生成漂移 |
| `npm run check:facts` | 通过，13 条记录、6 条待创始人证据；该检查校验登记结构、文件与关键词，不代表独立业务审计 |
| `npm run test:headers` | 通过，43 个 HTML 路由、146 个静态资源 |
| `npm run test:performance` | 通过，未调整预算；index 50,350/80,000、features 21,218/40,000、faq 20,114/30,000、pricing 16,305/30,000 字节；i18n 79,273/90,000、JS 总量 124,686/150,000、CSS 总量 160,825/180,000 字节 |
| `npm run audit:assets` | 通过，72 个源文件、4 个外部域、4 处引用，报告已刷新 |
| `bash scripts/check-seo.sh </dev/null` | 通过，含 SEO/GEO、互指语言路由与 sitemap 检查 |
| `bash scripts/check-pricing-structure.sh </dev/null` | 通过，含 Pricing 结构与 CTA 检查 |
| `bash scripts/check-css-architecture.sh </dev/null` | 通过 |
| `node --check` | i18n、生成器、core-components、public-copy、FAQ 测试均通过 |
| Playwright `tests/quality --list` | 通过，发现 42 项测试，6 个 FAQ 用例均已要求每页 8 题；不代表执行通过 |
| Python 标准库静态解析 | 通过：12 页嵌套、lang/dir、唯一 canonical，48 组 FAQ 与 schema 逐字一致，各语言首页/FAQ 相同；zh/ar 正文及无障碍文本无非例外英文词残留 |
| 风险文案扫描与不变性校验 | 通过：核心页及 llms 无 HubSpot/+34.8%/任意系统/折扣百分比/无限扩展/既有固定 SLA 或认证断言；事实登记、CSS、视觉基线、部署配置与 HEAD 字节一致 |
| `git diff --check` | 通过 |
| `npm run test:quality` | 生成检查通过；预览服务报 `listen EPERM: operation not permitted 127.0.0.1:4175`，42 项浏览器测试未执行 |
| `test:visual` / `test:visual:update` | 均未运行；未更新截图基线或容差 |

## 剩余验证边界

当前沙箱不能启动本地预览端口，因此没有本轮桌面、移动端、可访问性或 RTL 浏览器执行结果。文案长度变化及新增 FAQ 的实际布局仍需在允许预览服务的环境复核。历史版本的视觉差异和浏览器通过记录不能视作 3.0.4 结果。

CSS、`tests/visual/`、事实登记、`wrangler.jsonc`、`.assetsignore`、`robots.txt`、`sitemap.xml` 均未改变；未提交、推送或发布。
