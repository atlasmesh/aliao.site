# Changelog

All material Aliao AI website upgrades are recorded here.

## 3.1.52 三语无障碍标签一致性复查 — 2026-11-07

- Round `3.1.52-a11y-labels-i18n-consistency-rework2`: preserve the existing pronunciation attributes, Chinese/Arabic autonyms and runtime `[data-locale-link]` exclusion. Static generation now also skips language-switcher text and accessible attributes, keeping the shared templates as the label source of truth. All locales show `<span>English</span><small>EN</small>` in the language menu, `EN` in mobile/footer language groups and `English` in download footer navigation. Retain pre-existing dictionary translations for other contexts; no further dictionary entries are removed.
- Parse all 35 public HTML files: all 117 language links (39 per target language) match their declared language: English/EN with `lang="en"`, 简体中文/中文 with `lang="zh-CN"`, and العربية/دبي with `lang="ar" dir="rtl"`. Regeneration changes only English-choice text in the 10 zh/ar core pages relative to the preceding rework. Preserve href, hreflang, localized “Choose language” ARIA labels and current-language button text; no CSS or layout changes.
- Update the localization audit to accept only the exact English autonym forms on links with matching English locale/language metadata. Add regression coverage for missing or mismatched metadata and unrelated English prose/accessible labels, which must still fail the Arabic copy audit.
- Keep version 3.1.52 in package/lockfile and both discovery review markers. Preserve all 35 public heads, GSC metas, canonical https://www.aliao.ai, exactly 32 sitemap canonicals with unchanged lastmod values, and all 20 non-core pages. Matomo site ID 4 and the immediately following `/js/chatwoot.js?v=3.1.24` remain once each before `</head>`; token `bUbKF2bBRrJyhLmgKnVyRWyZ` and base URL `https://desk.relaynet.io` remain unchanged. Legal text, `needs-founder-evidence`, competitor-proposal, llms product definition and the 3.1.36–3.1.51 fixes remain intact; retired floaters remain absent.
- Verification: `npm run audit:assets` passes and leaves `docs/ASSET_AUDIT.md` unchanged. Generation/drift, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, changed-JavaScript syntax and whitespace checks pass; all 18 SEO/GEO and six canonical regression tests pass. Static canonical checks pass, but the HTTP stage is blocked by sandbox `listen EPERM`; no browser pass is claimed. Independent HTML parsing and before/after baseline comparisons pass. No commit, push or deployment was performed.

## 3.1.51 核心页三语 meta/hreflang 一致性复查 — 2026-11-07

- Round `3.1.51-core-meta-i18n-consistency`: review the generator, shared schema helpers, translation catalogue and all 15 existing en/zh/ar core pages (home, features, FAQ, pricing and download). Titles, descriptions, OG/Twitter copy and WebPage/Organization/SoftwareApplication names and descriptions are non-empty, correctly localized and consistent in page meaning and existing evidence boundaries. No wrong-language copy, missing metadata, page mix-up, unsupported claim or metadata/schema drift needs correction; preserve the completed 3.1.41–3.1.50 FAQ/compliance passes.
- Independently parse all core heads and JSON-LD: verify self-referencing canonicals, reciprocal en/zh-CN/ar-AE plus English x-default alternates, OG locales/alternates and HTML language/direction including Arabic RTL. Preserve the 17 Chinese-only resource pages' alternate handling, exactly 32 sitemap canonicals with unchanged lastmod values and noindex 403/404/405 pages. No missing resource/about translations or routes are invented.
- Bump package/lockfile versions and regenerate both discovery review markers only. All 35 public HTML files and the sitemap remain byte-identical to 3.1.50. Preserve the consultation/sales-dialog, navigation Escape/ARIA/900px breakpoint and FAQ/FAQPage baselines; exact Matomo site ID 4 once immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`. Canonical/contact/app/docs URLs, GSC metas, legal/privacy text, `needs-founder-evidence` entries, competitor-proposal and the llms product definition remain untouched; retired floaters and aikf-launcher remain absent.
- Verification: generation/drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, six reviewed JavaScript syntax checks and whitespace checks pass; all 17 SEO/GEO and six canonical regression tests pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. No JavaScript changed. Playwright was not run because public HTML is unchanged and the preview socket is denied; no browser pass is claimed. No commit, push or deployment was performed.

## 3.1.50 blog 博客中心 FAQPage 与合规措辞复查 — 2026-11-07

- Round `3.1.50-blog-faqpage-compliance`: freshly review the blog hub and all five articles, their Chinese source copy, secondary FAQ/schema helpers and facts. Independent HTML parsing and the source extractor both confirm no visible FAQ items, FAQPage nodes or FAQ anchors on these six pages. Existing technical-reference, customer-evidence, sales-confirmation, feature-availability, data-handling, security, performance, licensing, migration and service-term boundaries need no correction. No public copy, FAQ item, Offer schema, compliance boundary or layout change is needed.
- Verify all 24 blog sales-dialog CTAs, including the 12 consultation buttons fixed in 3.1.37, plus 42 static page links and 21 fragments. Execute the shared header/subtab renderer for all six blog routes in a VM: all 114 navigation links retain valid destinations, Chinese core routes and active tabs. Across all 35 public pages, 798 local page links and 222 fragments resolve; preserve exactly 32 sitemap canonicals, reciprocal core hreflang/OG alternates and x-default, Chinese-only resource alternates and noindex error pages.
- Bump package/lockfile versions and regenerate both discovery review markers only. All 35 public HTML files and the sitemap, including lastmod values, remain byte-identical to 3.1.49. Preserve earlier page FAQ passes, the sales-dialog and primary navigation Escape/ARIA/900px breakpoint baselines, exact Matomo site ID 4 snippet once immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`. Canonical/contact/app/docs URLs, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries, the llms product definition and competitor-proposal remain untouched; retired floaters and aikf-launcher remain absent.
- Verification: generation/drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, nine reviewed JavaScript syntax checks and whitespace checks pass; all 17 SEO/GEO and six canonical regressions pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. No JavaScript changed. Playwright was not run because public HTML is unchanged and the preview socket is denied; no browser pass is claimed. No commit, push or deployment was performed.

## 3.1.49 cases 场景中心 FAQPage 与合规措辞复查 — 2026-11-07

- Round `3.1.49-cases-faqpage-compliance`: freshly review the cases hub and all three subpages, their Chinese source copy, secondary FAQ/schema helpers and facts. Independent HTML parsing and the source extractor both confirm no visible FAQ items, FAQPage nodes or FAQ anchors on these four pages. Existing hypothetical-scenario / 评估示例, customer-evidence, sales-confirmation, feature-availability, data-handling, security, performance, migration and service-term boundaries need no correction. No public copy, FAQ item, Offer schema, compliance boundary or layout change is needed.
- Verify all 16 cases sales-dialog CTAs, including the eight consultation buttons fixed in 3.1.37, plus 27 static page links and 14 fragments. Execute the shared header/subtab renderer for all four cases routes in a VM: all 68 navigation links retain valid destinations, Chinese core routes and active tabs. Across all 35 public pages, 798 local page links and 222 fragments resolve; preserve exactly 32 sitemap canonicals, reciprocal core hreflang/OG alternates and x-default, Chinese-only resource alternates and noindex error pages.
- Bump package/lockfile versions and regenerate both discovery review markers only. All 35 public HTML files and the sitemap, including lastmod values, remain byte-identical to 3.1.48. Preserve the sales-dialog and primary navigation Escape/ARIA/900px breakpoint baselines, exact Matomo site ID 4 snippet once immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`. Canonical/contact/app/docs URLs, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries, the llms product definition and competitor-proposal remain untouched; retired floaters and aikf-launcher remain absent.
- Verification: generation/drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, nine reviewed JavaScript syntax checks and whitespace checks pass; all 17 SEO/GEO and six canonical regressions pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. No JavaScript changed. Playwright was not run because public HTML is unchanged and the preview socket is denied; no browser pass is claimed. No commit, push or deployment was performed.

## 3.1.48 compare 选型中心 FAQPage 与合规措辞复查 — 2026-11-07

- Round `3.1.48-compare-faqpage-compliance`: freshly review the compare hub and six subpages, their Chinese source copy, secondary FAQ/schema helpers and facts. All 28 Q&A pairs match visible text, the source extractor and FAQPage verbatim and in order; each page retains four distinct questions within its single `#compare-faq` section. Existing vendor/sales-confirmation, feature-availability, data-handling, security, migration, commercial and contractual boundaries need no correction. No public copy, FAQ item, Offer schema, compliance boundary or layout change is needed.
- Independently parse the seven compare pages: verify all 28 qualified comparison-table rows, 42 sales-dialog CTAs (including the 21 consultation buttons fixed in 3.1.36), 53 local page links and the cross-page fragment. Chinese-only metadata and localized core destinations remain consistent. Across all 35 public pages, 798 local page links and 222 fragments resolve; preserve exactly 32 sitemap canonicals with unchanged lastmod values, reciprocal core hreflang/OG alternates and x-default, and noindex error pages.
- Bump package/lockfile versions and regenerate both discovery review markers only. All 35 public HTML files remain byte-identical to 3.1.47. Preserve the sales-dialog and primary navigation Escape/ARIA/900px breakpoint baselines, exact Matomo site ID 4 snippet once immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`. Canonical/contact/app/docs URLs, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries, the llms product definition and competitor-proposal remain untouched; retired floaters and aikf-launcher remain absent.
- Verification: generation/drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, nine reviewed JavaScript syntax checks and whitespace checks pass; all 17 SEO/GEO and six canonical regressions pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. No JavaScript changed. Playwright was not run because public HTML is unchanged and the preview socket is denied; no browser pass is claimed. No commit, push or deployment was performed.

## 3.1.47 about 页 FAQPage 与合规措辞三语复查 — 2026-11-07

- Round `3.1.47-about-faqpage-compliance-i18n`: freshly re-check the about scope after later rounds. `/about`, `/zh/about` and `/ar/about` still have no page assets or routes, so there are no about-page visible FAQs or FAQPage nodes to reconcile. All 12 existing About / 关于我们 / من نحن links match the translation catalogue and retain `mailto:hello@aliao.ai`. Review shared FAQ/template helpers, translations, facts and existing security, deployment and governance wording; no real compliance mismatch needs correction. No page, FAQ item, Offer schema, compliance boundary or layout change is added.
- Independently parse all 35 public pages: verify 174 related compliance paragraphs against the en/zh/ar catalogue and check language-prefixed destinations. All 48 core Q&A pairs match the catalogue; all 76 visible FAQ/FAQPage pairs match verbatim and in order. All 798 local page links and 222 fragments resolve. Preserve exactly 32 sitemap canonicals with unchanged lastmod values, reciprocal core hreflang/OG alternates and x-default, Chinese-only resource alternates and noindex error pages.
- Bump package/lockfile versions and regenerate both discovery review markers only. All 35 public HTML files remain byte-identical to 3.1.46. Preserve the sales-dialog and primary navigation Escape/ARIA/900px breakpoint baselines, exact Matomo site ID 4 snippet once immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`. Canonical/contact/app/docs URLs, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries, the llms product definition and competitor-proposal remain untouched; retired floaters and aikf-launcher remain absent.
- Verification: generation/drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, nine reviewed JavaScript syntax checks and whitespace checks pass; all 17 SEO/GEO and six canonical regressions pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. No JavaScript changed. Playwright was not run because public HTML is unchanged and the preview socket is denied; no browser pass is claimed. No commit, push or deployment was performed.

## 3.1.46 FAQ 页 FAQPage 与合规措辞三语复查 — 2026-11-07

- Round `3.1.46-faq-hub-faqpage-compliance-i18n`: freshly review the en/zh/ar FAQ hubs, shared FAQ/template helpers, translation catalogue and facts after the later rounds. Each hub retains eight questions in catalogue order; all 24 hub Q&A pairs match visible text, FAQPage and translations verbatim. Product scope, Starter/Growth allowances, channel availability, deployment, data controls, security requirements, commercial terms and demonstration/contractual evidence boundaries need no correction. No public copy, FAQ item, Offer schema, compliance boundary or layout change is needed.
- Independently parse all 35 public pages: verify 288 FAQ-hub body text nodes, 24 accessible attributes and 156 destinations against the actual locale catalogue and language-prefixed routes. All 48 core Q&A pairs match the catalogue; all 76 visible FAQ/FAQPage pairs match verbatim and in order. All 798 local page links and 222 fragments resolve. Preserve exactly 32 sitemap canonicals with unchanged lastmod values, reciprocal core hreflang/OG alternates and x-default, Chinese-only resource alternates and noindex error pages.
- Bump package/lockfile versions and regenerate both discovery review markers only. All 35 public HTML files remain byte-identical to 3.1.45. Preserve the sales-dialog and primary navigation Escape/ARIA/900px breakpoint baselines, exact Matomo site ID 4 snippet once immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`. Canonical/contact/app/docs URLs, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries, the llms product definition and competitor-proposal remain untouched; retired floaters and aikf-launcher remain absent.
- Verification: generation/drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, nine reviewed JavaScript syntax checks and whitespace checks pass; all 17 SEO/GEO and six canonical regressions pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. No JavaScript changed. Playwright was not run because public HTML is unchanged and the preview socket is denied; no browser pass is claimed. No commit, push or deployment was performed.

## 3.1.45 download 页 FAQ/FAQPage 与合规措辞三语复查 — 2026-11-07

- Round `3.1.45-download-faq-compliance-i18n`: review en/zh/ar download pages, the download template, shared FAQ helpers, translations and facts. All three download pages retain their matching absence of visible FAQs and FAQPage. Existing download-channel, version, account-access, platform-availability, security, deployment and illustrative-interface wording consistently requires sales confirmation; no public copy, FAQ item, Offer schema, compliance boundary or layout change is needed.
- Independently parse all 35 public pages: verify 213 download-page text nodes, 33 accessible attributes and 84 destinations against the actual en/zh/ar catalogue and language-prefixed routes. All 48 core Q&A pairs match the catalogue; all 76 visible FAQ/FAQPage pairs match verbatim and in order. Static local-page links and 222 fragments resolve. Preserve exactly 32 sitemap canonicals with unchanged lastmod values, reciprocal core hreflang/OG alternates and x-default, Chinese-only resource alternates and noindex error pages.
- Bump package/lockfile versions and regenerate both discovery review markers only. All 35 public HTML files remain byte-identical to 3.1.44. Preserve the sales-dialog and primary navigation Escape/ARIA/900px breakpoint baselines, exact Matomo site ID 4 snippet once immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`. Canonical/contact/app/docs URLs, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries, the llms product definition and competitor-proposal remain untouched; retired floaters and aikf-launcher remain absent.
- Verification: generation/drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, nine reviewed JavaScript syntax checks and whitespace checks pass; all 17 SEO/GEO and six canonical regressions pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. No JavaScript changed. Playwright was not run because public HTML is unchanged and the preview socket is denied; no browser pass is claimed. No commit, push or deployment was performed.

## 3.1.44 pricing 页 FAQ/FAQPage 与合规措辞三语复查 — 2026-11-07

