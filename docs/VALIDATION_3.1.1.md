# 3.1.1 验证记录

日期：2026-10-31。基于`main`分支`080a571`（3.0.9），开始时工作区干净。仅修改仓库文件；未执行git commit、git push、发布、部署或带生产参数的部署脚本。`package.json`、`package-lock.json`顶层及根包版本均为3.1.1，依赖未变。

## 修改与证据边界

- 复查index/features/pricing/download/faq及其zh/ar版本，共15页，并检查`llms.txt`、`llms-full.txt`与7个中文对比页。将“MCP原生支持”、具体消息能力、社群规模化、区域托管/私有VPC/本地部署可用性等残留表述收敛为评估范围或“需向销售确认”；安全控制、认证、性能、服务和合同说明明确销售确认责任。
- 三语价格卡、共享FAQ和两份发现文件中的“无限消息/无限成员”改为额度需向销售确认。保留原有数字额度（10名成员、100次AI操作、3个集成、5,000次AI操作），不将额度解释为已接通的渠道或性能承诺。
- 事实注册表中对应的2条套餐声明同步收窄，证据路径改为`faq.html`，直接引用完整可见说明。删除Offer后，首次事实检查发现原证据页不再含完整句子的`includes`关键词；改为可见FAQ来源后通过。仍为13条记录、6条待证据，没有提升任何证据状态，也没有添加新事实。
- 移除15页SoftwareApplication中的数值Offer及相关闲置翻译；没有价格、评分、评价等未证实字段。价格页已有美元金额保持原样，并保留现行价格、年付、税费、超额计费和合同条款需向销售确认的提示；不将其作为已核实报价写入结构化数据。发现文件不再重复确定的$0 Offer。
- 页头、移动导航和价格卡的“免费开始”统一为Explore product／了解产品／استكشف المنتج，指向本语言的下载访问页；“登录”改为应用访问。开发者邮件链接改为索取文档/咨询API访问，与实际mailto目标相符，未发送邮件。
- HTML产物均运行`scripts/generate-language-pages.mjs`生成；源修改位于共享组件、文案迁移和`js/i18n.js`。没有手工修改生成页面，没有新增路由或对比页译本。

## FAQ、三语和SEO/GEO

- 首页和FAQ页每语种8题，共48组可见问答与FAQPage逐字一致、顺序一致；7个现有中文对比页各4题，共28组一致。仅解码HTML实体、归一展示空白，没有忽略标点或词语差异。features/pricing/download无可见FAQ，也未增加FAQPage。
- 共享第7题补充套餐限制和商务条款的销售确认，`llms-full.txt`的8条英文答案继续由同一`faqItems`生成。使用独立Python HTMLParser再次核对FAQ文本和顺序，未仅依赖生成器自身比较。
- 15页三语信息标签结构、归一语言前缀后的链接及CTA目标一致；独立HTML解析另核对每语种9个带主CTA追踪标记的文案和目标。中文保持“AI 智能体”，中英之间无多余空格；阿语可读文本没有未翻译的通用英文，品牌/产品名、URL和标准schema标识保留。
- `lang`/`dir`、canonical、hreflang及x-default通过校验，阿语为`ar-AE`和`rtl`。语言切换指向同一页面家族；对比页保持实际存在的中文alternate和同页x-default。
- 核心页title字符数：英文40–52、中文18–26、阿语40–53；description字符数：英文133–158、中文49–68、阿语131–147。计数为解码后的Unicode字符。32个受审页面的title及description分别不重复，符合60/160字符上限。
- canonical、OG、Twitter完整且与本页标题/描述一致；Organization/WebSite/WebPage/SoftwareApplication的身份、语言、描述和引用关联通过现有检查。没有新增产品能力、认证、客户数、性能指标或交付成果。
- 回归规则增加重复标题/摘要检测，并拒绝未证实Offer、价格、评价、原生MCP及无限额度声明；保留既有FAQ一致性、数值额度、三语翻译和结构检查。

## 验证结果

| 检查 | 结果 |
| --- | --- |
| `node scripts/generate-language-pages.mjs --check` | 通过，生成产物与源一致 |
| `npm run check:facts` | 通过，13条记录、6条待证据 |
| `bash scripts/check-seo.sh` | 通过，含sitemap、noindex与SEO/GEO检查 |
| `node scripts/check-seo-geo.mjs` | 通过，32套唯一元数据、48+28组FAQ、事实与证据边界 |
| `node scripts/test-seo-geo.mjs` | 通过，12/12组静态回归测试 |
| `bash scripts/check-cta.sh` | 通过 |
| `bash scripts/check-pricing.sh` | 通过 |
| `bash scripts/check-pricing-structure.sh` | 通过 |
| `bash scripts/check-css-architecture.sh` | 通过 |
| `node scripts/check-performance.mjs` | 通过，`js/i18n.js`为87,827/90,000字节 |
| 6个变更JS/MJS文件的`node --check` | 通过 |
| 独立HTMLParser核对 | 通过，48+28组FAQ文本/顺序与27个主CTA文案/目标 |
| CSS、内联样式与截图基线对比 | 与HEAD一致 |
| `git diff --check` | 通过 |
| `npm run test:quality` | 预览服务器启动时报`listen EPERM 127.0.0.1:4175`，浏览器测试未开始 |
| `npm run audit:assets` | 通过，79个源文件、4个外部域、4处引用；新增本记录后重新生成，补记结果后再次作为最后一项校验执行，确保`docs/ASSET_AUDIT.md`最新 |

## 验证限制

- 已实际尝试Playwright；出现沙箱端口EPERM后按要求跳过后续浏览器/视觉测试。未运行`test:visual:update`，未更新截图基线，不宣称RTL视觉、移动端布局或浏览器交互测试通过。
- CSS文件和HTML内联样式未改动；CI、部署配置和依赖未改动。没有访问或修改生产环境，没有核实外部服务可用性或搜索引擎富结果资格。
- `verified-in-repo`仅表示仓库存在对应公开说明，不代表外部验证。静态规则不能证明商业主张真实；具体额度、集成状态、认证、客户证据、性能与服务条款仍需向销售确认。
