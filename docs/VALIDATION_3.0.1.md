# 3.0.1 验收记录

日期：2026-10-30。基于 `upgrade/3.0-investor-grade` 的 `e4ad9c6`，本轮仅收紧渠道断言，未切分支、提交、推送或发布。

## 修改范围

- 英文源 `index.html`、`features.html`：原生 messaging/会话层、API/Webhook/插件/MCP 扩展，以及向销售确认渠道可用性和接入状态的可见说明；渠道栏与装饰示意改用中性标签。
- `scripts/lib/core-components.mjs` 的 `faqItems`：唯一英文 FAQ 文案源；`js/i18n.js` 只修改对应翻译字典，不改运行逻辑。
- 运行生成器更新英文 `faq.html` 及 `zh/`、`ar/` 下的 `index.html`、`features.html`、`faq.html`；三个 Pricing 页字节不变。
- `data/public-facts.json`：六条渠道记录改为销售确认要求，仍为 `needs-founder-evidence`，pages 指向包含具体渠道确认说明的首页与 FAQ。七条 `verified-in-repo` 记录未变；没有把检查通过当作渠道已接入证据。
- `llms.txt`、`llms-full.txt` 同步证据边界；`package.json`、`package-lock.json` 同步版本 3.0.1；更新 CHANGELOG 和两份升级计划。

## 检查结果

| 检查 | 结果 |
| --- | --- |
| `node scripts/generate-language-pages.mjs` | 已生成 12 个三语核心路由 |
| 再次生成并比较文件哈希 | 无变化，幂等 |
| `npm run generate -- --check` | 通过，无漂移 |
| `npm run check:facts` | 通过，13 条记录，其中 6 条待创始人证据 |
| `bash scripts/check-seo.sh </dev/null` | 通过 |
| `node scripts/check-seo-geo.mjs` | 通过 |
| `bash scripts/check-cta.sh </dev/null` | 通过 |
| `bash scripts/check-pricing.sh </dev/null` | 通过 |
| `bash scripts/check-css-architecture.sh </dev/null` | 通过 |
| `npm run test:performance` | 通过，未提高预算 |
| `npm run test:headers` | 通过，43 个 HTML 路由、146 个静态资源 |
| `node --check scripts/lib/core-components.mjs`、`node --check js/i18n.js` | 通过 |
| `git diff --check` | 通过 |
| `npm run test:quality` | 预览服务器启动受阻：`listen EPERM: operation not permitted 127.0.0.1:4175` |
| `npm run test:visual` | 同一端口监听权限错误，测试未执行；未更新视觉基线 |

## HTML / JSON 交叉核对

使用 Python 标准库 `html.parser.HTMLParser` 解析 12 个核心页，提取 `.faq-list` 内每个 `details` 的 `summary` 与 `p` 文本；使用 `json.loads` 解析页面内全部 JSON-LD 脚本并递归计数 FAQPage。对文本直接比较，不作改写或省略。

- 六个首页/FAQ 页各恰好一个 FAQPage，且各有六组问答，共 36 组逐字一致。
- 六个 Features/Pricing 页无 FAQPage，也无 FAQ 列表。
- FAQPage 的 `inLanguage` 分别为 `en`、`zh-CN`、`ar-AE`；HTML 语言对应一致，阿拉伯语仍为 `dir="rtl"`。
- 与 HEAD 比较，12 页全部 `title`、`meta`、`link` 节点内容和属性均未变，覆盖 description、canonical、hreflang、robots 与社交元数据。生产域名仍为 `https://aliao.site`。
- 三个 Pricing 文件、`wrangler.jsonc`、`.assetsignore`、`robots.txt`、`sitemap.xml` 字节不变；CSS、视觉基线及已核验事实未变，定价数字、套餐名和部署选项未变。

## 未解决事项

- 六个渠道的实际可用范围与接入状态仍需创始人提供可复现证据；本轮消除无证据的页面断言，没有完成渠道集成验证。
- 本机预览端口受限，无法完成桌面、390px 移动端、RTL 视觉、键盘/菜单/CTA、可访问性及控制台实测；需在允许启动预览服务器的环境补跑质量与视觉套件并审阅文案换行。