- Round `3.1.44-pricing-faq-compliance-i18n`: review en/zh/ar pricing pages, shared FAQ/template helpers, translations and facts. All three pricing pages retain their matching absence of visible FAQs and FAQPage, as in 3.1.29. Existing plan allowances, feature availability, data-handling requirements, service and contractual boundaries need no correction. Preserve the USD $0 / $18 monthly / $14 annual-billing display and sales-confirmation notices under the recorded 3.1.1 decision. No public copy, FAQ item, Offer schema or layout change is needed.
- Independently parse all 35 public pages: verify 342 pricing-page text nodes, 24 accessible attributes and 165 destinations against the actual en/zh/ar catalogue and language-prefixed routes. All 48 core Q&A pairs, including the shared pricing-related answers, match the catalogue; all 76 visible FAQ/FAQPage pairs match verbatim and in order. All 798 static local page links and 222 fragments resolve. Preserve exactly 32 sitemap canonicals with unchanged lastmod values, reciprocal core hreflang/OG alternates and x-default, Chinese-only resource alternates and noindex error pages.
- Bump package/lockfile versions and regenerate both discovery review markers only. All 35 public HTML files remain byte-identical to 3.1.43. Preserve the 82-button sales-dialog and primary navigation Escape/ARIA/900px breakpoint regressions, exact Matomo site ID 4 snippet once immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`. Retired floaters and aikf-launcher remain absent. Canonical/contact/app/docs URLs, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries, the llms product definition and competitor-proposal are untouched.
- Verification: generation/drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, nine reviewed JavaScript syntax checks and whitespace checks pass; all 17 SEO/GEO and six canonical regressions pass. Source execution verifies en/zh/ar initial prices, monthly/annual switching and active/aria-pressed states. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. No JavaScript changed. Playwright was not run because public HTML is unchanged and the preview socket is denied; no browser pass is claimed. No commit, push or deployment was performed.

## 3.1.43 features 页 FAQ/FAQPage 与合规措辞三语复查 — 2026-11-07

- Round `3.1.43-features-faq-compliance-i18n`: review en/zh/ar features pages, shared FAQ/template helpers, translations and facts. All three features pages retain their matching absence of visible FAQs and FAQPage, as in 3.1.30. Product scope, Growth CRM and automation, illustrative workflows, feature availability, data handling, security requirements and contractual boundaries need no correction. No public copy, FAQ item, Offer schema or layout change is needed.
- Verify all 465 features-page text nodes, 24 accessible labels and 159 destinations against the locale catalogue and language-prefixed routes. Independently parse all 35 public pages: all 76 visible FAQ/FAQPage pairs match verbatim and in order, including 48 core pairs checked against the actual translation catalogue; all 798 static local page links and 222 fragments resolve. Preserve exactly 32 sitemap canonicals with unchanged lastmod values, reciprocal core hreflang/OG alternates and x-default, Chinese-only resource alternates and noindex error pages.
- Bump package/lockfile versions and regenerate both discovery review markers only. All 35 public HTML files remain byte-identical to 3.1.42. Preserve the 82-button sales-dialog and primary navigation Escape/ARIA/900px breakpoint regressions, exact Matomo site ID 4 snippet once immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`. Retired floaters and aikf-launcher remain absent. Canonical/contact/app/docs URLs, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries, the llms product definition and competitor-proposal are untouched.
- Verification: generation/drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, nine reviewed JavaScript syntax checks and whitespace checks pass; all 17 SEO/GEO and six canonical regressions pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. No JavaScript changed. Playwright was not run because public HTML is unchanged and the preview socket is denied; no browser pass is claimed. No commit, push or deployment was performed.

## 3.1.42 资源中心 FAQ/FAQPage 与合规措辞三语复查 — 2026-11-07

- Round `3.1.42-resources-faq-compliance-i18n`: review all 17 Chinese-only blog/cases/compare resources, shared FAQ helpers, the download template, translations and facts. All 28 comparison Q&A pairs match visible text and FAQPage verbatim and in order; blog/cases and the en/zh/ar download pages retain their matching absence of FAQs and FAQPage. All 48 core Q&A pairs match the actual en/zh/ar catalogue and JSON-LD. Existing technical-reference, hypothetical-scenario, vendor/sales-confirmation, feature-availability, data-handling and contractual boundaries need no correction. No public copy, FAQ item, locale sibling, Offer schema or layout change is needed.
- Independently parse all 35 public pages: verify all 76 visible FAQ/FAQPage pairs, 798 static local links and 222 fragments, language-prefixed core destinations, exactly 32 sitemap canonicals with unchanged lastmod values, reciprocal core hreflang/OG alternates and x-default, Chinese-only resource alternates and noindex error pages.
- Bump package/lockfile versions and regenerate both discovery review markers only. All 35 public HTML files remain byte-identical to 3.1.41. Preserve the 82-button sales-dialog and primary navigation Escape/ARIA/900px breakpoint regressions, exact Matomo site ID 4 snippet once immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`. Retired floaters and aikf-launcher remain absent. Canonical/contact/app/docs URLs, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries, the llms product definition and competitor-proposal are untouched.
- Verification: generation/drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, nine reviewed JavaScript syntax checks and whitespace checks pass; all 17 SEO/GEO and six canonical regressions pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. No JavaScript changed. Playwright was not run because public HTML is unchanged and the preview socket is denied; no browser pass is claimed. No commit, push or deployment was performed.

## 3.1.41 首页 FAQ/FAQPage 与合规措辞三语复查 — 2026-11-07

- Round `3.1.41-homepage-faq-compliance-i18n`: review shared FAQ/template helpers, the translation catalogue, homepage FAQPage and visible compliance wording. All 24 homepage Q&A pairs match the en/zh/ar catalogue and JSON-LD verbatim and in order; all 48 core pairs, including the FAQ hubs, also match the catalogue. Existing channel, feature-availability, data-handling, demonstration-evidence and contractual boundaries need no correction. No public wording, FAQ item, Offer schema or layout change is needed.
- Verify 1,122 homepage main-content text nodes, including 129 compliance/evaluation text nodes, and 96 localized links against the catalogue and language-prefixed routes. Check all 76 visible FAQ/FAQPage pairs, 940 static links and 222 local fragments. Preserve exactly 32 sitemap canonicals and unchanged lastmod values, reciprocal hreflang/OG alternates, x-default and noindex error pages.
- Bump package/lockfile versions and regenerate both discovery review markers only. All 35 public HTML files remain byte-identical to 3.1.40. Preserve the 3.1.36/3.1.37 sales-dialog and 3.1.38 navigation regressions, exact Matomo site ID 4 snippet once immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`. Retired floaters and aikf-launcher remain absent. Canonical/contact/app/docs URLs, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries, the llms product definition and competitor-proposal are untouched.
- Verification: generation/drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, nine reviewed JavaScript syntax checks and whitespace checks pass; all 17 SEO/GEO and six canonical regressions pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. No JavaScript changed. Playwright was not run because public HTML is unchanged and the preview socket is denied; no browser pass is claimed. No commit, push or deployment was performed.

## 3.1.40 页脚法律链接簇与 privacy/terms 合规措辞三语复查 — 2026-11-07

- Round `3.1.40-footer-legal-privacy-terms-i18n`: review shared footer helpers, the download template, translation catalogue, language routing and public compliance wording. No standalone privacy/terms/legal pages or sibling language routes exist. All 36 legal links retain `mailto:legal@aliao.ai`; Privacy / Terms / Cookies, 隐私 / 条款 / 浏览器存储 and الخصوصية / الشروط / ملفات الارتباط match the catalogue. Existing feature-availability, data-handling and contractual evidence boundaries need no correction; no public wording, layout, route, FAQ or Offer schema is added or rewritten.
- Independently verify all 32 existing footers, 252 footer links, 333 translated footer text nodes and 27 accessible attributes; execute language-link active states and verify all 117 sibling links. Check 210 compliance text nodes against the locale catalogue, all 76 visible FAQ/FAQPage pairs (48 core pairs against translations), 940 static links and 222 local fragments. Preserve exactly 32 sitemap canonicals and unchanged lastmod values, reciprocal hreflang/OG alternates, x-default and noindex error pages.
- Bump package/lockfile versions and the generator review date, then regenerate both discovery review markers. All 35 public HTML files remain byte-identical to 3.1.39. Preserve the 3.1.36/3.1.37 sales-dialog fixes, 3.1.38 navigation Escape/ARIA/900px breakpoint baseline, exact Matomo site ID 4 snippet once immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`. Retired floaters and aikf-launcher remain absent. Canonical/contact/app/docs URLs, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries, the llms product definition and competitor-proposal are untouched.
- Verification: generation/drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, JavaScript syntax and whitespace checks pass; all 17 SEO/GEO and six canonical regressions pass, including the 82-button sales-dialog and primary navigation regressions. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. Playwright was not run because public HTML is unchanged and the preview socket is denied; source execution is not a browser pass. No commit, push or deployment was performed.

## 3.1.39 about/download/resources 次级页头与页脚链接簇三语一致性与合规复查 — 2026-11-06

- Round `3.1.39-about-download-resources-footer-i18n`: review shared header/footer helpers, the download template, translation catalogue, runtime resource navigation and public claims. About remains `mailto:hello@aliao.ai`; download has en/zh/ar siblings, while the 17 blog/cases/compare resources remain Chinese-only. No real label, destination, active-state or compliance mismatch requires a public change. Preserve existing footer structures and product/resources/company/legal links without adding routes, FAQs, Offer schema or stylistic rewrites.
- Verify 566 translated header/footer text nodes, 74 accessible attributes and 414 links against the catalogue and sibling routes; execute all 17 resource headers and their 273 links. Check all 35 public pages, 32 existing footers and 252 footer links, 940 static links and 222 local fragments. All 76 visible FAQ/FAQPage pairs remain verbatim-identical, including 48 core pairs checked against translations. Keep exactly 32 sitemap canonicals with unchanged lastmod values, reciprocal hreflang/OG alternates, x-default and noindex error pages.
- Bump package/lockfile versions and regenerate both discovery review markers only; all 35 public HTML files remain byte-identical to 3.1.38. Preserve the 82-button consultation/sales-dialog and primary navigation Escape/ARIA/900px breakpoint regressions, exact Matomo site ID 4 snippet once immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`. Retired floaters and aikf-launcher remain absent. Canonical/contact/app/docs URLs, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries, the llms product definition and competitor-proposal are untouched.
- Verification: generation/drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture and static performance pass; all 17 SEO/GEO and six canonical regression tests pass. Canonical static checks pass, but its HTTP stage stops at sandbox `listen EPERM`. No JavaScript changed; nine reviewed JavaScript sources pass syntax checks. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Whitespace checks pass. Playwright was not run because public HTML is unchanged and the preview socket is denied; no browser pass is claimed. No commit, push or deployment was performed.

## 3.1.38 站点主导航/页头/移动菜单三语一致性与合规复查 — 2026-11-06

- Round `3.1.38-site-nav-header-mobile-i18n`: review the shared core header, download template, Chinese resource header, translation catalogue and navigation runtime. Verify 516 header text nodes, 84 accessible attributes, 369 links, sibling language routes and existing active markers across en/zh/ar, plus all 17 runtime resource headers. About remains the existing `mailto:hello@aliao.ai` entry; no About page or language route is invented. No real compliance-copy mismatch requires a wording change; preserve FAQ content, commercial boundaries and layouts without adding FAQs or Offer schema.
- Fix two navigation state mismatches. The core Product dropdown now follows `aria-expanded`, closes after Escape restores focus, reopens on button activation and retains hover/focus behavior, including the no-JavaScript fallback. Download/resource navigation now relies on CSS visibility instead of leaving visible desktop links `aria-hidden`; align its breakpoint with the existing 900px CSS rule and clear mobile state on breakpoint changes. Add two source-execution regressions that fail before the fixes and pass afterward; retain the 82-button consultation/sales-dialog regression and translated mobile menu controls.
- Bump package/lockfile versions and both discovery review markers. Generate the changed core CSS cache reference into 12 core HTML files; all other public HTML, visible copy, destinations and schema remain unchanged. Independently verify all 35 public pages, 76 visible FAQ/FAQPage pairs (48 core pairs against translations), 929 indexable-page links and 219 local fragments. Preserve exactly 32 sitemap canonicals with unchanged lastmod values, reciprocal hreflang/OG alternates, x-default and noindex error pages. Keep Matomo site ID 4 exactly once immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`; retired floaters and aikf-launcher remain absent. Canonical/contact/app/docs URLs, GSC metas, legal/privacy copy, all six `needs-founder-evidence` entries, the llms product definition and competitor-proposal are unchanged.
- Verification: generation/drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, changed-JavaScript syntax and whitespace checks pass; all 17 SEO/GEO and six canonical regression tests pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage and Playwright quality stop at sandbox `listen EPERM`. Source execution is not a browser pass. No commit, push or deployment was performed.

## 3.1.37 blog/cases 页 FAQ/FAQPage 与合规措辞三语一致性复查 — 2026-11-06

- Round `3.1.37-blog-cases-faq-compliance-i18n`: review all ten Chinese-only blog/cases resources, shared helpers, translations and facts. These pages have neither visible FAQs nor FAQPage schema; preserve that matching absence and do not add en/ar resource routes. All eight Article headlines/identities and ten breadcrumb trails match visible content and canonicals. Existing technical-reference, hypothetical-scenario and sales-confirmation boundaries need no wording correction; no FAQ item, Offer schema or stylistic rewrite is added.
- Extend the 3.1.36 consultation CTA fix in `scripts/lib/secondary-pages.mjs` to blog/cases and regenerate their 20 “咨询方案” buttons: they now open the existing sales contact dialog instead of the download dialog. Expand the delegated-click regression to all 82 resource consultation/sales buttons; it reproduces the blog download destination before the fix and passes afterward. Labels, layouts, runtime JavaScript and app/docs/contact URLs remain unchanged; comparison pages retain the 3.1.36 fix byte-for-byte.
- Independently parse all 35 public pages: verify all 76 visible FAQ/schema pairs, including 48 core pairs against the en/zh/ar catalogue, 519 accessible headings, 42 ARIA target references, 929 indexable-page links and 219 local fragments. Only the ten blog/cases HTML files change, solely in those CTA attributes. Preserve reciprocal core hreflang/OG alternates, Chinese-only resource alternates, x-default, exactly 32 sitemap canonicals with unchanged lastmod values and noindex error pages. Keep the exact Matomo site ID 4 snippet once immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`; retired floaters and aikf-launcher remain absent. GSC metas, legal/privacy text, all six `needs-founder-evidence` entries, prior localization/runtime baselines, the llms product definition and competitor-proposal are untouched.
- Bump package/lockfile versions and regenerate both discovery review markers. Generation/drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, changed-JavaScript syntax and whitespace checks pass; all 15 SEO/GEO and six canonical regression tests pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage and Playwright quality stop at sandbox `listen EPERM`. The source-level click regression is not a browser pass. No commit, push or deployment was performed.

## 3.1.36 compare 页 FAQ/FAQPage 与合规措辞三语一致性复查 — 2026-11-06

