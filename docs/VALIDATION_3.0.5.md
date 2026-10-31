# 3.0.5 验收记录

日期：2026-10-31。基于 `main` 分支 `6f6f7a3`（3.0.4），开始时工作区干净。版本号已更新至 3.0.5（`package.json` 及 lockfile 根包），依赖版本不变。仅修改仓库文件，未执行 git commit、git push 或任何发布。

工作期间外部操作将 HEAD 推进至 `b92a669`（“3.0.4 更新 Linux 视觉基线以匹配 3.0.x 合规文案”），仅涉及 4 张 Linux 视觉基线。本轮未执行该提交或基线更新，已保留这些外部变更。以下页面/文案对比仍以任务起始的 `6f6f7a3` 为基线；最终工作区没有对视觉基线追加修改。

## 排版修正与检查范围

- 在 `js/i18n.js` 修正 7 条中文翻译，去除“网页端 与管理端入口”“与 网页端 访问”“可用性与 服务等级协议 条款”等术语替换遗留的空格。保留 `Aliao AI`、`Agent Studio`、`AI Agent`、API、MCP、数字与中文之间的正常间距。
- 在 `scripts/lib/core-components.mjs` 修正 Offer JSON-LD 两句说明的拼接方式：中文句号后不加空格，英语和阿语仍保留单个词间空格。
- 全部页面均通过 `node scripts/generate-language-pages.mjs` 生成，覆盖 en/zh/ar × index/features/faq/pricing 共 12 页。仓库实际只有 4 个中文核心页面；本轮改动涉及这 4 页的正文和 JSON-LD，英语与阿语页面字节不变。
- 完成中、阿各 464 条翻译词条的空格扫描。阿语词条及生成页面未发现重复词间空格或标点前多余空格，未做无依据的阿语文案改写。
- 新增 `scripts/lib/localization-checks.mjs`，由现有 `scripts/check-seo-geo.mjs` 调用，随 `bash scripts/check-seo.sh` 和现有 CI SEO 步骤执行。覆盖中文孤立空格、连续水平空格、阿语标点前空格及通用 Agent/Webhooks/SLA/Starter/Growth/Web 术语残留；检查正文、可访问属性、元数据及解析后的 JSON-LD，跳过代码和样式内容。品牌名与 schema 平台标识有明确例外；既有 meta keywords 保留搜索词，不作为正文术语残留，但仍检查空格。最后一次复查曾将 Pricing 搜索关键词中的 AI Agents 误报为正文，已修正检查范围并重跑通过。
- 静态 FAQ 检查要求三语首页和 FAQ 页各有 8 题，共 48 组可见问答与 FAQPage JSON-LD 逐字一致；同语言的首页与 FAQ 页一致，英语问答与共享源一致。

## 路由与三语术语复查

中文正文采用智能体、事件回调、服务等级协议、入门版和成长版；阿语沿用 الوكلاء/الوكيل、إشعارات الويب、اتفاقية مستوى الخدمة、البداية 和 النمو。保留 `Agent Studio` 与 `AI Agent` 产品/导航名称，以及 API、MCP、iOS、Android 等技术标识。

仓库没有 `zh/download.html` 或 `ar/download.html`。三语核心页面的 Apps、Sign in、体验产品等入口均链接到已有中文 `/download.html`；该页面不加载 `js/i18n.js`。Worker 仅转交静态资产，没有下载页语言重写规则。下载页、博客、案例、对比和其他非核心页面均不由语言生成器管理；本轮没有新增路由或伪造这些页面的 en/ar hreflang。下载页不包含需要统一的 Agent/Webhooks/SLA/Starter/Growth 套餐或功能术语，其历史中文 Web 平台标签仍保留。

对全部 12 个核心页面的 `<meta>` 与 `<link>` 属性逐项与 `6f6f7a3` 比较，完全一致，包含 canonical、hreflang、OG URL/locale/alternate/title/description 和 Twitter。下载页及 sitemap、robots、Worker 路由也保持不变。

## 公开断言与 AI 发现文件

