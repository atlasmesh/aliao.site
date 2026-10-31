# 3.0.9 验证记录

日期：2026-10-31。基于`main`分支`84644de`（3.0.8），开始时工作区干净。仅修改仓库文件，没有执行git commit、git push、发布、部署或带生产参数的脚本。`package.json`与`package-lock.json`顶层及根包版本均升为3.0.9，依赖未变。

## 复查与修改

- 检查blog/的6页、cases/的4页、compare/的7页及`llms-full.txt`。删除博客首页“交付治理经验”和对比FAQ“很多项目只迁了聊天”等暗示实际交付经验的措辞；将审计能力、技术资产控制、容量服务和SLA验收前提改为评估要求及“需向销售确认”。场景示例继续明确“不代表已交付客户项目”。
- `llms-full.txt`明确技术文章、对比参考和假设场景不构成真实客户成果、已上线集成或SLA承诺，集成状态、客户证据、压测条件、认证依据及服务条款需向销售确认。两份发现文件审阅版本同步为3.0.9。事实注册表仍为13条，其中6条待证据，未提升任何事实的证据状态。
- 多语言页面由`scripts/generate-language-pages.mjs`生成；源头修改限于生成器、`scripts/lib/public-copy.mjs`和`js/i18n.js`。中文资源正文是单语源文件，其元数据与JSON-LD由生成器调用`scripts/lib/secondary-pages.mjs`生成，没有手改生成字段。
- 中文删除对比页标题与强调标签交界处的空格，保留“AI 智能体”和品牌内部空格；修正下载数量标签和资源计数中的多余空格。演示语言标签统一为English／英语／الإنجليزية，中文源语言说明改为“译自日语”。阿语当前语言名称使用“العربية”。
- 修复中阿核心页静态“当前语言”误显示英文的问题，生成时即输出当前页面语言，与运行时配置一致。15个三语页面的信息标签结构、归一语言前缀后的链接和CTA目标保持一致，语言切换仍指向同一页面家族。

## FAQ与SEO/GEO

- 首页与FAQ页每语种8题，共48组可见问答与FAQPage逐字一致；7个对比页各4题，共28组一致。比较时仅解码HTML实体、归一展示空白。`llms-full.txt`的8条英文答案继续由共享`faqItems`生成。
- 当前blog/cases没有可见FAQ或FAQPage，未新增公开问答。资源提取器支持现有`compare-faq`和`details/summary`两种格式，并拒绝不完整条目。内存测试在博客与场景页插入问答，验证实体解码、正文/schema漂移、缺失答案和无效锚点；这些测试问答没有写入页面。
- 14个资源详情页新增Article，其headline取自可见H1，URL和mainEntityOfPage指向本页；3个索引页不声明Article。未添加作者、发布时间、评级、客户项目或认证信息，未使用CaseStudy。
- 17个资源页新增BreadcrumbList，名称、顺序、目标取自可见面包屑。移除3个索引页重复指向自身的中间层级；独立Python HTMLParser逐项核对正文与schema，所有目标均对应本地文件。
- 资源页title为18–30个Unicode字符、description为37–72个字符；6个对比详情页改用各自主题的摘要。canonical、OG、Twitter与实际页面对应，14个详情页的og:type为article，索引页为website。资源页仍只声明实际存在的中文alternate及同页x-default，没有虚构英文或阿语资源。
- 32页元数据全部通过60/160字符上限、非空、重复标签、社交摘要一致性、canonical/hreflang、语言方向和图片存在检查。没有新增路由；sitemap现有日期已为2026-10-31，本轮不改动。

## 验证结果

| 检查 | 结果 |
| --- | --- |
| `node scripts/generate-language-pages.mjs --check` | 通过，三语页面、资源元数据/schema与发现文件FAQ无漂移 |
| `npm run check:facts` | 通过，13条事实、6条待证据 |
| `bash scripts/check-seo.sh` | 通过，含sitemap、noindex及SEO/GEO检查 |
| `node scripts/check-seo-geo.mjs` | 通过，32套元数据、48+28组FAQ、三语与事实边界 |
| `node scripts/test-seo-geo.mjs` | 通过，11/11组；包括Article/面包屑漂移、未证实作者/日期、资源FAQ及中文跨标签空格反例 |
| `npm run audit:assets` | 通过，79个源文件、4个外部域、4处引用；新增验证文档后重新生成，`docs/ASSET_AUDIT.md`与HEAD一致且为最新 |
| `bash scripts/check-cta.sh` | 通过 |
| `bash scripts/check-pricing.sh` | 通过 |
| `bash scripts/check-css-architecture.sh` | 通过 |
| `node scripts/check-performance.mjs` | 通过；`js/i18n.js`为88,795/90,000字节 |
| 8个变更JS/MJS文件的`node --check` | 通过 |
| 独立HTML解析与本地面包屑目标检查 | 通过，14个文章标题、17组面包屑 |
| `git diff --check` | 通过 |
| `npm run test:quality` | 预览服务器报`listen EPERM 127.0.0.1:4175`，浏览器测试未开始 |

## 验证边界

- 实际出现沙箱端口EPERM后按要求跳过后续Playwright；没有运行视觉测试、`test:visual:update`或更新截图基线，不宣称浏览器交互、移动端排版、RTL视觉效果或可访问性测试通过。
- CSS文件、HTML内联样式、截图基线、CI、部署配置与事实注册表均未改动；内联样式与HEAD逐项比较相同。没有访问或发布生产站点，没有验证外部服务可用性、线上抓取或富结果展示资格。
- 静态规则仅用于拦截已知问题，不证明商业主张真实。Article仅描述本站参考文章，不表示案例已交付；具体集成、认证、客户数量、性能、成果与服务条款仍需向销售确认。