- Round `3.1.36-compare-faq-compliance-i18n`: review the comparison index and six sibling articles, shared FAQ/navigation/dialog helpers, translations and facts. These seven resources remain Chinese-only; no en/ar comparison copies or nonexistent language routes are added. All 28 comparison Q&A pairs retain four distinct questions per page and match visible text and FAQPage verbatim and in order. Existing vendor/sales-confirmation boundaries need no wording correction; no FAQ item, Offer schema or stylistic rewrite is added.
- Fix one CTA mismatch through `scripts/lib/secondary-pages.mjs`: the 21 “咨询方案” buttons used the legacy trial action and opened the download dialog. Regenerate their action/modal identifiers to open the existing sales contact dialog, preserving labels and layout. Add a regression that executes the delegated click handler for all 42 comparison consultation/sales buttons; it reproduces the download destination before the fix and passes afterward. App, docs and contact URLs and runtime JavaScript remain unchanged.
- Independently parse all 35 public pages: verify 48 core FAQ pairs against their en/zh/ar translation source, 519 accessible headings, 929 indexable-page links and 219 local fragment targets, plus seven runtime comparison headers. Preserve all FAQ text/schema, the other 28 public HTML files, reciprocal core hreflang/OG alternates, Chinese-only resource alternates, consistent x-default, exactly 32 sitemap canonicals and unchanged lastmod values; 403/404/405 remain noindex and excluded. Keep Matomo site ID 4 once immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`. Retired floaters and aikf-launcher remain absent; canonical/contact/app/docs URLs, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries, prior core-page/localization baselines and the llms product definition are unchanged. Competitor-proposal is untouched.
- Bump package/lockfile versions and regenerate both discovery review markers. Generation/drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, changed-JavaScript syntax and whitespace checks pass; all 15 SEO/GEO and six canonical regression tests pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage and Playwright quality stop at sandbox `listen EPERM`. The source-level click regression is not a browser pass. No commit, push or deployment was performed.

## 3.1.35 FAQ 页 FAQPage 与合规措辞三语一致性复查 — 2026-11-06

- Round `3.1.35-faq-hub-faqpage-compliance-i18n`: review the en/zh/ar FAQ hubs, shared FAQ/template helpers, translation catalogue, runtime and facts registry. Each hub retains exactly eight distinct questions in the shared-source order; all 24 hub Q&A pairs match visible text, FAQPage and translations verbatim. Product scope, Starter/Growth allowances and sales-confirmation boundaries remain consistent. No unsupported promotional, ranking, customer-count, measured-result, trial or absolute-security claim requires correction; no FAQ item, Offer schema or stylistic rewrite is added.
- Independently verify 288 FAQ-hub text nodes, 24 accessible attributes and 156 links against translations and localized routes. Preserve the heading hierarchy, native details/summary structure, ARIA targets, pricing/app/sales CTAs and sibling language links. Parse all 35 public pages: all 48 core FAQ pairs match FAQPage; 929 indexable-page links and 219 local fragment targets resolve. SEO/GEO checks also confirm all 28 comparison FAQ pairs. Sitemap retains exactly 32 indexable canonicals, reciprocal core hreflang/OG alternates and consistent x-default; 403/404/405 remain noindex and excluded.
- Bump package/lockfile versions and regenerate both discovery review markers. All 35 public HTML files remain byte-identical to 3.1.34; preserve sitemap lastmod values, canonical/contact/app/docs URLs, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries and the llms product definition. Keep the exact Matomo site ID 4 snippet once, immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`. Retired floaters and aikf-launcher remain absent; prior footer/Organization, homepage, contact, about/security, features/pricing FAQ, download and localization/runtime baselines are unchanged. Competitor-proposal is untouched.
- Verification: generation and drift check, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, nine reviewed JavaScript syntax checks and whitespace check pass; all 14 SEO/GEO and six canonical regression tests pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage and Playwright quality/visual suites stop at sandbox `listen EPERM`. No JavaScript changed; no browser pass is claimed. No commit, push or deployment was performed.

## 3.1.34 footer/legal/privacy 合规措辞与 Organization sameAs/contactPoint 三语一致性复查 — 2026-11-06

- Round `3.1.34-footer-legal-org-sameas-i18n`: review shared footer sources, the download template, runtime contact handling, translations and facts. No standalone privacy/terms/legal HTML pages exist. All 36 legal links retain `mailto:legal@aliao.ai`; Privacy / Terms / Cookies, 隐私 / 条款 / 浏览器存储 and الخصوصية / الشروط / ملفات الارتباط match the catalogue and 3.1.27 baseline. No unsupported promotional, ranking, customer-count, measured-result, trial or absolute-security claim requires correction; no policy page, FAQ item, Offer schema or stylistic rewrite is added.
- Independently parse all 35 public pages: verify all 32 existing footers against 3.1.27, 333 translated footer text nodes, 27 accessible attributes, 252 footer links and all 126 mailto destinations. All 15 Organization nodes retain the same identity, `hello@aliao.ai` and localized homepage descriptions as the prior baseline; sameAs and contactPoint remain absent. Verify all 929 indexable-page links and 219 local fragments, exactly 32 sitemap canonicals, reciprocal language/OG alternates and consistent x-default, with 403/404/405 noindex and excluded.
- Bump package/lockfile versions and regenerate both discovery review markers. All 35 public HTML files remain byte-identical; preserve sitemap lastmod values, canonical/contact/app/docs URLs, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries and the llms product definition. Preserve the exact 3.1.24 Matomo site ID 4 snippet once, immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`. Retired floaters and aikf-launcher remain absent; prior homepage, contact, about/security, features/pricing FAQ, download navigation and localization/runtime baselines are unchanged. Competitor-proposal is untouched.
- Verification: generation and drift check, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, nine reviewed JavaScript syntax checks and whitespace check pass; all 14 SEO/GEO and six canonical regression tests pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage and Playwright quality/visual suites stop at sandbox `listen EPERM`. No JavaScript changed; source checks are not a browser pass. No commit, push or deployment was performed.

## 3.1.33 首页 hero/CTA 与 WebSite/Organization 结构化数据三语一致性复查 — 2026-11-06

- Round `3.1.33-homepage-hero-schema-i18n`: review en/zh/ar homepage hero headlines/subcopy, primary/secondary CTAs (labels and language-prefixed hrefs), and WebSite/Organization JSON-LD identities against the facts registry and translation catalogue. Independently verify 1,323 homepage text nodes, 45 accessible attributes and 243 homepage links against translations and language routing, plus 30 Organization/WebSite nodes for identity/description drift. No real wording, CTA or schema mismatch requires a public copy change; no FAQ item, Offer schema or stylistic rewrite is added.
- Independently parse all 35 public pages: verify 940 links and local anchors, 222 local fragments and exactly 32 sitemap canonicals. Core-page Organization/WebSite identities remain consistent across locales; prior contact CTA / Organization contactPoint, about/security, features FAQ/FAQPage, pricing FAQ/FAQPage and download navigation baselines need no correction.
- Bump package/lockfile versions and regenerate both discovery review markers. All 35 public HTML files remain byte-identical; preserve exactly 32 sitemap canonicals and unchanged lastmod values, reciprocal hreflang/OG alternates and x-default, noindex error pages, canonical/contact/app/docs URLs, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries and the llms product definition. Preserve the exact Matomo site ID 4 snippet once, immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`. Retired floaters and aikf-launcher remain absent; prior compliance, pricing, download and localization/runtime baselines are unchanged. Competitor-proposal is untouched.
- Verification: generation and drift check, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, reviewed JavaScript syntax checks and whitespace check pass; all 14 SEO/GEO and six canonical regression tests pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. No JavaScript changed. Playwright was not run because public HTML is unchanged and the preview socket is denied; source execution is not a browser pass. No commit, push or deployment was performed.

## 3.1.32 联系页/销售 CTA 与 Organization contactPoint 三语一致性复查 — 2026-11-06

- Round `3.1.32-contact-cta-compliance-i18n`: `contact.html`, `zh/contact.html` and `ar/contact.html` do not exist. Review the existing About/Contact mailto links, enterprise consultation sections, shared header/footer/CTA sources, download template, translations, runtime contact dialog and facts registry. General contact remains `hello@aliao.ai`; enterprise inquiries use `sales@aliao.ai`. Existing availability, implementation, commercial, response-time and service-scope confirmation boundaries need no correction. No unsupported promotional, ranking, customer-count, measured-result or trial claim requires a public copy change.
- Check all 35 public pages, 940 links and local anchors, 126 mailto links, and all 15 Organization identities/emails. Verify 27 general-contact labels/destinations, 700 translated header/footer/CTA/download text nodes, 86 accessible attributes and 90 localized mailto/enterprise CTA labels against the translation source. Enterprise anchors retain the matching language prefix. Source execution routes all 41 Chinese resource sales controls to the existing contact dialog. Organization retains `hello@aliao.ai`; contactPoint remains absent. No contact page, FAQ item or Offer schema is added.
- Bump package/lockfile versions and regenerate both discovery review markers. All 35 public HTML files remain byte-identical; preserve exactly 32 sitemap canonicals and unchanged lastmod values, reciprocal hreflang/OG alternates and x-default, noindex error pages, canonical/contact/app/docs URLs, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries and the llms product definition. Preserve the exact Matomo site ID 4 snippet once, immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`. Retired floaters and aikf-launcher remain absent; prior compliance, pricing, download and localization/runtime baselines are unchanged. Competitor-proposal is untouched.
- Verification: generation and drift check, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, nine reviewed JavaScript syntax checks and whitespace check pass; all 14 SEO/GEO and six canonical regression tests pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. No JavaScript changed. Playwright was not run because public HTML is unchanged and the preview socket is denied; source execution is not a browser pass. No commit, push or deployment was performed.

## 3.1.31 关于页/安全页合规措辞与 Organization/WebPage 结构化数据三语一致性复查 — 2026-11-06

- Round `3.1.31-about-security-compliance-i18n`: the six named about/security HTML files do not exist in this repository. Review the existing About mailto links, core security/deployment/governance sections, shared navigation, translations and facts instead. About remains `mailto:hello@aliao.ai`; resource Security navigation reaches `/zh/features#security`. All three locales retain sales-confirmation boundaries for controls, data residency, certifications and service terms. No real wording or CTA mismatch requires correction; no page, FAQ item, Offer schema or stylistic rewrite is added.
- Independently parse all 35 public pages: verify 807 core links and local anchors, all 12 About labels/destinations, 60 Organization/WebSite/WebPage/SoftwareApplication nodes, and all 48 core plus 28 comparison FAQ pairs against visible text. Source execution confirms 936 header/footer and security/deployment/governance text nodes, 111 accessible attributes, all core FAQ pairs and application feature translations against the en/zh/ar catalogue. Existing product, platform, deployment and Growth-plan claims remain consistent with the facts registry.
- Bump package/lockfile versions and regenerate both discovery review markers. All 35 public HTML files remain byte-identical; preserve exactly 32 sitemap canonicals and unchanged lastmod values, reciprocal core hreflang/OG alternates and x-default, noindex error pages, canonical/contact/app/docs URLs, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries and the llms product definition. Preserve the exact Matomo site ID 4 snippet once, immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`. Retired floaters and aikf-launcher remain absent; prior pricing, download navigation, resource and localization/runtime baselines are unchanged. Competitor-proposal is untouched.
- Verification: generation and drift check, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, nine reviewed JavaScript syntax checks and whitespace check pass; all 14 SEO/GEO and six canonical regression tests pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. No JavaScript changed. Playwright was not run because public HTML is unchanged and the preview socket is denied; source execution is not a browser pass. No commit, push or deployment was performed.

## 3.1.30 功能页 FAQ/FAQPage 与合规措辞三语一致性复查 — 2026-11-06

- Review en/zh/ar features pages, shared templates, translations and structured data against the facts registry. Features pages contain neither a visible FAQ section nor FAQPage schema; preserve that matching absence. Independently parse all 35 public pages: all 48 core and 28 comparison Q&A pairs match FAQPage verbatim and in order, and the core pairs match their shared translation source. No FAQ item, Offer schema or copy correction is needed.
- Verify all 465 features-page text nodes and 24 accessible labels against the translation catalogue, including header/footer copy, plus 159 links and their local anchors. Organization/WebSite/WebPage/SoftwareApplication identities, locales and the six application features remain consistent. Product scope, Growth CRM and campaign automation match registered facts; integration, deployment and security requirements retain confirmation boundaries, and workflow examples do not claim measured results. No unsupported promotional, ranking, customer-count, trial or absolute-security claim requires correction; preserve feature cards and existing wording.
- Bump package/lockfile versions and regenerate both discovery review markers. All 35 public HTML pages remain byte-identical; preserve exactly 32 indexable sitemap canonicals and unchanged lastmod values, reciprocal core hreflang/OG alternates and x-default, noindex error pages, canonical/contact/app/docs URLs, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries and the llms product definition. Keep the exact Matomo site ID 4 snippet once, immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`; retired floaters and aikf-launcher remain absent. Preserve prior pricing, download navigation and localization/runtime baselines; competitor-proposal is untouched.
- Verification: generation and drift check, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, eight reviewed JavaScript syntax checks and whitespace check pass; all 14 SEO/GEO and six canonical regression tests pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. No JavaScript changed. Source execution is not browser verification; Playwright was not run because public HTML is unchanged and the preview socket is denied. No browser pass, commit, push or deployment is claimed or performed.

## 3.1.29 定价页 FAQ/FAQPage 与合规措辞三语一致性复查 — 2026-11-06

- Review en/zh/ar pricing pages, shared templates, translations and schema against the facts registry. Pricing pages contain neither a visible FAQ section nor FAQPage schema; preserve that matching absence. The existing pricing-related answers remain in the shared homepage/FAQ lists, with all 48 core Q&A pairs matching their translation source and FAQPage text verbatim and in order. No FAQ item, Offer schema or copy correction is needed.
- Confirm localized Starter/Growth/Enterprise names, registered allowances, sales-confirmation boundaries and pricing-page Organization/WebSite/WebPage/SoftwareApplication identities. Preserve the existing USD $0 / $18 monthly / $14 annual-billing display under the recorded 3.1.1 decision. Source execution verifies monthly/annual switching, active/aria-pressed states, all pricing/header/footer text against the translation catalogue, and 165 pricing-page links and their local anchors. No unsupported promotional, ranking, customer-count, measured-result, trial or absolute-security claim requires correction; no styling or legal/privacy rewrite is made.
- Bump package/lockfile versions and regenerate both discovery review markers. Preserve all 35 public HTML pages, sitemap lastmod values and exactly 32 indexable canonicals, noindex error pages, canonical/contact/app/docs URLs, GSC metas, all six `needs-founder-evidence` entries and the llms product definition. Keep the exact Matomo site ID 4 snippet once, immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`; retired floaters and aikf-launcher remain absent. The download pricing-nav/aria-controls and earlier localization/runtime baselines are unchanged; competitor-proposal is untouched.
- Verification: generation and drift check, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, seven reviewed JavaScript syntax checks and whitespace check pass; all 14 SEO/GEO and six canonical regression tests pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. Source execution is not browser verification; Playwright was not run because public HTML is unchanged and the preview socket is denied. No browser pass, commit, push or deployment is claimed or performed.

## 3.1.28 全站页眉导航/共享头 CTA 与三语 en/zh/ar 一致性复查 — 2026-11-06

- Fix two download-header inconsistencies in `scripts/templates/download.html` and regenerate en/zh/ar: the Pricing / 价格 / الأسعار navigation now opens the localized pricing page instead of skipping prices to `#enterprise-contact`; the mobile toggle declares `aria-controls="mainNav"`, matching its existing menu. Update the existing CTA guard to expect the corrected pricing route. Preserve sales CTA destinations, labels, navigation items and styling.
- Review all 35 public pages, shared header mounts, `renderHeader`, `applySharedHead`, templates and localization sources. Check 621 core header/footer links, 68 resource route/mount combinations and 30 en/zh/ar menu-state scenarios by source execution, including localized labels, Escape focus restoration and close actions. No other navigation, CTA, brand or language correction is needed. All 45 core Organization/WebPage/WebSite nodes and all 48 core plus 28 comparison FAQ pairs retain their existing identities, text and order. Sitemap retains exactly 32 indexable canonicals and unchanged lastmod values; reciprocal core hreflang/OG alternates, x-default and noindex error pages remain intact.
- Bump package/lockfile versions and both discovery review markers. Only the three download pages change among public HTML; every footer, JSON-LD block and GSC meta remains byte-identical. Preserve the exact Matomo site ID 4 snippet once, immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`, Chatwoot token `bUbKF2bBRrJyhLmgKnVyRWyZ` and `https://desk.relaynet.io`; retired floaters and aikf-launcher remain absent. Keep canonical/contact/app/docs URLs, legal/privacy text, all six `needs-founder-evidence` entries, prior localization/runtime baselines and the llms product definition. Competitor-proposal is untouched.
- Verification: generation and drift check, refreshed asset audit, facts, response headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, eight reviewed JavaScript syntax checks, shell syntax and whitespace checks pass; all 14 SEO/GEO and six canonical regression tests pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage and Playwright quality/visual suites stop at sandbox `listen EPERM`. Source execution is not browser verification; no browser pass, commit, push or deployment is claimed or performed.

## 3.1.27 Chatwoot/Matomo 注入与页脚法律链接三语复查 — 2026-11-06

