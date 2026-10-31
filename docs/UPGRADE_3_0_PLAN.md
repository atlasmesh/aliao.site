# Aliao AI 官网 3.0 后续四轮计划

本计划基于当前静态 HTML、三语生成器、`scripts/lib/core-components.mjs` 组件源、现有 CSS 所有权边界以及 Playwright/脚本化门禁。原则：英文为源语言；中文和阿拉伯语由生成器产出；事实先有证据再上站；不提高性能或质量预算。

## 3.0.1 合规收紧 — 已完成（2026-10-30）

- 首页、Features、共享 FAQ 与 `llms*.txt` 已改为原生消息/会话层及 API、Webhook、插件、MCP 扩展表述；具体渠道可用性与接入状态需向 Aliao 销售确认。示意界面的渠道名已替换为中性标签。
- 六条渠道事实继续保持 `needs-founder-evidence`，claim 与消费页面路径已对齐谨慎文案；三语页面由生成器产出，36 组可见问答与 FAQPage 逐字一致，唯一性与语言标识保持正确。
- 静态门禁已通过；质量/视觉套件仍因 `127.0.0.1:4175` 的 `EPERM` 无法启动，待有权限的环境补验。未修改元数据、域名、已核验套餐/部署事实、CSS、部署配置、资源排除策略或视觉基线；未提交、推送、发布。详见 [验收记录](VALIDATION_3.0.1.md)。

## 第 2 轮：信息架构与首屏

### 任务

- 用“企业 IM + 客服 + 私域运营 + 配套应用 + 托管/私有化部署”重构首页首屏叙事；经确认后再修改 H1。
- 将首屏主 CTA 对齐为“体验产品/联系企业销售”，保留每组最多一个主动作和一个次动作。
- 重排现有区块的阅读顺序：产品定义 → 使用场景 → 部署选择 → 技术/治理 → 价格 → FAQ；不复制组件。
- 统一首页、Features、Pricing、FAQ 对套餐命名和产品边界的表述，消除首页 `Pro` 与 Pricing `Growth` 的差异。
- 给 Apps、Features、Pricing、FAQ、案例与技术文章建立清晰的内部链接；更新共享 Header/Footer 源组件。
- 仅在取得 `INVESTOR_FACTS_NEEDED.md` 所列证据后增加客户、指标或团队事实；无证据则不展示。

### 可自动验收

- `npm run generate -- --check` 无漂移，12 个三语核心路由保持静态内容，阿拉伯语保持 `dir="rtl"`。
- `bash scripts/check-seo.sh </dev/null`、`node scripts/check-seo-geo.mjs`、CTA 与 Pricing 两组脚本全部通过。
- 新增静态断言：三语首页各只有一个 H1；核心导航目标存在；套餐名称在首页与 Pricing 一致。
- `git diff --check` 通过；无新增内联样式、无无证据数字或客户名称。

## 第 3 轮：UI 打磨与组件

### 任务

- 在 `css/tokens.css` 既有 v7 令牌内优化首屏、产品卡、部署矩阵、证据卡和 CTA 的层级；不建立页面私有令牌系统。
- 共享产品组件放在 `css/aliao-ai.css`，二级页布局放在 `css/subpages.css`，交互壳继续由 `css/components/runtime.css` 管理。
- 将重复 HTML 收敛到 `scripts/lib/core-components.mjs` 的明确模板边界，避免三语或页面间复制。
- 校正 390px、平板和桌面断点下的标题行长、卡片节奏、触控尺寸与 RTL 图标方向。
- 检查焦点态、悬停态、减少动态效果和深浅背景对比；只在确有跨组件需要时新增令牌。

### 可自动验收

- `bash scripts/check-css-architecture.sh </dev/null` 通过；`css/style.css` 不存在；无新增 `<style>` 或无解释的 `!important`。
- `npm run test:performance` 在现有预算内通过；CSS/JS 查询版本随实际渲染改动更新。
- 在具备浏览器权限的 CI 中，`npm run test:quality` 与 `npm run test:visual` 通过；视觉基线只在人工审阅差异后更新。
- 自动检查英语、中文、阿拉伯语核心页的溢出、44px 触控目标、可见焦点和 reduced-motion。

## 第 4 轮：性能与可访问性

### 任务

- 用现有性能脚本列出各核心页 HTML/CSS/JS/图片字节，优先删除未使用代码、重复图标初始化和非关键阻塞资源。
- 保持自托管字体和现有字体回退；核对预加载只覆盖首屏实际使用的字重与字符集。
- 为图像补齐尺寸、延迟加载策略和有意义的替代文本；社交图与装饰图按用途区分。
- 审核 landmark、标题层级、表格表头、Accordion、菜单、语言切换、Skip Link、Modal 的键盘与读屏行为。
- 覆盖阿拉伯语 RTL、中文长文案、200% 缩放、窄屏和 `prefers-reduced-motion`。

### 可自动验收

- 不修改 `scripts/check-performance.mjs` 或 `tests/quality` 预算，`npm run test:performance` 通过且总字节不高于本轮起始基线。
- `npm run audit:assets` 与 `npm run test:headers` 通过；不引入远程字体或未登记第三方资源。
- 在具备浏览器权限的 CI 中，`npm run test:quality`、`npm run test:visual` 通过，控制台无错误、本地链接与资源无缺失。
- Axe WCAG 2.2 A/AA 代表路由无新增严重/高影响问题；键盘可完成导航、语言切换与 CTA/Modal 流程。

## 第 5 轮：架构清理

### 任务

- 盘点核心页、editorial、cases、compare、download 的 Header/Footer/CTA/JSON-LD 所有权，迁移重复实现到既有组件源。
- 清除失效选择器、重复文案源、过时兼容别名和无消费者资源；每次删除先用 `rg` 证明无使用方。
- 把页面元数据、Open Graph locale、canonical/hreflang 和 JSON-LD 参数集中到生成器数据模型，减少逐页替换逻辑。
- 建立“公开事实登记表”：事实、证据 URL/文件、负责人、有效期、使用页面；让 `llms*.txt` 和页面从同一已批准事实源生成。
- 更新 README、架构文档、变更记录与发布清单；保持部署配置和视觉基线由各自所有者管理。

### 可自动验收

- 生成器连续运行两次后 `git diff` 不再变化；`npm run generate -- --check` 通过。
- 受保护文件无改动；`rg` 检查核心组件无重复标记块、页面无 `css/style.css` 引用、生成页无手工漂移。
- SEO/GEO、CTA、Pricing、CSS、性能、Headers、Assets 和 `git diff --check` 全部通过。
- 在具备浏览器权限的 CI 中，Quality 与 Visual 全部通过；删除前后的核心路由、交互和 RTL 行为等价。

## 第 4 轮遗留

- Baidu Analytics 与 Matomo 已改为页面加载完成后的空闲时段加载，但仓库没有同意管理机制；需创始人确认统计用途、保留期限与适用地区的同意策略后，才能决定继续保留或改为用户同意后加载。
- Lucide 仍来自固定版本的 `unpkg.com`。本轮已消除解析阻塞并收敛为单一异步运行时入口；因禁止下载资源，仍需后续决定是否将经过许可核验的运行时或 SVG sprite 纳入仓库。
- `test.html` 仍引用明文 HTTP 的内网脚本 `12.168.2.200`，但已由 `.assetsignore` 排除在发布物之外；3.0.1 保持该排除策略不变。
- 本地沙箱不能启动预览服务器，因而无法完成 200% 缩放、390px、RTL、键盘流程、控制台及视觉回归的浏览器实测；须由具备浏览器权限的 CI 验证。
