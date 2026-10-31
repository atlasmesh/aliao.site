# 3.0.8 验证记录

日期：2026-10-31。基于 `main` 分支 `1d08657`（3.0.7），开始时工作区干净。仅修改仓库文件；没有执行 git commit、git push、发布、部署或带生产参数的脚本。`package.json`、`package-lock.json` 顶层及根包版本均为 3.0.8，依赖未变。

## 复查范围与生成方式

- 全部 32 个可索引页面：en/zh/ar × 首页、Features、FAQ、Pricing、Download 共 15 页；中文博客 6 页、场景示例 4 页、对比页 7 页。SEO 清单与检查清单必须一致，避免非核心页面漏检。
- 复查 403/404/405、两条旧价格跳转页及共享导航、联系弹窗、下载弹窗、`llms.txt`、`llms-full.txt`。403/405 和旧价格跳转页补充 noindex，跳转页 canonical 去掉片段；它们不进入 sitemap。`test.html` 是没有产品正文的旧外部脚本测试入口，不属于可索引内容页；未执行或验证其外部脚本。
- 仓库没有独立的 about/contact 页面。三语页脚中的 About/Contact 是 `hello@aliao.site` 邮箱链接，保留对应译文与目标；旧资源页的联系弹窗也纳入复查。没有添加虚构的公司介绍或独立路由。
- 所有多语言页面由 `scripts/generate-language-pages.mjs` 生成。下载正文新增共享源 `scripts/templates/download.html`；译文维护在 `js/i18n.js`。原下载页保留布局与现有 CSS，平台入口改用可翻译的文字按钮，移除未经证实的商店徽章/发行状态。
- 中文资源页正文仍为单语源文件；其元数据与 JSON-LD 由生成器调用 `scripts/lib/secondary-pages.mjs` 统一生成。没有为这些资源虚构英文、阿语 alternate。

## 合规措辞

- 删除旧案例的“消息延迟下降 37%”“故障定位时长下降 42%”、4/6/8 周交付周期以及已取得客户效果的表述。页面明确标注假设场景/评估示例，客户证据、性能、集成状态与交付范围需向销售确认；JSON-LD 不再使用 CaseStudy。
- 将对比表里的“深度集成”“支持归档、审计与追溯”等未证实能力改为相应评估要求和销售确认；对比页明确要求向对应厂商确认当前能力。博客区分技术评估建议与产品承诺。
- 下载页移除“稳定发布中”“官方签名”“私有化就绪”等状态断言，三语统一要求确认下载渠道、版本、账号权限、部署、安全措施与可用性。现有外部访问链接保留，不视为可用性或商店上架证据。
- 联系弹窗删除占位电话、客服编号及“24h 内响应”，改为响应时间和服务范围需向销售确认。下载弹窗合并重复的 Android 入口，移除未证实商店身份，补充访问确认条件。
- 两份 AI 发现文件同步下载确认条件与中文资源的示例性质；审阅版本升为 3.0.8，补充中阿下载链接。
- `data/public-facts.json` 未改动：13 条事实、6 条 `needs-founder-evidence`。已登记套餐额度保留，没有提高任何事实的证据状态。

## FAQ、三语与 SEO/GEO

- 首页及 FAQ 页每种语言仍为 8 题。共 48 组可见问答与 FAQPage 逐字一致（解码 HTML 实体并按展示规则归一空白）；同语种首页与 FAQ 页一致。`llms-full.txt` 的 8 条英文答案仍来自共享 `faqItems`。
- 发现并修复旧对比页 JSON-LD 与可见 FAQ 不一致：7 页各 4 题，共 28 组，由可见正文派生结构化数据。
- 中文清理中英文之间不必要的空格，保留品牌内部空格和指定术语“AI 智能体”；旧中文资源导航也替换 AI Agent、Start Free、Book Demo 等通用英文。
- 阿语补译 API/CRM/MCP/VPC、英文语言标签和示意头像标签。品牌/产品名保留；代码、URL、键盘键值及 schema 的技术枚举不当作自然语言翻译。新增检查会拒绝阿语正文、可访问标签、摘要与可读 schema 字段中的未翻译英文。
- 15 个多语言页面的正文标签结构及归一语言前缀后的链接/CTA 目标一致；语言切换保持当前页面家族，下载链接指向实际语言版本。
- 32 页的 title、description、canonical、hreflang、OG、Twitter 均通过唯一性、非空、60/160 字符上限、图片存在及摘要一致性检查。三语页互相声明 en/zh-CN/ar-AE，x-default 指向英文；17 个单语资源只声明 zh-CN 和指向同页的 x-default。
- sitemap 由 `bash scripts/generate-sitemap.sh` 更新：仅新增 `/zh/download.html`、`/ar/download.html`，保留其他路由和优先级；本轮 32 页实际发生内容/元数据变更，因此 lastmod 为 2026-10-31。未添加 about/contact、错误页或跳转页。

## 验证结果

| 检查 | 结果 |
| --- | --- |
| `node scripts/generate-language-pages.mjs --check` | 通过，三语页面、资源元数据/schema、发现文件 FAQ 无漂移 |
| `npm run check:facts` | 通过，13 条事实、6 条待证据 |
| `bash scripts/check-seo.sh` | 通过，含 sitemap、noindex 与 SEO/GEO 检查 |
| `node scripts/check-seo-geo.mjs` | 通过，32 套元数据、48+28 组 FAQ、schema 与事实边界 |
| `node scripts/test-seo-geo.mjs` | 通过，9/9 组 |
| `bash scripts/check-cta.sh` | 通过 |
| `bash scripts/check-pricing.sh` | 通过 |
| `bash scripts/check-css-architecture.sh` | 通过 |
| `node scripts/check-performance.mjs` | 通过；`js/i18n.js` 88,787 / 90,000 字节 |
| 11 个变更/新增 JS/MJS 文件的 `node --check` | 通过 |
| 32 页的本地链接与资源目标检查 | 通过，无缺失文件；不包含外部网络或锚点交互验证 |
| `git diff --check` | 通过 |
| `npm run test:quality` | 预览服务器启动失败：`listen EPERM 127.0.0.1:4175`，未执行浏览器测试 |

9 组静态测试覆盖实际三语元数据、缺失/重复/错误元数据、schema 与套餐、发现摘要事实边界、三语风险主张、17 个资源页真实 alternate 和 FAQ、阿语漏翻，以及多语言正文结构/CTA/切换路由。反例包括旧百分比、交付周期、响应时间、CaseStudy 声明和脱离可见文本的 FAQ 答案。

## 验证边界

- 按本轮规则，在实际出现沙箱端口 EPERM 后跳过后续 Playwright；没有运行视觉测试、`test:visual:update` 或更新截图基线。没有声称浏览器交互、移动端排版、RTL 视觉效果或可访问性测试通过。
- CSS、截图基线、部署配置、依赖与事实注册表未修改。没有访问或发布生产站点，没有验证下载链接/邮箱实际可用、线上 HTTP、搜索抓取、社交缓存或富结果资格。
- 代码中的规则检查是已知问题的防回归措施，不能证明所有自然语言主张或商业条款真实。仓库内事实登记不等于独立证据；具体集成、认证、客户成果、性能和服务条款继续需向销售确认。