- 以 3.0.4 和 `data/public-facts.json` 为复查基线。全部 12 个核心 HTML 去除空白后与 `6f6f7a3` 完全一致，证实本轮页面改动只涉及空格，没有新增或强化产品、客户、渠道、认证、性能或服务承诺。核心页和 AI 发现文件的风险词回归扫描通过。
- 事实登记保持 13 条，其中 6 条渠道记录仍为 `needs-founder-evidence`。`check:facts` 只验证登记结构、文件与关键词，不构成独立业务审计。
- `llms-full.txt` 原有 5 条直接问答现改为从共享 `faqItems` 生成完整 8 题，顺序和文本与英语页面 FAQ 完全相同；生成器 `--check` 和 SEO 检查均会阻止该区段漂移。
- `llms.txt` 继续使用摘要格式。逐题核对产品范围、团队聊天定位、渠道确认、部署选项、AI 数据控制、开发扩展、套餐额度和演示证据边界；补齐模型路由、人工审批需实施依据和约定条款的表述。两份文件的复查版本均更新至 3.0.5。
- 8 题共同维持的边界：集成额度不证明具体渠道已接入；部署可用性、实施范围、安全/合规要求和合同条款需确认；模型路由、数据驻留、保留、人工审批、审计、认证、可用性和服务等级协议需确认；演示不证明客户数量、实测成果、实际第三方集成、认证或服务承诺。
- 复查结论仅说明本轮未引入新的未证实断言。共享旧下载页仍含“加密通讯”“官方签名”等既有文案，且不在生成器范围内；这些内容未由本轮核实为事实，也未扩散到核心页面或 AI FAQ。非核心旧文案不属于本轮全站合规认证。

## 检查结果

| 检查 | 结果 |
| --- | --- |
| `node scripts/generate-language-pages.mjs` | 通过，输出 12 个核心页面及 `llms-full.txt` 的共享 FAQ 区段 |
| `node scripts/generate-language-pages.mjs --check` | 通过，页面与 AI FAQ 均无生成漂移 |
| `npm run check:facts` | 通过，13 条记录，6 条仍待创始人证据 |
| `npm run test:headers` | 通过，43 个 HTML 路由、146 个静态资源 |
| `npm run test:performance` | 通过，预算不变；index 50,350/80,000、features 21,218/40,000、faq 20,114/30,000、pricing 16,305/30,000 字节；i18n 79,264/90,000、JS 总量 124,677/150,000、CSS 总量 160,825/180,000 字节 |
| `npm run audit:assets` | 通过，73 个源文件、4 个外部域、4 处引用；报告已刷新，源文件数增加来自静态检查模块 |
| `bash scripts/check-seo.sh </dev/null` | 通过，包含 SEO/GEO、语言元数据、sitemap、本地化空格/术语、48 组 FAQ 与 AI FAQ 一致性检查 |
| `bash scripts/check-pricing-structure.sh </dev/null` | 通过，含 Pricing 结构与 CTA 检查 |
| `bash scripts/check-css-architecture.sh </dev/null` | 通过 |
| `node --check` | i18n、生成器、core-components、localization-checks、check-seo-geo 均通过 |
| 静态检查正反例 | 通过：12 个空格/术语反例被拒绝（含正文、属性、HTML 实体、JSON-LD 和阿语），6 个正常品牌/技术词/阿语词间距及代码例外通过；另有 2 个 keywords/description 边界用例通过 |
| 元数据与语义不变性 | 通过：12 页去除空白后与 `6f6f7a3` 相同；所有 meta/link 属性相同；下载页、事实登记、Worker、部署配置、sitemap、robots 和 headers 不变 |
| Playwright `tests/quality --list` | 通过，发现 42 项测试；仅发现用例，不代表执行通过 |
| `npm run test:quality` | 生成检查通过；预览服务报 `listen EPERM: operation not permitted 127.0.0.1:4175`，42 项浏览器测试未执行 |
| `git diff --check` | 通过 |
| `test:visual` / `test:visual:update` | 均未运行，未修改视觉基线或容差 |

## 验证边界

当前沙箱禁止预览服务监听本地端口，本轮没有桌面、移动端、可访问性或 RTL 浏览器执行结果。去除空格后的实际换行仍需在允许预览端口的环境复核；历史浏览器结果不能视为 3.0.5 结果。

CSS、事实登记及其证据状态、部署配置均与起始版本一致。视觉截图与外部推进后的 `b92a669` 一致，本轮没有追加改动。工作留在原 `main` 分支；本轮未提交、推送或发布。