- Review all 35 public HTML files, `applySharedHead`, the download template and runtime sources. Every page, including 403/404/405, retains the exact Matomo site ID 4 snippet once, immediately followed by `/js/chatwoot.js?v=3.1.24` once before `</head>`. Source execution verifies generator/template idempotence, normalization of missing/duplicate/reversed marked blocks, Chatwoot duplicate-initialization protection and webdriver skip, and 68 shared-header route/mount combinations without extra injections or retired floaters. Preserve `https://desk.relaynet.io`, token `bUbKF2bBRrJyhLmgKnVyRWyZ` and widget settings; no injection or runtime correction is needed.
- Review all footer variants and the 36 existing legal links across 12 en/zh/ar core footers. Destinations remain `mailto:legal@aliao.ai`; Privacy / Terms / Cookies, 隐私 / 条款 / 浏览器存储 and الخصوصية / الشروط / ملفات الارتباط match the translation source. No label, destination or unsupported privacy/security claim needs correction; no policy page or legal copy is added. The 45 core Organization/WebPage/WebSite nodes retain consistent brand, contact, locale and canonical identities. All 48 core and 28 comparison FAQ pairs remain verbatim-identical and in order; sitemap retains exactly 32 indexable canonicals, reciprocal core hreflang/OG alternates and consistent x-default, with 403/404/405 noindex and excluded.
- Bump package/lockfile versions and regenerate both discovery review markers from the package source. All 35 public HTML files and reviewed JavaScript sources remain byte-identical to 3.1.26. Preserve sitemap lastmod values, canonical/contact/app/docs links, GSC metas, prior localization/runtime baselines, all six `needs-founder-evidence` entries and the llms product definition. Competitor-proposal is untouched; no stylistic rewrite, commit, push or deployment is performed.
- Verification: generation and drift check, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, seven reviewed JavaScript syntax checks and whitespace check pass; all 14 SEO/GEO and six canonical regression tests pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. Source execution checks do not verify browser rendering or remote-service availability; Playwright was not run and no browser pass is claimed.

## 3.1.26 对比页合规措辞与三语一致性复查 — 2026-11-06

- Review the comparison index and all six comparison articles, including metadata, FAQs and shared consultation controls. Existing evaluation questions and vendor/sales-confirmation wording do not require correction; no unsupported promotional, product-ranking, customer-count, measured-result, trial, feature-availability or absolute security claim needs changing. Competitor references remain neutral evaluation guidance; preserve commercial posture and avoid stylistic rewrites.
- Review index, features, pricing, download and FAQ in en/zh/ar against the facts registry and translation sources. Product scope, plan allowances, billing values, CTAs and WebSite/SoftwareApplication/Organization identities remain consistent; no Offer is present or added. Independently parse all 35 public HTML files: all 48 core and 28 comparison FAQ pairs match FAQPage verbatim and in order, all 17 resource breadcrumb trails match BreadcrumbList, and all 14 Article headlines and identities match visible headings and canonicals. Sitemap retains exactly 32 indexable canonicals, reciprocal core hreflang/OG locale alternates and consistent x-default; 403/404/405 remain noindex and excluded.
- Bump package/lockfile versions and regenerate both discovery review markers from the package source. All 35 public HTML files remain byte-identical to 3.1.25, including blog/cases. Preserve the 3.1.24 Chatwoot token and loader, exactly once immediately after Matomo site ID 4 before `</head>`, with retired floaters and aikf-launcher absent. Canonical/contact/app/docs links, GSC metas, legal/privacy text, prior localization/runtime baselines, all six `needs-founder-evidence` entries and the llms product definition are unchanged; competitor-proposal is untouched.
- Verification: generation and drift check, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, seven reviewed JavaScript syntax checks and whitespace check pass; all 14 SEO/GEO and six canonical regression tests pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. No JavaScript changed; Playwright was not run because public HTML is unchanged, and no browser pass is claimed. No commit, push or deployment was performed.

## 3.1.25 博客与案例页合规措辞、Article/FAQPage 与面包屑一致性复查 — 2026-11-06

- Review all six blog and four case pages, their metadata and shared resource copy against the facts registry. Existing technical-evaluation, hypothetical-scenario and sales-confirmation wording does not require correction; no unsupported promotional, ranking, customer-count, measured-result, trial, feature-availability or absolute security claim is found. Preserve commercial posture and avoid stylistic rewrites.
- Independently parse all 35 public HTML files: 48 core and 28 Chinese resource FAQ pairs match FAQPage verbatim and in order; all 14 Article headlines and identities match visible headings and canonicals, and all 17 resource BreadcrumbList trails match visible navigation. Keep the 32 indexable sitemap canonicals, reciprocal core hreflang/OG locale alternates, consistent x-default and Chinese-only resource alternates; 403/404/405 remain noindex and excluded. No content, schema or indexing correction is needed.
- Bump package/lockfile versions and regenerate both discovery review markers from the package source. All 35 public HTML files remain byte-identical to 3.1.24. Preserve `/js/chatwoot.js?v=3.1.24`, `desk.relaynet.io` and token `bUbKF2bBRrJyhLmgKnVyRWyZ`, exactly once immediately after Matomo site ID 4 before `</head>`; keep the retired floaters and aikf-launcher absent. Canonical/contact/app/docs links, GSC metas, legal/privacy text, prior localization/runtime baselines, all six `needs-founder-evidence` entries and the llms product definition are unchanged; competitor-proposal is untouched.
- Verification: generation and drift check, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, seven reviewed JavaScript syntax checks and whitespace check pass; all 14 SEO/GEO and six canonical regression tests pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; its HTTP stage stops at sandbox `listen EPERM`. No JavaScript changed; Playwright was not run because public HTML is unchanged, and no browser pass is claimed. No commit, push or deployment was performed.

## 3.1.24 更换可用的 Chatwoot website token — 2026-11-06

- Replace the website token in `js/chatwoot.js` with the owner-provided `bUbKF2bBRrJyhLmgKnVyRWyZ`. The previous token `V3AK5EC3uvL6joSR1hwJFW1f` returns `web widget does not exist` (404) from `https://desk.relaynet.io/widget`, which also caused the browser to refuse framing `https://desk.relaynet.io/` because that error page sends `X-Frame-Options: sameorigin`.
- Verified the new token returns HTTP 200 for the website widget. The inbox brand is AliaoChat and the widget brand URL is `https://www.aliao.ai`. Keep the existing loader, `position: right` / `type: standard` / `launcherTitle: ""` settings, Matomo-then-Chatwoot injection and the webdriver short-circuit. Do not restore `aikf-launcher` or `.floating-btns`.
- Bump package/lockfile versions and both discovery markers to 3.1.24. Load the widget as `/js/chatwoot.js?v=3.1.24` so cached copies of the previous token are not reused.

## 3.1.23 移除旧的微信/通知/Telegram 浮动按钮 — 2026-11-06

- Remove the leftover `.floating-btns` cluster (green WeChat consult, yellow notice, blue Telegram) now that Chatwoot is the on-site support widget.
- Delete the hardcoded markup from `403.html` and `405.html`, and stop `js/shared-header.js` from injecting the same buttons on blog, cases and compare pages.
- Do not restore `aikf-launcher` or this floating cluster. Keep Chatwoot (`js/chatwoot.js`, `https://desk.relaynet.io`, website token `V3AK5EC3uvL6joSR1hwJFW1f`) once immediately after Matomo, Matomo site ID 4 once before `</head>`, GSC metas, canonical domain, legal/privacy text, commercial posture, all six `needs-founder-evidence` entries and the llms product definition.
- Bump package/lockfile versions and both discovery markers to 3.1.23.

## 3.1.22 全站接入 Chatwoot 客服组件 — 2026-11-06

- Add the owner-provided Chatwoot widget for `https://desk.relaynet.io` (website token `V3AK5EC3uvL6joSR1hwJFW1f`) to every public HTML page. Load it from `js/chatwoot.js` through the shared head injector, once per page immediately after the Matomo snippet. Correct the pasted base URL to `https://desk.relaynet.io`; the parenthetical duplicate was markdown link text, not part of the origin.
- The previous `aikf-launcher` / "AI service" button is not present in this repository or on the live site; do not add it.
- Preserve Matomo site ID 4 exactly once before `</head>`, GSC metas, canonical domain, legal/privacy text, commercial posture, all six `needs-founder-evidence` entries and the llms product definition. Skip the remote Chatwoot SDK when `navigator.webdriver` is set so Playwright quality, accessibility and visual checks remain deterministic.
- Register `desk.relaynet.io` in the external-asset inventory and regenerate `docs/ASSET_AUDIT.md`. Bump package/lockfile versions and both discovery markers to 3.1.22.

## 3.1.21 首页/功能页合规与 CTA、WebSite/SoftwareApplication/Organization 结构化数据一致性复查 — 2026-11-06

- Review en/zh/ar homepage and features copy, interface illustrations, metadata and schema against the facts registry and shared FAQ. No unsupported promotional, ranking, customer-count, measured-result, trial, feature-availability or absolute security claim needs correction. Preserve existing sales-confirmation wording, commercial posture and all six `needs-founder-evidence` entries; no public FAQ is added or rewritten.
- Independently parse all 35 public HTML files and review 940 static hrefs, including 225 fragment targets: all internal page and fragment targets resolve locally, with no broken internal target to fix. Execute the actual i18n and core-page JavaScript in a non-browser DOM harness across 12 homepage/features/FAQ/pricing pages: 723 hrefs retain native navigation, 171 fragment targets exist after runtime initialization, navigation menus open and close, 48 translated FAQ pairs match the shared source, and six monthly/annual billing selections retain their values and states. About remains mailto-only; existing aliao.ai contact, app and docs destinations are preserved. These checks verify source/runtime routing, not browser rendering or live external-service availability.
- All 48 core and 28 Chinese resource FAQ/FAQPage pairs remain verbatim-identical and in order. The five trilingual core families retain matching structure, CTA destinations, numeric facts and schema identities. WebSite, SoftwareApplication and Organization remain consistent with the visible product/deployment scope, platform list and contact identity, without Offer, price, rating or review fields. All 17 visible breadcrumbs match schema and 14 Article headlines/identities remain consistent. Sitemap retains exactly 32 indexable canonicals, reciprocal language/OG alternates and consistent x-default; 403/404/405 remain noindex and excluded.
- Bump package/lockfile versions and regenerate both discovery markers from the package source. All 35 public HTML files remain byte-identical to 3.1.20, preserving download/contact, pricing, resource, localization and metadata baselines. Keep the llms product definition, canonical domain, Matomo site ID 4 exactly once before `</head>`, GSC metas, legal/privacy text, Chinese download labels and demo badges, dialog h3 headings and Arabic RTL arrows unchanged; competitor-proposal is untouched. Generation drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, reviewed JavaScript syntax and whitespace checks pass; all 14 SEO/GEO and six canonical regression tests pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; canonical HTTP and Playwright quality stop at sandbox `listen EPERM`, so no browser/visual pass is claimed. No commit, push or deployment was performed.

## 3.1.20 下载页/联系页合规与 CTA、Organization 结构化数据一致性复查 — 2026-11-06

- Review en/zh/ar download pages, shared About/Contact links, enterprise contact sections and runtime contact/download dialogs against the facts registry. Existing copy already requires sales confirmation for channels, versions, accounts, availability, deployment and service terms; no wording correction is needed. About remains `mailto:hello@aliao.ai`; no standalone Contact/About page or public FAQ is added. Preserve commercial posture and all existing external destinations, including the legacy mobile-download, management and Telegram links; keep the aliao.ai mail, app and docs addresses unchanged.
- Independently parse all 35 public HTML files and verify 940 static hrefs and 225 fragment targets. No broken internal target is found. Execute the actual JavaScript in a non-browser harness: 84 download hrefs retain native navigation, nine same-page CTAs reach their sections, five active business-action mappings resolve, and contact/download dialog links retain their destinations. Verify locale/FAQ translation and pricing billing runtime in en/zh/ar; preserve `应用范围` / `访问要求`, two `演示` badges, six dialog h3 subheadings and the Arabic RTL arrow rules. This verifies source/runtime routing, not live external-service availability.
- All 15 Organization nodes retain the shared Aliao AI identity and `hello@aliao.ai`, consistent with visible About/Contact links; localized WebSite identities and publisher references remain consistent. No ContactPoint is present, and none is invented. JSON-LD remains without Offer, price, rating or review fields. All 48 core and 28 Chinese resource FAQ pairs remain verbatim-identical and in order, all 17 visible breadcrumbs match schema, and 14 Article headlines/identities remain consistent. Sitemap retains exactly 32 indexable canonicals, reciprocal language/OG alternates and consistent x-default; 403/404/405 remain noindex and excluded.
- Bump package/lockfile versions and regenerate both discovery markers from the package source. All 35 public HTML files remain byte-identical to 3.1.19, preserving pricing, Matomo site ID 4 once before `</head>`, GSC metas, legal/privacy text, the llms product definition and all six `needs-founder-evidence` entries; competitor-proposal is untouched. Generation drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, reviewed JavaScript syntax and whitespace checks pass; all 14 SEO/GEO and six canonical regression tests pass. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass; canonical HTTP and Playwright quality stop at sandbox `listen EPERM`, so no browser/visual pass is claimed. No commit, push or deployment was performed.

## 3.1.19 定价页方案事实、Offer/JSON-LD 与三语 FAQ 一致性复查 — 2026-11-06

- Review en/zh/ar pricing cards, plan names, numeric allowances, billing attributes and sales-confirmation copy against the shared FAQ and facts registry. Preserve the existing displayed USD prices and annual billing under the recorded 3.1.1 commercial decision and its sales-confirmation notice; do not add prices, free-trial promises or confirmed commercial terms. Starter retains up to 10 members, 100 monthly AI actions and 3 integrations; Growth retains 5,000 monthly AI actions. No public wording correction is needed, and all public JSON-LD remains without Offer, price, rating or review fields.
- Independently parse all 35 public HTML files: all 48 core and 28 Chinese resource FAQ/FAQPage pairs remain verbatim-identical and in order. All five core families retain matching structure, CTA destinations and numeric facts; About remains mailto-only. Execute the actual i18n and billing runtime without a browser to verify translated FAQ source parity, monthly/annual amounts and button states in all three locales. Preserve the Chinese download labels `应用范围` / `访问要求`, two runtime `演示` badges, six dialog h3 subheadings, RTL arrow rules and brand-first error metadata.
- Retain the 3.1.18 resource baseline: 14 Article headlines and identities match visible content and canonicals, all 17 visible breadcrumb trails match BreadcrumbList, and no dates are invented. Sitemap remains exactly 32 indexable canonicals, with 403/404/405 noindex and excluded; reciprocal core hreflang, English x-default and OG locale alternates remain consistent. All 35 public HTML files remain byte-identical to 3.1.18; canonical/contact/app/docs URLs, Matomo site ID 4 exactly once before `</head>`, GSC metas, legal/privacy text, all six `needs-founder-evidence` entries and the llms product definition are unchanged. Leave competitor-proposal untouched.
- Bump package/lockfile versions and the generator review date, then regenerate both discovery markers. Generation drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, changed-JavaScript syntax and whitespace checks pass; all 14 SEO/GEO and six canonical regression tests pass, including the Security-link/canonical runtime and secondary FAQ extraction regressions. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. Canonical static checks pass for 32 sitemap URLs and 35 public pages; canonical HTTP verification and Playwright quality stop at sandbox `listen EPERM`, so no browser/visual pass is claimed. No commit, push or deployment was performed.

## 3.1.18 资源页合规措辞与结构化数据准确性复查 — 2026-11-05

