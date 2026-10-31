# 3.0.2 验收记录

日期：2026-10-31。基于 `upgrade/3.0-investor-grade` 的 `64bb97f`（3.0.1），本轮仅修改仓库文件并运行检查，未提交、推送或发布。

## 修改范围

- `js/i18n.js`：zh/ar 各补齐 85 条首页演示文案翻译，覆盖界面示意说明、评估背景、会话、客户画像、生命周期工作流、营销建议、Agent 测试和演示控件的可访问名称。保留品牌、技术词、网址、快捷键、语言代码与头像缩写。
- `scripts/generate-language-pages.mjs`：注明共享翻译源。`scripts/` 下没有独立的演示文案词典，`createTranslator()` 直接读取并执行 `js/i18n.js`；本轮在该共同源补齐翻译，不新增重复词典，也不改变生成逻辑。
- 运行 `node scripts/generate-language-pages.mjs` 生成 12 个三语核心路由，实际 HTML 差异仅在 `zh/index.html` 和 `ar/index.html`，没有手工修改生成产物。
- `llms.txt`、`llms-full.txt`：渠道集成说明改为 “are not publicly confirmed; confirm availability and integration status with Aliao sales”。`data/public-facts.json` 字节不变，六条渠道记录仍为 `needs-founder-evidence`。
- `package.json`、`package-lock.json`：根包及 lockfile 根包版本均为 3.0.2；更新 `CHANGELOG.md` 顶部条目及 `UPGRADE_PLAN.md` 状态表。

## 原沙箱检查

以下保留当时的沙箱运行记录；后续由用户提供的 3.0.2 沙箱外浏览器实际结果见文末。

| 检查 | 结果 |
| --- | --- |
| `node scripts/generate-language-pages.mjs` | 通过，重新生成 12 个核心路由 |
| `node scripts/generate-language-pages.mjs --check` | 通过，生成产物无漂移 |
| `npm run check:facts` | 通过，13 条记录，6 条仍待创始人证据 |
| `npm run test:headers` | 通过，43 个 HTML 路由、146 个静态资源 |
| `npm run test:performance` | 通过，未提高预算；i18n 为 71,298 / 90,000 字节，JavaScript 总量为 116,711 / 150,000 字节 |
| `bash scripts/check-seo.sh </dev/null` | 通过，含 `check-seo-geo.mjs`、多语言与 sitemap 检查 |
| `bash scripts/check-cta.sh </dev/null` | 通过 |
| `bash scripts/check-pricing.sh </dev/null` | 通过 |
| `bash scripts/check-pricing-structure.sh </dev/null` | 通过 |
| `bash scripts/check-css-architecture.sh </dev/null` | 通过 |
| `node --check js/i18n.js` | 通过 |
| `node --check scripts/generate-language-pages.mjs` | 通过 |
| `git diff --check` | 通过 |
| `npm run test:quality` | 生成检查通过；预览服务监听 `127.0.0.1:4175` 时发生 `listen EPERM: operation not permitted`，浏览器测试未执行 |
| `npm run test:visual` | 同一预览端口 `EPERM`，浏览器测试未执行；未运行 `test:visual:update`，未修改视觉基线 |

## 文案与 SEO 不变性核对

使用 Python 标准库 `html.parser.HTMLParser` 解析 12 个核心页，并与 `git show HEAD:<path>` 的原文比较；使用 `json.loads` 解析全部 JSON-LD。

- 12 页的 `title`、全部 `meta` / `link` 节点及 HTML 根节点属性均未变，覆盖 description、canonical、hreflang、lang 与阿拉伯语 `dir="rtl"`。
- 12 页全部 JSON-LD 和原有可见 FAQ 文案均与 HEAD 一致。六个首页/FAQ 页各有一个 FAQPage、六组问答，共 36 组可见问答与 schema 逐字一致；Features/Pricing 页没有 FAQPage。
- zh/ar 首页五个演示区在 `<script>` / `<style>` 外的英文说明及控件名称均已翻译；剩余拉丁文本为品牌、技术词、网址、快捷键、语言代码及头像缩写。
- 其他十个核心 HTML 页面、CSS、`tests/visual/`、事实登记、`robots.txt`、`sitemap.xml`、`wrangler.jsonc` 与 `.assetsignore` 均与 HEAD 字节一致。

## 3.0.2 沙箱外浏览器验证结果（用户提供，3.0.3 时更正）

以下是用户提供的 **3.0.2（`0a57766`）** 沙箱外实际结果，并非本次 3.0.3 在沙箱外重新执行的结果。原记录误将其仅归为 3.0.1 历史结果，现予以更正。

- `test:quality`：**36/36 通过**。
- `test:visual`：**4 项失败**，具体差异如下。

| 视觉用例 | 差异 |
| --- | --- |
| homepage desktop | 264658px |
| pricing desktop full page | 高度 3235 对 3175；157567px |
| FAQ mobile navigation | 13071px |
| Arabic mobile RTL | 50580px |

上述四项差异均与 `64bb97f`（3.0.1）一致，属**既有基线漂移**，待负责人决定是否更新基线。3.0.2 的实际浏览器状态为 quality 通过、visual 四项失败；原沙箱 `EPERM` 只描述当时的本地执行限制。未运行 `test:visual:update`，未修改视觉基线。
