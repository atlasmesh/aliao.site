# 3.0.3 验收记录

日期：2026-10-31。基于 `main` 分支 `0a57766`（3.0.2），开始时工作区干净。本轮仅修改仓库文件并运行检查，未执行 git commit、git push 或任何生产发布；所有检查均未携带生产发布参数。

## 修改范围

- `CHANGELOG.md`、`UPGRADE_PLAN.md`、`docs/VALIDATION_3.0.2.md`：更正 3.0.2 的实际浏览器验证状态。用户提供的沙箱外 `test:quality` 为 36/36 通过；`test:visual` 四项失败：homepage desktop 264658px、pricing desktop full page 高度 3235 对 3175 / 157567px、FAQ mobile navigation 13071px、Arabic mobile RTL 50580px。四项与 `64bb97f` 一致，属既有基线漂移，待负责人决定是否更新基线。
- `js/i18n.js`：将中文首页、Features 及共享 FAQ 中的通用 Agent 统一为“智能体”，包括“测试智能体”；保留 Agent Studio、AI Agent、Aliao Agent 平台和对应产品导航名称。阿拉伯语 Features 中的通用英文 Agent 改为“وكلاء”，其余相关词已使用阿拉伯语，原有产品名译法保留。
- `scripts/lib/core-components.mjs`：将 Features 的智能体能力块纳入共享模板，“Connect any system”改为需销售确认系统接入支持；Pricing 移除缺少依据的“Most popular”、无限企业 AI 和专属成功团队承诺，将企业能力、部署及服务条款明确为销售确认事项，并补充套餐额度不代表特定渠道已集成的说明。
- FAQ 仅改共享 `faqItems` 与翻译目录：部署范围、具体集成、认证依据、可用性及 SLA 条款均需销售确认。未手改 FAQ 可见文本或 JSON-LD 产物。
- `tests/quality/faq.quality.spec.mjs`：新增一个参数化 FAQ 一致性测试，覆盖 en/zh/ar 的首页和 FAQ 页共 6 个路由；检查唯一 FAQPage、语言、6 组问答，并展开问答后逐字比较显示文本与 schema。
- `package.json`、`package-lock.json`：根包及 lockfile 根包版本设为 3.0.3。
- 运行生成器更新 en/zh/ar 的 `index.html`、`features.html`、`pricing.html`、`faq.html`，共 12 页；所有 HTML 差异均由生成器产生。
- `docs/ASSET_AUDIT.md` 由 `npm run audit:assets` 刷新，新 quality 测试使扫描源文件数变为 71；外部资产仍为 4 个域、4 处引用。

## 合规口径与事实登记复核

- 三语 Features 的渠道说明已要求销售确认；营销演示保留明确的“工作流示意”标识，其中预测提升数值属于该示意界面。宽泛的系统接入承诺已收紧。
- Pricing 的 Starter/Growth 公开价格及额度保持不变，包括 Starter 的 3 个集成；新增说明明确额度不等于任何特定渠道已经接入。Enterprise 能力和支持范围需销售确认。
- 三语 Features、Pricing、FAQ 未发现客户数量、已获认证或固定 SLA/可用率数值的断言；移除了暗示客户偏好的“Most popular”，FAQ 和 Pricing 均明确认证依据、可用性及 SLA 需要销售确认。
- `data/public-facts.json` 字节不变：13 条记录，6 条渠道记录仍为 `needs-founder-evidence`，未变更任何 evidence 或 status。既有部署选项、API/Webhook/插件/MCP 等扩展接口与公开套餐额度保持与登记一致。

## 检查结果

| 检查 | 结果 |
| --- | --- |
| `node scripts/generate-language-pages.mjs` | 通过，生成 12 个核心路由 |
| `node scripts/generate-language-pages.mjs --check` | 通过，生成产物无漂移 |
| `npm run check:facts` | 通过，13 条记录，6 条待创始人证据 |
| `npm run test:headers` | 通过，43 个 HTML 路由、146 个静态资源 |
| `npm run test:performance` | 通过，未提高预算；i18n 73,511 / 90,000 字节，JavaScript 总量 118,924 / 150,000 字节，CSS 总量 160,825 / 180,000 字节 |
| `npm run audit:assets` | 通过，71 个源文件、4 个外部域、4 处引用，刷新审计报告 |
| `bash scripts/check-seo.sh </dev/null` | 通过，含 SEO/GEO、多语言和 sitemap 检查 |
| `bash scripts/check-pricing-structure.sh </dev/null` | 通过，包含 `check-pricing.sh` 和 `check-cta.sh` |
| `bash scripts/check-css-architecture.sh </dev/null` | 通过 |
| `node --check` | `js/i18n.js`、`scripts/lib/core-components.mjs`、`tests/quality/faq.quality.spec.mjs` 均通过 |
| `./node_modules/.bin/playwright test tests/quality --config=playwright.config.mjs --list` | 通过，发现 42 项测试，包含 6 项新增 FAQ 用例；仅发现用例，不代表执行通过 |
| 静态 HTML/JSON 解析 | 通过，三语 6 个首页/FAQ 页共 36 组问答与 FAQPage 逐字一致；Features/Pricing 无 FAQPage |
| `git diff --check` | 通过 |
| `npm run test:quality` | 生成检查通过；预览服务启动报 `listen EPERM: operation not permitted 127.0.0.1:4175`，42 项浏览器测试未执行 |
| `npm run test:visual` | 同一预览端口 `EPERM`，4 项视觉测试未执行；未运行 `test:visual:update` |

## 不变性与待复核事项

- 使用 Python 标准库 `html.parser.HTMLParser`、`json.loads` 解析全部 12 个核心页，并与 `git show HEAD:<path>` 比较：HTML 嵌套有效，title、meta、link、lang/dir 与非 FAQ JSON-LD 均不变；阿拉伯语保持 `dir="rtl"`。
- 静态检查确认 zh 首页和 Features 页残留的 Agent 仅用于产品/导航名；ar 对应两页无通用英文 Agent 残留。
- CSS、`tests/visual/`、事实登记、`wrangler.jsonc`、`.assetsignore`、`robots.txt`、`sitemap.xml`、`llms.txt`、`llms-full.txt` 均与 HEAD 字节一致。
- 本轮没有桌面、移动端或 RTL 浏览器执行结果，新增 FAQ 用例和本轮文案排版仍需在允许预览端口的环境复核。3.0.2 的 36/36 通过和四项既有视觉差异仅作为历史结果，不代表 3.0.3 已通过浏览器检查。
- 未修改视觉基线、测试容差或性能预算；未提交、推送或发布。