- Review all 17 Chinese blog, case and comparison resources, the en/zh/ar core pages, auxiliary pages, metadata, schema, discovery summaries and runtime copy. Inspect promotional, absolute-ranking, customer-count and measured-result candidates in context; no public wording correction is needed. Preserve sales-confirmation boundaries, commercial posture and the llms product definition; no public FAQs are added or rewritten.
- Independently parse all 35 public HTML files. All 14 resource Article headlines match visible h1 text, with language, URL and page identity matching the canonical. No resource publication/update dates are displayed or declared, so none are invented; the three collection pages remain without Article schema. All 17 visible resource breadcrumb trails match BreadcrumbList, and all 48 core plus 28 resource FAQ/FAQPage pairs remain verbatim-identical and in order.
- Verify the five en/zh/ar core families for matching structure, CTA destinations, numeric facts, billing attributes and schema identities. About remains mailto-only. Sitemap retains exactly 32 indexable self-canonicals, with 403/404/405 noindex and excluded; reciprocal core hreflang, English x-default, OG locale alternates and Chinese-only resource alternates remain consistent. Execute the actual i18n source in all three locales and render the dialog element structures without a browser; preserve the Chinese download labels `应用范围` / `访问要求`, two `演示` badges, six dialog h3 subheadings, RTL arrow rules and brand-first error metadata. Retain the Security-link/canonical runtime and secondary FAQ extraction regressions.
- Bump package/lockfile versions and regenerate both discovery review markers from the package source. All 35 public HTML files remain byte-identical to 3.1.17, preserving canonical/contact/app/docs URLs, Matomo site ID 4 exactly once immediately before `</head>`, GSC metas and legal/privacy text. Keep all six `needs-founder-evidence` entries and leave competitor-proposal untouched. Regenerate `docs/ASSET_AUDIT.md`; its contents remain unchanged and current.
- Verification: generation drift, asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, seven reviewed JavaScript syntax checks and whitespace checks pass; all 14 SEO/GEO and six canonical regression tests pass. Canonical static checks pass for 32 sitemap URLs and 35 public pages. Canonical HTTP verification and Playwright quality stop at sandbox `listen EPERM`; no browser/visual pass is claimed. No JavaScript source changes, commit, push or deployment were made.

## 3.1.17 合规措辞与三语 FAQ/核心页一致性复查 — 2026-11-05

- Review public prose, accessible names, metadata, schema, discovery summaries and runtime copy for promotional, absolute-ranking, customer-count and measured-result claims. Inspect candidates in context; no public wording correction is needed. Keep existing sales-confirmation boundaries, commercial posture and the llms product definition; no public FAQs are added or rewritten.
- Independently parse all 35 public HTML files: all 48 core and 28 Chinese resource FAQ/FAQPage pairs remain verbatim-identical and in order. Compare the five en/zh-CN/ar-AE core families for matching structure, CTA destinations, numeric facts and billing attributes; verify translated FAQ source parity and schema identities. About remains mailto-only. Sitemap contains exactly 32 indexable self-canonicals, with 403/404/405 noindex and excluded; reciprocal hreflang, English core x-default, OG locale alternates and all 17 visible resource breadcrumbs remain consistent.
- Execute the i18n and dialog source checks without a browser. Preserve Chinese download labels `应用范围` / `访问要求`, both `演示` badges, six dialog h3 subheadings, Arabic RTL arrow rules and brand-first error metadata. Retain the Security-link/canonical runtime and secondary FAQ extraction regressions. Preserve canonical/contact/app/docs URLs, Matomo site ID 4 exactly once before `</head>`, GSC metas, legal/privacy text and all six `needs-founder-evidence` entries. Competitor-proposal is untouched.
- Bump package/lockfile versions and regenerate both discovery review markers to 3.1.17; no public HTML or runtime source changes are required.
- Verification: generation drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, seven reviewed JavaScript syntax checks and whitespace checks pass; all 14 SEO/GEO and six canonical regression tests pass. Canonical static checks pass for 32 sitemap URLs and 35 public pages. Canonical HTTP and Playwright quality stop at sandbox `listen EPERM`; no browser/visual pass is claimed. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged and current. No commit, push or deployment was performed.

## 3.1.16 三语 lang/dir、hreflang 与无障碍标签本地化复查 — 2026-11-05

- Correct two stale Chinese download accessible names in `js/i18n.js`: `Application scope` becomes `应用范围`, and `Access requirements` becomes `访问要求`, removing the misleading official-download-status label. Regenerate `zh/download.html`. Localize the two `DEMO` badges in the Chinese download dialog to `演示` in `js/main.js`; destinations and the h2/h3 dialog outline stay unchanged.
- Verify all 35 public HTML language declarations, including the three Chinese noindex error pages. Keep the existing en/zh-CN/ar-AE convention, RTL on all five Arabic pages, reciprocal core hreflang/OG locale alternates and English x-default routes. Chinese resources retain their self-referencing zh-CN/x-default links. Execute the actual i18n/navigation runtime in all three locales, inspect all three dialog names/descriptions/close buttons, and verify 129 localized runtime labels across the 17 Chinese resources. These are source/runtime checks without a browser.
- All 48 core and 28 resource FAQ/FAQPage pairs remain verbatim-identical and in order. Core structure, CTA destinations, plan facts, schema identities and mailto-only About remain consistent; visible resource breadcrumbs match schema, and sitemap retains exactly 32 indexable canonicals with 403/404/405 excluded. No further promotional, ranking, customer-count or measured-result wording correction is needed. Preserve commercial posture, all six `needs-founder-evidence` entries, canonical/contact/app/docs links, Matomo site ID 4 once before `</head>`, GSC metas, legal/privacy text, 3.1.15 Security-link/canonical regressions, 3.1.7 FAQ extraction, 3.1.8 RTL arrows and the llms product definition. Competitor-proposal is untouched.
- Bump package/lockfile versions and both generated discovery markers to 3.1.16. Generation drift, refreshed asset audit, facts, headers, SEO/GEO, CTA, both pricing checks, CSS architecture, static performance, changed-JavaScript syntax and whitespace checks pass; all 14 SEO/GEO and six canonical regression tests pass. Canonical static checks pass for 32 sitemap URLs and 35 public pages. Canonical HTTP and Playwright quality stop at sandbox `listen EPERM`; no browser/visual pass is claimed. `docs/ASSET_AUDIT.md` was regenerated and remains unchanged. No commit, push or deployment was performed.

## 3.1.15 全站内部链接 CTA 可达性、面包屑与 sitemap 一致性复查 — 2026-11-05

- Fix the shared Chinese resource navigation's Security link in `js/shared-header.js`: `/zh/#security` targets a removed homepage section; `/zh/features#security` reaches the existing security requirements section. Extend the canonical runtime regression to all 17 resource routes and validate cross-page fragment targets; it reproduces the broken anchor before the fix and passes afterward. No destinations or public FAQs are added.
- Independently parse all 35 public pages and execute shared navigation/modal registration: review 940 static and 273 runtime hrefs, including 225 static and 85 runtime fragment targets, plus the five active business-action mappings and seven modal links. Existing external access/contact destinations are preserved; this is a source/route check, not a live external-service availability test. All 17 visible breadcrumb trails match their BreadcrumbList names, order and canonical URLs; the 12 core breadcrumb schemas retain their localized home/page hierarchy. Sitemap contains exactly the 32 indexable canonicals once; 403/404/405 remain noindex and excluded, and robots/discovery declarations need no correction.
- Verify all 48 core and 28 resource FAQ/schema pairs verbatim and in order, including translated shared-source parity. Core en/zh/ar structures, CTA targets, numeric facts and schema identities remain consistent, with About mailto-only. Review claim candidates in context: no new unsupported promotional, ranking, customer-count or measured-result wording needs correction. Preserve commercial posture, the complete facts registry and all six `needs-founder-evidence` entries; competitor-proposal is untouched.
- Bump package/lockfile versions to 3.1.15 and regenerate both discovery markers. All 35 public HTML files remain byte-identical to HEAD, preserving canonical/contact/app/docs URLs, exact Matomo site ID 4 snippets once before `</head>`, GSC verification, legal/privacy text, 3.1.7 FAQ extraction, 3.1.8 Arabic RTL arrows, 3.1.14 dialog headings/error metadata and the llms product definition.
- Verification: generation drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, changed-JavaScript syntax and whitespace checks pass; all 14 SEO/GEO and six canonical regression tests pass. Canonical static checks pass for 32 sitemap URLs and 35 public pages. Canonical HTTP and Playwright quality stop at sandbox `listen EPERM`; no browser/visual pass is claimed. Regenerated `docs/ASSET_AUDIT.md` remains unchanged and current. No commit, push or deployment was performed.

## 3.1.14 全站标题描述、图片 alt、标题层级与资源页结构化数据复查 — 2026-11-05

- Review all 35 public pages: titles and descriptions are unique, nonempty and within the requested language-specific length limits. Generate brand-first metadata for the three noindex error pages; the 32 indexable pages need no metadata changes.
- Fix six contact/download dialog subheadings from h4 to h3 beneath their h2 titles in `js/main.js`, updating the two CSS selectors without changing their declarations. Independently parse all pages to verify one accessible h1 and no skipped heading levels. Existing decorative demonstration headings are inside aria-hidden containers and remain unchanged.
- Verify all six static images have correct dimensions and localized meaningful alt text or empty alt for the hidden decorative duplicate. These images belong to the download hero and retain eager loading; the runtime WeChat QR image retains its meaningful Chinese alt, dimensions and lazy loading. No image changes are needed.
- Check all 14 resource Article nodes against visible h1 text, language and canonical page references on `https://www.aliao.ai`. No resource publication/update dates are displayed or declared, so no dates are invented. Article remains absent on the three collection pages (`blog/index.html`, `cases/index.html`, `compare/index.html`). All 48 core and 28 resource FAQ/schema pairs match verbatim; the compliance spot-check finds no new unsupported promotional, ranking, customer-count or measured-result claims. No public FAQs or schema facts are added.
- Bump package/lockfile versions and both generated discovery review markers to 3.1.14. Preserve all page bodies, canonical/contact/app/docs links, exact Matomo site ID 4 snippets before `</head>`, GSC verification, legal/privacy text and the complete facts registry, including all six `needs-founder-evidence` entries. Preserve 3.1.7 secondary FAQ extraction, 3.1.8 Arabic RTL arrows and the llms product definition; competitor-proposal is untouched.
- Verification: generation drift, refreshed asset audit, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance, changed-JavaScript syntax and whitespace checks pass; all 14 SEO/GEO and six canonical regression tests pass. Execute dialog registration/rendering without a browser to verify both h2-to-h3 outlines. Canonical static checks pass for 32 sitemap URLs and 35 public pages; canonical HTTP verification and Playwright quality stop at sandbox `listen EPERM`, so no browser/visual pass is claimed. Regenerated `docs/ASSET_AUDIT.md` is unchanged and current. No commit, push or deployment was performed.

## 3.1.13 三语核心页一致性与结构化数据复查 — 2026-11-05

- Review all five en/zh-CN/ar-AE core page families: home, features, pricing, FAQ and download. About remains a mailto link, with no standalone page. Independently compare plan names, all visible numeric text, monthly/annual price attributes, sales-confirmation boundaries, section order and CTA labels/destinations. Starter retains up to 10 members, 100 monthly AI actions and 3 integrations; Growth retains 5,000 monthly AI actions. Existing USD prices and annual billing remain subject to sales confirmation under the 3.1.1 decisions. No material parity or public-claim mismatch is found, so no copy, template or destination changes are needed.
- Independently check 78 core JSON-LD nodes: Organization, WebSite, WebPage, SoftwareApplication, BreadcrumbList and FAQPage retain consistent identities, localized names/descriptions, canonical URLs and applicable language values. Product, Offer, sameAs, rating and review fields remain absent; no unsupported facts are added. All 48 core and 28 secondary visible FAQ/schema pairs match verbatim and in order, with no new public FAQs or founder-evidence requirements.
- Bump package/lockfile versions to 3.1.13 and regenerate both discovery review markers from the package source. Preserve all 35 public HTML files, canonical/contact/app/docs links, exact Matomo site ID 4 snippets before `</head>`, GSC verification, legal/privacy text and the complete facts registry, including all six `needs-founder-evidence` entries. Preserve 3.1.7 secondary FAQ extraction, 3.1.8 Arabic RTL arrows and the llms product definition; competitor-proposal content is untouched.
- Verification: generation drift, facts, headers, both SEO/GEO checks, CTA, both pricing checks, CSS architecture, static performance and whitespace checks pass; all 14 SEO/GEO and six canonical regression tests pass. No JavaScript files changed; six reviewed generator/library/runtime sources pass `node --check`. Canonical static verification passes for 32 sitemap URLs and 35 public pages; HTTP verification stops at sandbox `listen EPERM`. Regenerate `docs/ASSET_AUDIT.md`; the report remains unchanged and current. Playwright was not run because public HTML is unchanged. No commit, push or deployment was performed.

## 3.1.12 资源页合规措辞与三语 sitemap/hreflang 互链复查 — 2026-11-05

- Audit all 17 blog, case and comparison resources, auxiliary pages and shared runtime copy against the 3.1.1 commercial decisions. Resources remain Chinese-only; documentation links lead to the external docs site. Existing hypothetical-scenario, sales-confirmation and founder-evidence boundaries cover unconfirmed customer results, quotas, channels and integrations. No new public wording problem or evidence requirement is found, so no copy or destination changes are needed.
- Independently parse the public HTML and sitemap: all 32 indexable pages appear exactly once, use `https://www.aliao.ai` and match their self-canonicals; the three noindex error pages are excluded. All five en/zh-CN/ar-AE page families have reciprocal alternates and English x-default targets. The 17 Chinese-only resources retain self-referencing zh-CN/x-default links without advertising nonexistent translations. No sitemap or hreflang correction is needed.
- Execute runtime i18n in all three locales and inspect both complete dictionaries: no free, unlimited or discount entries remain. All eight runtime JavaScript files and 35 public HTML pages are free of the four removed keys. Execute shared navigation on all 17 resource routes to verify approved labels and valid destinations. Independently verify all 48 core and 28 resource visible FAQ/FAQPage pairs verbatim and in order; no public FAQs are added or rewritten.
- Bump package/lockfile versions to 3.1.12 and regenerate both discovery review markers. Preserve all public HTML, canonical/contact/app/docs links, Matomo site ID 4 exactly once immediately before `</head>`, GSC verification, legal/privacy text and the complete facts registry with its six `needs-founder-evidence` entries. Preserve 3.1.7 FAQ extraction, 3.1.8 Arabic RTL arrows and the llms product definition; competitor-proposal content is untouched.
- Verification: generation drift, facts, headers, SEO/GEO, CTA, both pricing checks, CSS architecture, static performance, generator/library/runtime JavaScript syntax and whitespace checks pass; all 14 SEO/GEO and six canonical regression tests pass. The actual Worker resolves all 32 sitemap URLs to their canonical pages in socket-free tests. Canonical static checks pass; HTTP verification stops at sandbox `listen EPERM`. Regenerate `docs/ASSET_AUDIT.md`; the report remains unchanged and current. Playwright was not run because public HTML is unchanged. No commit, push or deployment was performed.

## 3.1.11 运行时文案与三语结构化数据一致性复查 — 2026-11-05

- Audit all eight runtime JavaScript sources, shared navigation/footer, core renderers and the download template against the 3.1.1 commercial decisions. Remove eight unused Chinese/Arabic catalogue entries for `Start Free`, `Free`, `Save 20%` and `Unlimited AI &amp; agents`; no live page or template references these keys. Write `App access` directly in the shared header source instead of relying on the generator's existing `Sign in` replacement. Preserve the existing product-exploration CTAs, sales-confirmation boundaries, numeric allowances and all destinations.
- Independently parse all 15 en/zh/ar core pages and their 78 schema nodes. Organization, WebSite, WebPage, SoftwareApplication, BreadcrumbList and FAQPage identities, canonical URLs, applicable language values and contact email are consistent; there are no Offer, rating or review claims. No structured-data correction is needed. All 48 core and 28 secondary visible FAQ/schema pairs match verbatim and in order; no public FAQs are added or rewritten.
- Bump package/lockfile versions to 3.1.11 and regenerate both discovery review markers. All 35 public HTML files remain byte-identical to HEAD, preserving `https://www.aliao.ai`, contact/app/docs links, exact Matomo site ID 4 snippets immediately before `</head>`, GSC verification and legal/privacy text. Preserve the complete facts registry and its six `needs-founder-evidence` entries, 3.1.7 secondary FAQ extraction, 3.1.8 Arabic RTL arrows and the llms product definition. Competitor-proposal content is untouched.
- Verification: generation drift, facts, headers, SEO/GEO, CTA, both pricing checks, CSS architecture, static performance, changed-JavaScript syntax and whitespace checks pass; all 14 SEO/GEO and six canonical regression tests pass. Execute the translation runtime in all three locales and shared navigation on all 17 resource routes to confirm labels, quota boundaries and destinations. Regenerate `docs/ASSET_AUDIT.md`; the report remains unchanged and current. Canonical static checks pass for 32 sitemap URLs and 35 public pages; HTTP verification stops at sandbox `listen EPERM`. Playwright was not run; no browser pass, commit, push or deployment is claimed.

## 3.1.10 中阿合规措辞与三语 SEO 元数据一致性复查 — 2026-11-05

- Review the ten Chinese/Arabic core pages, all 17 Chinese-only resources, auxiliary pages and active runtime copy for unsupported absolute claims, certifications, customer counts and availability figures. Restore the shared resource navigation CTA from `免费开始` to the already agreed `了解产品` in its runtime source, `js/shared-header.js`; preserve its destination. No other public wording correction is needed. The two resource uses of `最好` are evaluation suggestions, not product-ranking claims.
- Independently parse all 15 en/zh/ar core pages: titles are 18–53 characters, Chinese descriptions 68–70 and English/Arabic descriptions 144–160. Search, Open Graph and Twitter copy match; language/direction, self-canonicals on `https://www.aliao.ai` and reciprocal `en`/`zh-CN`/`ar-AE`/`x-default` links are correct. No metadata changes are needed; Chinese-only resources retain their existing alternate sets.
- Verify all 48 core and 28 secondary visible FAQ/FAQPage pairs match verbatim and in order. No FAQs are added or rewritten. All six `needs-founder-evidence` entries and the complete facts registry remain unchanged.
- Bump package/lockfile versions to 3.1.10 and regenerate discovery markers from the package source. All 35 public HTML files remain byte-identical to HEAD, preserving commercial terms, canonical/contact/app/docs links, exact Matomo site ID 4 snippets, GSC verification, legal/privacy text, 3.1.7 FAQ extraction and 3.1.8 Arabic RTL arrows. The llms product definition is unchanged; competitor-proposal content is untouched.
- Verification: generation drift, facts, headers, SEO/GEO, CTA, both pricing checks, CSS architecture, static performance, changed-JavaScript syntax and whitespace checks pass; all 14 SEO/GEO and six canonical regression tests pass. Execute the shared navigation for all 17 resource routes to verify the approved CTA and unchanged destinations. Regenerate `docs/ASSET_AUDIT.md`; its content remains unchanged and current. Canonical static checks pass for 32 sitemap URLs and 35 public pages; HTTP verification and Playwright quality stop at sandbox `listen EPERM`. No browser pass, commit, push or deployment is claimed.

## 3.1.9 英文合规措辞与三语 FAQ 一致性复查 — 2026-11-05

- Review all five English core pages, shared navigation/runtime copy, metadata and structured data for unsupported absolute claims, certifications, customer counts and uptime figures. The public inventory contains no English secondary pages; no further wording corrections are needed. All six `needs-founder-evidence` entries remain unchanged.
- Independently parse all 15 en/zh/ar core pages: all 48 visible FAQ/FAQPage pairs match verbatim, and the eight questions and answers follow the same translated source order and meaning in each language. The other nine core pages have neither visible FAQs nor FAQPage data. Both discovery summaries remain consistent with the shared FAQ; the full direct answers and product definition match their source exactly. No public FAQs were added or rewritten.
- Bump the package and lockfile versions to 3.1.9 and regenerate discovery review markers from the package source. Preserve 3.1.1 commercial wording, production/contact/app/docs links, Matomo site ID 4, GSC verification, legal/privacy text, 3.1.7 secondary FAQ extraction and 3.1.8 Arabic RTL arrows and product definition. Competitor-proposal content is untouched.
- Verification: generation drift, asset audit, facts, headers, SEO/GEO, CTA, both pricing checks, CSS architecture, static performance and whitespace checks pass; all 14 SEO/GEO and six canonical regression tests pass. Canonical static checks pass for 32 sitemap URLs and 35 public pages; HTTP verification stops at sandbox `listen EPERM`. Regenerated `docs/ASSET_AUDIT.md` is unchanged and current. All 35 public HTML files and the facts registry remain byte-identical to HEAD. Playwright was not run because public page output is unchanged. No commit, push or deployment was performed.

## 3.1.8 llms 与结构化数据同步、阿拉伯语复查 — 2026-11-05

- Generate the full AI-discovery product definition from the shared FAQ source, removing the stale AI Communication Platform description. Align the SEO assertion with the current definition and generate both discovery review markers from the package version and an explicit review date. Both discovery files retain all 15 core canonical URLs and the existing evidence boundaries.
- Audit Organization, WebSite, WebPage, BreadcrumbList, FAQPage and SoftwareApplication data across all 15 en/zh/ar core pages. The 78 schema nodes, language values and 48 visible FAQ/schema pairs are consistent; no JSON-LD changes are needed.
- Correct the Arabic workflow's text arrows through `js/i18n.js` and regenerate the feature page. Check Arabic language/direction, untranslated prose, punctuation and unsupported absolute claims; no further wording changes are needed. Preserve the 3.1.7 secondary FAQ extraction behavior and all six pending founder-evidence entries.
- Bump package, lockfile and discovery markers to 3.1.8. Preserve 3.1.1 commercial wording, canonical/contact/app/docs links, exact Matomo site ID 4 snippets, GSC verification and legal/privacy text. Competitor-proposal content is untouched.
- Verification: generation drift, asset audit, facts, headers, SEO/GEO, CTA, both pricing checks, CSS architecture, static performance, changed-JavaScript syntax and whitespace checks pass; all 14 SEO/GEO and six canonical regression tests pass. Regenerated `docs/ASSET_AUDIT.md` is unchanged and current. Independent HTML parsing verifies all core FAQ pairs; comparison with HEAD confirms that only the Arabic arrows changed across the 35 public HTML pages. Canonical static checks pass; HTTP verification and Playwright quality stop at sandbox `listen EPERM`, so no browser/visual pass is claimed. No commit, push or deployment was performed.

## 3.1.7 中文资源 FAQ 对齐与合规措辞二次复查 — 2026-11-05

- Audit all 17 Chinese-only comparison, scenario and blog resources and the in-repo security/evidence wording. The existing 28 resource and 48 core FAQ pairs match visible text verbatim; no public FAQs were added. Independent HTML parsing verifies 798 internal links, including 225 fragment targets, with no broken destinations.
- Fix resource FAQ extraction so surrounding articles cannot hide nested FAQ items and comments/scripts cannot create phantom questions. Reject duplicate questions, empty or incomplete items and unsupported extra paragraphs; preserve inline text and line-break separation. Extend regression checks for missing, extra, reordered and malformed Question/Answer data.
- Soften two deterministic outcome statements in the capacity-planning and dependency-governance articles through the shared generator source. Recheck en/zh/ar navigation/footer labels, CTA destinations, canonical/hreflang pairs and Arabic lang/dir; no core-page corrections were needed.
- Bump package, lockfile and discovery markers to 3.1.7. Preserve 3.1.1 commercial wording, all six pending founder-evidence entries, production/contact/app/docs links, Matomo site ID 4, GSC tags and legal/privacy text. Competitor-proposal content is untouched.
- Verification: generation drift, asset audit, facts, headers, SEO/GEO, CTA, both pricing checks, CSS architecture, changed-JavaScript syntax and whitespace checks pass; all 14 SEO/GEO and six canonical regression tests pass. Regenerated `docs/ASSET_AUDIT.md` is unchanged and current. Canonical static checks pass; HTTP verification and Playwright quality stop at sandbox `listen EPERM`. No commit, push or deployment was performed.

## 3.1.6 三语一致性与 FAQ 对齐、合规措辞复查 — 2026-11-05

- Audit all 15 en/zh/ar core pages and 17 Chinese-only comparison, scenario and blog resources. All 48 core and 28 comparison FAQ pairs already match visible text and FAQPage data; canonical/hreflang pairs and Arabic language/direction are consistent. Security content is within the core pages; documentation links point to the external docs site.
- Translate the remaining Chinese feature label `AI CRM`; align English/Arabic feature and pricing metadata with the Chinese sales-confirmation boundary. Soften one unconditional outcome statement in the upgrade article through the generator source.
- Preserve 3.1.1 CTAs, plan limits and sales confirmation, absence of schema offers, all founder-evidence entries, production/contact/app/docs URLs, Matomo site ID 4, GSC verification and legal/privacy text. Bump package, lockfile and discovery review markers to 3.1.6.
- Verification: generation drift, assets, facts, headers, SEO/GEO, CTA, both pricing checks, CSS architecture and whitespace checks pass, along with 13 SEO/GEO and 6 canonical regression tests. Independent HTML parsing confirms FAQ parity and reciprocal alternates; all 35 public pages retain their links, GSC tags and exact Matomo block. Bodies differ only in the two reviewed text fixes; schema differs only in the four reviewed descriptions.
- Canonical static checks pass; canonical HTTP verification and the additional Playwright quality run are blocked by sandbox `listen EPERM`. No commit, push or deployment was performed.

## 3.1.5 — 2026-11-04

- Change Matomo site ID from `1` to `4` on all pages.

## 3.1.4 — 2026-11-04

### 全站接入 Matomo 统计代码

- Add the supplied Matomo snippet verbatim immediately before `</head>` through the shared generator, exactly once in every published HTML page, including all locales, sitemap resources and 403/404/405 pages.
- Use `https://tongji.atlasmesh.io/`, tracker endpoint `collect`, script `s.js` and site ID `1`. Keep package, lockfile and discovery review versions at 3.1.4.
- Remove the legacy Matomo loader from the download template to prevent duplicate tracking in all three locales.

### Verification

- Asset, facts, headers, generation-drift and SEO/GEO checks pass. All 35 public pages contain the exact snippet once at the end of the head; unrelated HTML, GSC verification tags, 48 core + 28 comparison FAQ/schema pairs and all six pending founder-evidence entries are preserved. Legal/privacy text is unchanged.
- Canonical regression tests and static checks pass for all 32 sitemap URLs and 35 public pages. The HTTP phase is blocked by the sandbox's `listen EPERM` restriction on local ports.

## 3.1.3 — 2026-11-01

### Contact details

- Move all sales/hello/legal/developers mail links to @aliao.ai and point the web app and docs links to https://app.aliao.ai/ and https://docs.aliao.ai; only the Worker legacy-host redirect and its tests still mention aliao.site.

## 3.1.2 — 2026-11-01

### Production domain

- Switch the canonical origin from the never-live aliao.site to https://www.aliao.ai across canonical, hreflang (incl. x-default), og:url, social image URLs, JSON-LD, sitemap, robots Sitemap line, llms.txt/llms-full.txt and SEO/canonical checks.
- Worker: apex aliao.ai, legacy aliao.site hosts and any http request now 301 in a single hop to https://www.aliao.ai, preserving the clean path (.html stripped) and query.
- Add a second Google site verification meta tag to the en/zh/ar homepages.

## 3.1.1 — 2026-11-01

### Core copy, FAQ and multilingual access

- Recast residual native-MCP, messaging, community, deployment and service wording as evaluation topics requiring sales confirmation. Replace unlimited-message/member claims with limits to confirm in pricing cards, shared FAQs, both discovery summaries and the two corresponding fact records; existing numeric allowances and evidence statuses are unchanged.
- Replace free-start and sign-in wording with product exploration and app access. Header, mobile and plan CTAs now lead to the localized Apps page; developer mail links request documentation or discuss access. Generate all 15 core pages from shared sources, with matching English, Chinese and Arabic wording and destinations.
- Remove the unconfirmed numeric Starter Offer from every SoftwareApplication node and stop repeating a $0 offer in AI discovery summaries. The visible price table retains its sales-confirmation notice. Point both plan fact records to their complete visible FAQ statements; no ratings, reviews or new evidence claims were added.
- Keep 48 core and 28 comparison FAQ/schema pairs in the same order. Add a sales-confirmation boundary to plan answers and checks against duplicate titles/descriptions, unconfirmed schema prices/reviews, native-MCP and unlimited-allowance claims.
- Bump package/lockfile and discovery review versions to 3.1.1; add `docs/VALIDATION_3.1.1.md` and regenerate the asset audit after file changes.

### Verification

- Required generation, facts, SEO/GEO, CTA, pricing and pricing-structure checks pass; all 12 static regression groups pass. Independent HTML parsing confirms FAQ text/order and localized primary CTA labels/targets. CSS architecture, static performance, JavaScript syntax and whitespace checks pass.
- Re-applied on top of 3.1.0: brand-first metadata, verification tags, publishing exclusions, Worker redirects and extensionless canonical URLs/internal links are preserved. The full Quality workflow, including Playwright quality, was reproduced outside the sandbox before push.

## 3.1.0 — 2026-11-01

### Canonical URL unification

- Generate extensionless canonical, hreflang (including x-default), Open Graph, structured-data, sitemap, AI discovery and internal navigation URLs. Keep directory indexes at `/zh/`, `/ar/`, `/blog/`, `/cases/` and `/compare/`, and the homepage at `https://aliao.site/`. Runtime navigation and error-page links follow the same rule.
- Keep `pricing.html`, the current full multilingual-family pricing source, served directly at `/pricing`. Remove `pricing/index.html`, which contained only a noindex meta-refresh/JavaScript redirect to `/pricing.html#enterprise-contact`; it had no pricing content and conflicted with the file route. The generator removes this obsolete stub and checks against its reintroduction.
- Add Worker 301 redirects for `.html`, `/index.html` and nested `/index.html` requests before the asset binding, preserving query strings. HTTP/www requests still redirect to `https://aliao.site`, combining HTML normalization in the same hop. Explicitly configure `assets.html_handling` as `auto-trailing-slash`.
- Share extensionless file/directory resolution between the local preview and the new `check:canonical` CI gate. Check every sitemap URL for a direct 200 and matching self-canonical, plus public-page metadata, schema, internal links and AI discovery links. Test the actual Worker source, query preservation, asset pass-through and runtime resource navigation without requiring sockets.
- Update SEO, CTA, pricing, header and Playwright route checks. Generate HTML revalidation header rules for the final URLs and have the header audit respect publication exclusions. Regenerate the external asset inventory.
- Preserve prices, plan allowances, CTA wording, commercial claims and the complete public-facts registry. Set package/lockfile and discovery review versions to 3.1.0.

### Verification

- Generation/drift, SEO/GEO, 12 SEO regression groups, six canonical/Worker regression groups, CTA, pricing, CSS architecture, JavaScript syntax, facts, headers, performance and asset checks pass. All 48 core and 28 comparison FAQ/schema pairs match.
- Static canonical checks cover all 32 sitemap URLs and 35 public HTML pages. The HTTP phase of `check:canonical` stops at `listen EPERM` because the sandbox denies local ports; the same 32 routes pass through the actual Worker with the preview asset resolver in the socket-free tests. Playwright was not run, as requested; no live HTTP or browser pass is claimed.
- The asset-audit freshness comparison against HEAD reports the expected pending inventory changes (80 to 83 source files, 36 to 35 public HTML files); repeated audit generation is stable. The updated report is included for review without committing it.
- All 35 retained public page bodies and their non-URL schema content match the branch baseline after URL normalization. No commit, push, checkout, stash or deployment was performed.

## 3.0.10 — 2026-11-01

### Search metadata, verification and asset routing

- Make all 32 generated English, Chinese and Arabic page titles brand-first, preserving topic keywords. Start descriptions with Aliao AI, keep Chinese descriptions within 60–80 characters and English/Arabic within 140–160, and synchronize Open Graph/Twitter copy. Extend SEO checks and regression coverage for these rules.
- Generate the Google Search Console verification meta tag on `/`, `/zh/` and `/ar/`. Add the exact single-line IndexNow key file at the root; preserve the canonical sitemap declaration in `robots.txt`.
- Exclude legacy `pricingd.html`, `sites`, agent instruction files, root Markdown and ZIP archives from static publishing, alongside the existing `.openai` and `arc-token` exclusions. Keep `imges`, `_headers` and AI discovery files available. Extend the asset audit to guard public assets, verify the IndexNow key and reject public page links to excluded files.
- Redirect requests using HTTP or `www.aliao.site` to `https://aliao.site` with status 301, preserving pathname and query. Enable `assets.run_worker_first`; all other requests pass directly to the assets binding.
- Set package/lockfile and discovery review versions to 3.0.10. Prices, plans, CTA wording, visible page content, canonical URLs, URL forms and the public-facts registry remain unchanged.

### Verification

- Generation and drift checks, all six required SEO/CTA/pricing/CSS scripts, JavaScript syntax, public facts, static performance budgets, asset audit, header checks and whitespace checks pass. All 12 static SEO regression groups pass, including brand-first mutations with synchronized social metadata.
- Confirm 48 core and 28 comparison FAQ/schema pairs still match. Compare all 32 generated page bodies and canonical/hreflang links with HEAD; visible content and non-metadata schema remain unchanged. The asset audit checks 36 public HTML files with no excluded links and retains the required public resources.
- Exercise five redirect cases and three exact asset pass-through cases without binding a port. Playwright quality and visual tests are skipped as requested because port 4175 cannot bind in the sandbox. No commit, push, stash, checkout or deployment was performed.

## 3.0.9 — 2026-10-31

### Public copy, localization and resource schema

- Recast residual delivery-experience, audit-capability and SLA wording in blog/scenario/comparison bodies as evaluation requirements requiring sales confirmation. Clarified the same evidence boundary in `llms-full.txt`; registered facts and plan allowances are unchanged.
- Generate Article headlines from the visible H1 on 14 resource detail pages and BreadcrumbList data from visible navigation on all 17 resources. Removed duplicate index breadcrumbs, aligned detail-page Open Graph types and gave six comparison pages distinct descriptions. No author, publication date or customer evidence was invented.
- Preserve 48 core and 28 comparison FAQ/schema pairs; handle both existing FAQ layouts on blog/case resources if present, rejecting incomplete items. No new public FAQs were added.
- Correct Chinese spacing across inline emphasis and localize demonstration language names. Generate the correct current-language label in Chinese and Arabic before browser scripts run; retain matching page structures and CTA destinations.
- Set package/lockfile and discovery review versions to 3.0.9; add `docs/VALIDATION_3.0.9.md` and regenerate the asset audit.

### Verification

- Generation, public-facts, SEO/GEO and 11 static regression test groups pass. Independent HTML parsing confirms all 14 Article headlines and 17 breadcrumbs match visible content; local breadcrumb targets exist. CTA, pricing, CSS architecture, performance, JavaScript syntax and whitespace checks pass.
- Playwright quality stopped at preview-server startup with `listen EPERM 127.0.0.1:4175`; browser and visual results are not claimed. CSS, inline styles, screenshot baselines, dependencies and deployment configuration are unchanged. No commit, push, deployment or screenshot-baseline update was performed.

## 3.0.8 — 2026-10-31

### Public wording and secondary pages

- Reviewed all 32 indexable pages, auxiliary pages, shared contact/download UI and both AI discovery files. Recast old customer stories as illustrative evaluation scenarios; removed unsupported performance percentages, delivery schedules, release/signature claims, contact response promises and placeholder contact details. Integration, certification, performance and service scope now require sales confirmation.
- Added generated English, Chinese and Arabic download pages from one source template, retaining the existing layout and styles. Localized download links and language switches stay within the relevant page family. About/Contact remain the existing mailbox links; no new company facts or pages were invented.
- Unified metadata for 17 Chinese-only blog, scenario and comparison resources. Their hreflang links only advertise existing Chinese routes. Replaced unsupported CaseStudy metadata with WebPage metadata, and derive comparison FAQPage data from the four visible answers on each of seven pages.
- Kept eight shared core FAQ items per language. Removed unnecessary Chinese/Latin spacing while preserving AI 智能体, and translated Arabic generic acronyms and interface labels. Updated AI discovery review markers and download/resource descriptions.
- Set package and lockfile versions to 3.0.8. Regenerated the sitemap with the two new localized download routes and actual changed-page dates; added `docs/VALIDATION_3.0.8.md`.

### Verification

- All five requested generation, facts and SEO/GEO commands pass, including nine static regression test groups. Coverage includes 32 metadata sets, 48 core FAQ pairs and 28 comparison FAQ pairs, matching multilingual structure/CTA targets, missing translations and known unsupported claims. All local link/asset targets across those 32 pages resolve to repository files.
- CTA, pricing, CSS architecture, static performance, changed-JavaScript syntax and whitespace checks pass. Public facts remain at 13 claims with six pending evidence; dependencies are unchanged.
- Playwright quality stopped before browser tests at `listen EPERM 127.0.0.1:4175`. No browser or visual result is claimed. CSS, screenshot baselines and deployment configuration are unchanged; no commit, push, deployment or baseline-update command was run.

## 3.0.7 — 2026-10-31

### SEO metadata and AI discovery consistency

- Unified each core page's search, Open Graph and Twitter title/description through the language generator. Shortened the English Features title and Home/FAQ descriptions; all 12 localized routes now fit the 60/160 character budgets while retaining procurement confirmation wording.
- Expanded the SEO/GEO gate to reject missing, empty or duplicate metadata, inconsistent social copy, invalid card/image fields, wrong locale/direction, canonical/hreflang targets and locale alternates. Schema checks cover reviewed fields, identity/reference URLs, breadcrumbs, visible Starter offers and sales confirmation boundaries.
- Checked both AI discovery summaries against the public-facts registry independently of the shared FAQ block. Clarified Growth scope and sales confirmation in the short summary, added all localized core-page links, and guarded plan allowances, pending channel boundaries and known unsupported claims across the core pages and discovery files.
- Set package/lockfile and discovery review versions to 3.0.7. Added static mutation tests and `docs/VALIDATION_3.0.7.md`; the 13 facts and six pending evidence statuses are unchanged.

### Verification

- SEO/GEO, public facts, generation drift, four JavaScript syntax checks and whitespace checks pass. Six static test groups cover valid metadata and invalid metadata, schema, facts and claim mutations, including numeric allowance drift with thousands separators.
- All 48 visible/schema FAQ pairs match; the eight full-discovery answers still match their shared source. All 12 body blocks excluding JSON-LD and every FAQPage node are unchanged from `99d12cc`; CSS and layout are unchanged.
- Playwright was skipped as authorized due to the known sandbox preview-port `EPERM` limitation. No browser or production result is claimed, and no commit, push or deployment was performed.

## 3.0.6 — 2026-10-31

### Localized terminology and public wording

- Replaced generic AI Agent navigation and platform labels with AI 智能体 in Chinese and وكيل/وكلاء الذكاء الاصطناعي in Arabic. Localized both search-keyword inventories through the shared translation catalogue and generator, preserving Agent Studio, brands and technical identifiers.
- Removed the AI Agent and keyword exemptions from the localization guard. The generator validates translated strings with the same rules; static and runtime translation now cover keyword metadata and image alt text. The schema platform exception is limited to the existing `Web, iOS, Android` value.
- Replaced universal capability and simplicity promises with product-scope wording. Added sales confirmation for unregistered messaging, AI, knowledge, translation, shared-data and workflow details; retained registered plan allowances and the existing confirmation boundaries for channels, certification evidence and service terms.
- Preserved all eight shared FAQ items per language and their FAQPage JSON-LD. Static checks now also reject empty/untranslated answers, duplicate questions and invalid Question/Answer types; reviewed the complete Arabic question/answer set.
- Set package and lockfile versions to 3.0.6, updated both AI discovery review markers and added `docs/VALIDATION_3.0.6.md`.

### Verification

- SEO/GEO, public facts, generation drift, headers, static performance, CTA, Pricing, CSS architecture, changed-JavaScript syntax and whitespace checks pass. Both 466-entry translation catalogues pass; terminology/spacing fixtures reject 32 invalid cases and accept 17 valid cases.
- All 48 visible/schema FAQ pairs match verbatim, and the eight English AI discovery answers match the shared source. Across all 12 core pages, HTML structure and attributes are unchanged except localized keyword content; JSON-LD and visible FAQ remain unchanged from `f02d848`.
- Playwright quality and visual suites were skipped as authorized because the sandbox's preview-port `EPERM` limitation is already known; no new browser result is claimed. CSS, visual baselines, facts evidence/statuses and deployment configuration are unchanged. No commit, push or deployment was performed.

## 3.0.5 — 2026-10-31

### Localized spacing and shared FAQ answers

- Removed leftover spaces from seven Chinese translation entries, including 网页端 and 服务等级协议, and corrected Chinese sentence joining in the structured offer description. Regenerated all 12 core routes through `scripts/generate-language-pages.mjs`; only Chinese HTML bytes changed. Arabic spacing and terminology checks pass without copy changes.
- Added lightweight prose, accessibility-text, metadata and JSON-LD checks for Chinese word spacing, repeated spaces, Arabic punctuation spacing and untranslated generic agent/webhook/SLA/plan terms to the existing SEO gate. Product names and technical platform identifiers retain their intentional spelling and spacing.
- Made the eight direct answers in `llms-full.txt` use the same `faqItems` source as the pages and FAQPage JSON-LD, with generation-drift checking. Aligned the short AI summary's model-routing and human-approval confirmation wording. Static SEO checks now verify all 48 visible/schema FAQ pairs and the eight AI discovery answers.
- Confirmed that `/download.html` is a shared Chinese legacy page; localized download routes do not exist, and download/blog/case/comparison pages are outside the language generator. No new routes or metadata changes were introduced. Set package and lockfile versions to 3.0.5; see `docs/VALIDATION_3.0.5.md` for scope and existing legacy-copy limitations.

### Verification

- Generation drift, facts, headers, performance, asset audit, SEO/GEO, Pricing/CTA, CSS architecture, JavaScript syntax and whitespace checks pass. Asset audit records 73 source files, four external domains and four references; budgets are unchanged.
- Twelve negative spacing/terminology fixtures are rejected and six valid examples pass. All 12 core pages match 3.0.4 after whitespace removal; canonical, hreflang, OG and other meta/link attributes are unchanged. No new public business claims were introduced.
- Quality discovers 42 tests, but execution stops at preview-server startup with `listen EPERM` on `127.0.0.1:4175`. No browser pass is claimed; visual tests and `test:visual:update` were not run.
- CSS, public-facts evidence/statuses and deployment configuration remain unchanged. An external commit advanced HEAD from `6f6f7a3` to `b92a669` with four Linux baseline updates during this task; those updates were preserved, with no additional baseline changes. No commit, push, deployment or baseline-update command was performed by this task.

## 3.0.4 — 2026-10-31

### Public claims, procurement FAQ and localization

- Reviewed all 12 English, Chinese and Arabic core pages, JSON-LD and both AI discovery files against the public-facts registry. Replaced universal integration, secure end-to-end automation, complete observability, SDK and real-time synchronization assertions with documented scope or implementation confirmation. Replaced the HubSpot example with a generic CRM example, labelled the agent canvas as illustrative, and removed the unsupported +34.8% prediction.
- Kept registered deployment options, extension surfaces and Starter/Growth allowances. Retained existing displayed prices, replaced the inconsistent “Save 20%” claim with annual-term confirmation, and made Enterprise identity, audit and data-residency items requirements for evaluation. Removed unsupported encryption, identity-management and default model-training assertions from `llms-full.txt`.
- Expanded the shared FAQ from six to eight questions with registered plan contents and the evidence limits of demonstrations; updated the browser FAQ assertion to expect eight. All 48 rendered question/answer pairs across the six home/FAQ routes match FAQPage JSON-LD verbatim.
- Aligned localized plan names, translated generic labels and accessible navigation text, and preserved Agent Studio and AI Agent product names. Updated FAQ titles/descriptions and relevant Features/Pricing metadata; localized the software alternate name and clarified the offer's integration boundary.
- Added idempotent English copy revisions to the generator pipeline in `scripts/lib/public-copy.mjs`; all HTML changes were emitted by `scripts/generate-language-pages.mjs`. Set package and lockfile versions to 3.0.4; see `docs/VALIDATION_3.0.4.md`.

### Verification

- Generation drift, facts, headers, performance, asset audit, SEO/GEO, Pricing/CTA, CSS architecture, JavaScript syntax and whitespace checks pass. Asset audit reports 72 source files, four external domains and four references; performance budgets are unchanged.
- Static HTML parsing confirms eight aligned FAQ items per locale, exact visible-text/schema equality, valid nesting, language/direction, and no untranslated prose in Chinese or Arabic after excluding product names, protocol/platform identifiers, language choices and illustrative initials/URLs.
- Quality discovers 42 tests, but execution stops when the preview listener receives `listen EPERM` on `127.0.0.1:4175`; no browser pass is claimed. Visual tests and `test:visual:update` were not run.
- CSS, registry evidence/statuses, visual baselines and deployment configuration remain unchanged. No commit, push or deployment was performed.

## 3.0.3 — 2026-10-31

### Terminology, confirmation wording and FAQ consistency

- Standardized generic agent references as 智能体 on Chinese home/Features/FAQ pages, preserving product and navigation names such as Agent Studio and AI Agent. Corrected the remaining generic English Agent in Arabic Features copy.
- Moved the Features agent-capability block into the shared generator template and replaced universal system support with sales confirmation. Pricing no longer asserts popularity, unlimited Enterprise AI or a dedicated success team; Enterprise scope, channel integrations, certification evidence, availability, SLA and support terms require sales confirmation. Published Starter/Growth allowances and the public-facts registry are unchanged.
- Updated deployment, data-control and integration answers only in shared `faqItems` and `js/i18n.js`; regenerated all 12 core pages. Added six quality cases comparing the displayed FAQ questions and answers with FAQPage JSON-LD verbatim.
- Corrected the 3.0.2 browser record using the user-provided outside-sandbox results. Set package and lockfile versions to 3.0.3 and recorded this iteration in `docs/VALIDATION_3.0.3.md`.

### Verification

- Generation drift, facts, headers, performance, asset audit, SEO/GEO, CTA, Pricing, CSS architecture, changed-JavaScript syntax and whitespace checks pass. Static parsing confirms 36 FAQ pairs match schema exactly; metadata, language/direction and non-FAQ JSON-LD are unchanged across 12 routes.
- Quality discovers 42 tests, including six new FAQ cases. Both quality and visual suites stop at preview-server startup with `listen EPERM` on `127.0.0.1:4175`; no 3.0.3 browser result is claimed.
- CSS, registry evidence/statuses, deployment configuration and visual baselines are unchanged. No commit, push, deployment, production preflight parameter or visual-baseline update was performed.

## 3.0.2 — 2026-10-31

### Localized demonstrations and public wording

- Completed Chinese and UAE Arabic homepage demonstration labels, conversations, customer context, lifecycle workflows and agent test copy in `js/i18n.js`, the translation source shared by the runtime and static generator. Regenerated both localized homepages while preserving brands and technical terms.
- Replaced internal founder-evidence wording in `llms.txt` and `llms-full.txt` with public confirmation and sales guidance. The public-facts registry and its `needs-founder-evidence` statuses are unchanged.
- Set package and lockfile versions to 3.0.2. SEO metadata, FAQ text/schema, CSS and visual baselines are unchanged.

### Verification

- Generation, facts, headers, performance, SEO/GEO, CTA, Pricing, CSS architecture, JavaScript syntax and whitespace checks pass. All 12 core routes retain their metadata and JSON-LD; 36 visible FAQ pairs match schema verbatim.
- The original sandbox attempt stopped both browser suites at preview-server startup with `EPERM` on `127.0.0.1:4175`. The user subsequently supplied the actual 3.0.2 outside-sandbox results: `test:quality` passed **36/36**.
- `test:visual` failed all four cases: homepage desktop **264658px**; pricing desktop full page **3235 vs 3175** in height / **157567px**; FAQ mobile navigation **13071px**; Arabic mobile RTL **50580px**. These match `64bb97f` and represent existing baseline drift, pending the owner's decision on updating baselines. See `docs/VALIDATION_3.0.2.md`.
- No commit, push, deployment or visual-baseline update was performed.

## 3.0.1 — 2026-10-30

### Channel claims and evidence boundaries

- Replaced the homepage channel badges and campaign channel labels with native messaging, integration surfaces and neutral workflow examples. Homepage and Features copy now require sales confirmation of specific channel availability and integration status.
- Updated the channel answer only in the shared `faqItems` source and its translation catalogue, then regenerated English, Simplified Chinese and UAE Arabic pages. Visible FAQ answers and FAQPage JSON-LD remain identical.
- Reworded all six pending channel facts as confirmation requirements, retained `needs-founder-evidence`, and aligned consuming page paths and both AI discovery files with that boundary.
- Set package and lockfile versions to 3.0.1. Metadata, production domain, pricing, deployment options, CSS, runtime behaviour, deployment configuration, asset exclusions and visual baselines are unchanged.

### Verification

- Generation is deterministic; facts, SEO/GEO, CTA, Pricing, CSS architecture, performance, headers, changed-JavaScript syntax and whitespace checks pass.
- HTML/JSON parsing confirms all 36 visible FAQ question/answer pairs match schema exactly, with one FAQPage per homepage/FAQ page, none on Features/Pricing, and correct `en`, `zh-CN` and `ar-AE` languages across the 12 core routes.
- Quality and visual suites cannot start because the local preview listener receives `EPERM` on `127.0.0.1:4175`. Browser review remains outstanding; no baseline was changed. See `docs/VALIDATION_3.0.1.md`.
- Work remains uncommitted on `upgrade/3.0-investor-grade`; no push or deployment was performed.

## 3.0.0 (in progress) — 2026-10-09

### Investor-grade UI polish

- Preserved readable heading text across responsive `<br>` breaks in English, Simplified Chinese and UAE Arabic, and added a repository-wide production-HTML guard against joined words.
- Rebuilt the homepage capability area as a compact three/two/one-column card grid, removing the hidden visual column that left the AI Messaging card mostly blank.
- Tightened product, deployment, governance and final-CTA spacing with existing v7 tokens; added restrained card hover feedback, mobile heading sizing, 44px touch targets and linked-arrow mirroring in RTL.
- Moved the homepage capability grid into `scripts/lib/core-components.mjs` so all three static locales share one generated component source.
- Added browser assertions for 390px overflow, touch targets, visible focus, reduced motion and Arabic arrow direction without changing quality or performance budgets.

### Architecture cleanup and facts governance

- Centralized canonical URLs, `hreflang`, Open Graph locales, localized metadata and JSON-LD inputs in one generator page model; visible FAQ lists and FAQ schema now share `faqItems`. Generated core-page bytes remain unchanged.
- Added `data/public-facts.json` and `npm run check:facts`; the pre-deploy flow now verifies evidence files, claim keywords and consuming page paths. Channel labels are explicitly pending founder evidence.
- Replaced undeclared Space Grotesk references in download, blog, cases and comparison modules with the existing Geist token stack, retaining type size, weight and line height.
- Removed dead comparison selectors, 13 unconsumed compatibility aliases and four unreferenced screenshot SVGs after repository-wide reference checks.
- Documented the 2.x to 3.0 architecture and release checklist. Deployment configuration and visual baselines remain managed by their respective owners.

### Verification

- Generation, SEO/GEO, CTA, Pricing, CSS architecture, performance, headers, asset audit, JavaScript syntax and whitespace checks pass locally.
- `test:quality` and `test:visual` could not start because this sandbox rejects the Playwright server listener on `127.0.0.1:4175` with `EPERM`; visual baselines were not changed.

## 2.9.0 (in progress) — 2026-10-08

### Self-hosted fonts

- Replaced Google Fonts with self-hosted variable WOFF2 files in `fonts/` (Geist, Geist Mono, Noto Sans SC, Noto Sans Arabic) from the official Fontsource packages, with OFL licences, versions and SHA-256 hashes recorded in `fonts/README.md`.
- Removed every `fonts.googleapis.com` / `fonts.gstatic.com` reference (page `<link>`s, preconnects and the `css/subpages.css` import); external asset domains dropped from 7 to 5. Pages no longer send visitors' connection metadata to Google for fonts.
- Kept family names, fallback stacks and weight ranges (400-700, Mono 400-500) so typography is unchanged; the four visual baselines pass without being updated. Fonts are split by `unicode-range`, so a Chinese page downloads only the subsets it uses.
- Added a 30-day `Cache-Control` rule for `/fonts/*` and included `fonts/` in the header check. Preloaded the Latin Geist face.
- Not changed: the unresolved Space Grotesk references, and analytics scripts (Baidu, Matomo), which remain third-party.

## 2.8.0 — 2026-10-08

### Production response headers

- Added a root `_headers` file: `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin` on all responses, revalidating `Cache-Control` for HTML and index routes, and a one-hour cache with stale-while-revalidate for unversioned `/css/`, `/js/` and `/assets/` files.
- `npm run test:headers` now validates 43 HTML routes and 26 static assets instead of warning, and was confirmed to fail when the policy is broken. It ignores git-ignored build output (`dist/`, `__MACOSX/`).
- **Security:** the Worker's assets directory is the repository root, so `.git`, `src/`, `wrangler.jsonc`, `package.json` and other internal files were being published as public static assets. Added `.assetsignore` to exclude them, and `test:headers` now fails if the root is used as the assets directory without excluding `.git`, `node_modules`, `src` and `wrangler.jsonc`.
- Verified on the Cloudflare deployment before this fix: the new headers are applied by the assets layer. Not yet verified against a deployed Cloudflare response: check `HEAD`/`GET` on a staging URL before production rollout.

## 2.7.0 (in progress) — 2026-10-08

### Continuous integration

- Added a GitHub Actions quality workflow for pushes and pull requests covering clean dependency installation, the pinned Playwright Chromium runtime, generated-page drift, JavaScript syntax, SEO/GEO, CTA, Pricing, CSS architecture, performance, accessibility, route, keyboard and visual gates.
- Added failed visual-test artifact upload for `test-results` so screenshot differences, traces and diagnostics remain reviewable.
- Added deterministic external-asset audit freshness verification to CI.
- Made visual baselines platform-specific and added a manual `Visual baselines` workflow that generates Linux baselines as a reviewable artifact; the Quality workflow skips the visual step with a warning until they are committed.

### Asset resilience audit

- Added `npm run audit:assets` to scan repository HTML, CSS and JavaScript for remote fonts and third-party-loaded assets.
- Added `docs/ASSET_AUDIT.md` with domain, referencing-file and purpose inventories plus privacy-conscious self-hosting and fallback recommendations.
- Kept this work package architecture-only: no page copy or visual output changed.

### Cache and response headers

- Added `npm run test:headers` and its CI gate to validate declared production HTML caching, static-asset caching, `X-Content-Type-Options` and `Referrer-Policy` without using the local preview server as production evidence.
- Added `docs/HEADER_POLICY_DRAFT.md` with a hosting-neutral, review-only proposal. The current undeclared production policy is reported as a warning rather than a failure, so production behaviour is unchanged.

### Font resilience

- Added `docs/FONT_STRATEGY.md` with the actual Google Fonts families and requested weights, current system fallbacks, `font-display` guidance, privacy impact, licence checklist and staged self-hosting steps.
- Recorded the unresolved Space Grotesk CSS references and non-requested intermediate/heavy weights for a later visual-change review.
- Downloaded no font files and changed no typography: current Google Fonts URLs already use `display=swap`, and all named CSS families have a generic fallback.

### Verification

- Generation, SEO/GEO, CTA, Pricing, CSS architecture and performance gates pass locally; `test:headers` exits successfully with the expected undeclared-policy warning.
- JavaScript syntax and whitespace checks pass, and the generated asset report is reproducible without a working-tree diff.
- The pinned Playwright packages and Chromium runtime were verified locally, but this workspace sandbox rejects the test server's `127.0.0.1:4175` listener with `EPERM`; CI remains the executable gate for the quality and visual suites, and no visual baseline was updated.

### Remaining

- Review and adopt the proposed response headers in the selected production deployment layer; until then `test:headers` intentionally reports the policy as undeclared.
- Implement the reviewed font/third-party self-hosting changes as a separate visual-change work package with licence artifacts and unchanged-baseline review.

## 2.6.0 — 2026-09-16

### Quality gates

- Added automated route, landmark, heading, duplicate-ID, local-link, asset-response and browser-console checks across all 12 core locale/page combinations.
- Added WCAG 2.2 A/AA audits for the homepage, Features, FAQ, Pricing and UAE Arabic homepage with `@axe-core/playwright`.
- Added keyboard regression coverage for the mobile navigation and skip-link focus path.
- Added explicit per-page, per-bundle and aggregate CSS/JavaScript transfer budgets for the static site.
- Added accessibility, route quality and performance budgets to the pre-deploy pipeline before visual regression.

### Accessibility fixes

- Removed a duplicate `communication` anchor from Features and assigned the Hero a distinct product-overview landmark.
- Marked decorative product mock-ups as inert and hidden from assistive technology so their non-functional controls are not announced as real actions.
- Corrected low-contrast copy, labels, pricing details, footer links and light/dark section context across the core experience.
- Restored the intended light developer-section context and readable product cards on Features.

### Performance

- Added `Content-Length` to the deterministic local server so transfer-size assertions match production semantics.
- Kept the measured core page, CSS and JavaScript payloads within the committed budgets without removing multilingual or SEO/GEO content.

### Verification

- 18 route, accessibility and keyboard tests pass.
- Four desktop, mobile and RTL visual baselines remain within the approved threshold.
- All static performance budgets pass, including aggregate CSS and JavaScript limits.
- Browser review confirmed the corrected Features sections without console warnings or errors.

### Next

- Stage 2.7 will move these gates into continuous integration and improve asset/font resilience without changing the established visual language.

## 2.5.0 — 2026-09-16

### Quality

- Added deterministic Chromium visual regression for the desktop homepage, full Pricing page, mobile FAQ navigation and UAE Arabic mobile homepage.
- Pinned the Playwright runtime and fixed viewports, motion, colour scheme, worker count and snapshot paths.
- Added committed image baselines and a local static server with traversal protection and no-cache responses.
- Added the visual suite as the final pre-deploy gate and documented baseline review/update commands.

### Defect found by the new gate

- Fixed a hidden mobile Hero line break that concatenated adjacent words when `<br>` was suppressed, causing the Arabic headline to overflow the viewport.

### Verification

- Four reference screenshots passed twice consecutively without drift.
- The corrected Arabic 390px Hero keeps every line inside the viewport and retains RTL direction.
- Existing template, CSS architecture, SEO/GEO, CTA and Pricing checks remain green.

### Next

- Stage 2.6 will focus on automated accessibility and performance budgets before further visual expansion.

## 2.4.0 — 2026-09-16

### User-visible

- Standardized the public Header, Footer and final CTA across Home, Features, FAQ and Pricing in English, Simplified Chinese and UAE Arabic.
- Added the full product navigation, mobile drawer and language controls to every core route.
- Added a consistent conversion CTA and global footer to FAQ and Pricing without introducing client-side rendering.
- Kept localized Arabic navigation, CTA and footer content in static RTL HTML.

### Architecture

- Added `scripts/lib/core-components.mjs` as the single source for core Header, Footer, CTA, Pricing cards and structured-data builders.
- Updated `scripts/generate-language-pages.mjs` to generate English source components plus Chinese and Arabic static output deterministically.
- Added generated-boundary markers and `--check` mode so manual component drift fails CI and pre-deploy checks.
- Centralized JSON-LD generation, added locale-aware WebPage and Breadcrumb graphs, and restricted FAQ schema to pages with visible FAQ content.
- Expanded deployment gates to include template drift, CSS ownership and SEO/GEO schema validation.

### Verification

- All 12 core language/page combinations pass template freshness and component-contract checks.
- SEO/GEO validates Organization, WebSite, SoftwareApplication, conditional FAQ and Breadcrumb graphs across every core route.
- Desktop, 390px mobile and Arabic RTL navigation/CTA/footer output passed browser review without console errors.

### Next

- Stage 2.5 will add deterministic desktop, mobile and RTL visual-regression baselines for release gating.

## 2.3.0 — 2026-09-16

### User-visible

- Unified the secondary-page header, mobile drawer, footer, floating actions and modal presentation under the current black/white Aliao AI visual system.
- Restored the missing mobile navigation contract on FAQ and Pricing in English, Chinese and Arabic.
- Improved mobile modal density, keyboard focus, Escape closing and background scroll restoration.
- Repaired centered 403/404/405 error-page composition on wide and narrow screens.
- Restored fully designed standalone pricing cards, badges and the enterprise recommendation ribbon.

### Architecture

- Added `css/components/runtime.css` as the single owner of secondary-page reset, navigation, controls, footer, floating actions and modal UI.
- Removed duplicated runtime selectors from `css/subpages.css` and all page-family modules.
- Removed every production reference to `css/style.css` and deleted the retired legacy bundle.
- Moved runtime presentation attributes out of `js/main.js` into semantic component classes.
- Updated the pricing guard to validate the stylesheet that actually renders the page.
- Added versioned stylesheet URLs to prevent mixed old/new CSS after deployment.

### Verification

- Desktop download, blog, cases, comparison, pricing and error pages passed visual review.
- The 390–420px navigation drawer, modal focus/scroll lifecycle and Escape closing passed interaction review.
- UAE Arabic remains static `ar-AE` content with `dir="rtl"` and rendered RTL direction.
- CSS architecture, JavaScript syntax, SEO/GEO, CTA and pricing gates pass.

### Next

- Stage 2.4 will replace duplicated structural markup and JSON-LD blocks with reusable generation templates while preserving static HTML output.

## 2.2.0 — 2026-09-15

### User-visible

- Unified feature, pricing, FAQ, download, blog, case, comparison and error pages with the homepage's neutral black/white AI SaaS visual language.
- Reworked secondary-page heroes, cards, tables, CTA panels and responsive spacing.
- Replaced legacy corporate-blue emphasis with restrained violet/mint accents and neutral controls.
- Aligned shared editorial navigation and brand mark with the homepage.
- Restored a fully visible, keyboard-accessible dark mobile navigation drawer and removed the legacy mobile body offset.
- Preserved English, Simplified Chinese and UAE Arabic core routes, including RTL layout.

### Architecture

- Added `css/tokens.css` as the executable single source of truth for brand colour, typography, spacing, radii, shadows and motion.
- Updated `css/aliao-ai.css` and `css/subpages.css` to consume canonical tokens.
- Extracted 5,454 lines of repeated inline page CSS into owned `css/pages/download.css`, `blog.css`, `cases.css` and `compare.css` modules.
- Removed static inline presentation attributes from secondary pages.
- Added `scripts/check-css-architecture.sh` to prevent embedded page style blocks and token ownership regressions.
- Added explicit CSS ownership and migration rules to `ai_rules.md`.
- Added a staged legacy-CSS retirement plan in `UPGRADE_PLAN.md`.
- Kept compatibility aliases for the controlled migration away from `css/style.css`.

### Verification

- SEO/GEO, CTA and pricing structure checks pass.
- Representative desktop, mobile and Arabic RTL pages render without browser console errors.
- Localized core pages are regenerated from English source pages.

### Known migration work

- Compatibility token aliases remain until the final pre-v7 selector consumers migrate.
