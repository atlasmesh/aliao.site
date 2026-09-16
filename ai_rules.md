# AI Rules — Aliao AI Website

Last updated: 2026-09-16
Scope: `/Users/laok/Documents/GitHub/aliao.site`

## 1. Product and audience

- Aliao AI is **The AI Communication Platform for Modern Teams**.
- It is not presented as a traditional chat application.
- The product combines AI Messaging, AI Agent, Customer Engagement, Private Community, AI CRM, AI Marketing and Team Collaboration.
- Primary audiences are global founders, CTOs, product leaders, customer teams and enterprise decision makers.
- The website must feel like an international AI SaaS product: precise, calm, credible and product-led.
- Never invent customers, certifications, data centres, compliance status, offices or performance claims.

## 2. Language and routes

- English is the default at `/` with language code `en`.
- Simplified Chinese is served from `/zh/` with `lang="zh-CN"`.
- UAE Arabic is served from `/ar/` with `lang="ar-AE"` and `dir="rtl"`.
- Core product, pricing and FAQ pages must remain available in all three languages.
- Localized pages contain static localized HTML; core meaning must not depend on client-side translation.
- Language switching, deep links, canonical URLs and `hreflang` must remain stable.
- Product names and standards such as Aliao AI, API, MCP, Webhook, WhatsApp, Telegram and CRM remain consistent.
- CTA meaning stays aligned: Start Free / 免费开始 / ابدأ مجاناً and Book Demo / 预约演示 / احجز عرضاً توضيحياً.

## 3. Visual system

- `css/tokens.css` is the single source of truth for colour, type, spacing, radius, depth and motion.
- Visual direction: neutral black and white, warm paper surfaces, restrained violet/mint accents, generous whitespace and precise typography.
- Do not reintroduce traditional corporate blue as the primary brand style.
- Do not define page-local token systems or repeat global component styles in inline `<style>` blocks.
- Buttons use 12px radius; cards 18px; large panels 28px unless a documented exception is needed.
- Glow, blur and gradient are hierarchy tools, not decoration. Avoid stacking several effects without purpose.
- Motion must be subtle, use the shared easing curve and respect `prefers-reduced-motion`.
- Heading hierarchy and measure must remain stable across Latin, Chinese and Arabic scripts.

## 4. CSS and component architecture

- `css/tokens.css`: canonical design decisions and compatibility aliases.
- `css/aliao-ai.css`: homepage and shared product components.
- `css/components/runtime.css`: shared reset, header, navigation, controls, footer, floating actions and modal UI.
- `css/subpages.css`: canonical secondary-page content layouts only.
- `css/pages/*.css`: page-family layouts for download, blog, cases and comparison pages.
- `css/style.css` is retired and must not be recreated or referenced.
- `css/page-nav-enhance.css`: scroll progress and quick navigation only.
- `scripts/lib/core-components.mjs`: canonical core Header, Footer, CTA, Pricing cards and JSON-LD builders.
- Prefer changing the source component over adding a stronger selector later.
- Never solve a conflict with an unexplained `!important`.
- Before adding a selector, search existing styles and modify the owning module when possible.
- Shared navigation is owned by `js/shared-header.js`; do not duplicate its HTML across editorial pages.
- Core-page blocks inside `@generated:*` markers are generated; change their builder, then run `node scripts/generate-language-pages.mjs`.
- `node scripts/generate-language-pages.mjs --check` must pass before commit and deployment.
- Visual baselines are owned by `tests/visual/`; update them only after reviewing an intentional UI change.
- `npm run test:visual` is a release gate; a screenshot mismatch is a defect to inspect, not a reason to blindly regenerate snapshots.
- Accessibility and route checks are owned by `tests/quality/`; do not disable an axe rule or route assertion to hide a product defect.
- Performance budgets are owned by `scripts/check-performance.mjs`; budget increases require measured output and a documented product reason.
- Bump the changed stylesheet's version query when a production release changes rendered CSS.

## 5. Responsive and accessibility

- Support desktop, tablet and mobile; use content-driven breakpoints.
- Mobile header remains visible and its menu opens, closes and restores scroll reliably.
- Arabic navigation, copy, lists and directional icons follow RTL; code, URLs, email and technical UI remain LTR where needed.
- Interactive controls need keyboard focus, usable labels and at least 44px touch targets where practical.
- Preserve skip links, semantic headings, table headings and meaningful ARIA labels.
- Honour `prefers-reduced-motion` and never hide essential content behind animation.

## 6. Navigation, CTA and external links

- Homepage logo targets the top of the homepage; secondary-page logos return to `/`.
- External links open with `noopener,noreferrer` when opened in a new tab.
- Current product links:
  - Web demo: `https://app.aliao.site/`
  - Desktop demo: `https://web.jianliao.net`
  - App downloads: `https://app.7688.us/jianliao`
  - Telegram support: `https://t.me/aliaoai`
- Do not add production-only redirects that break local testing.
- Every major page needs one clear primary action and at most one secondary action per CTA group.

## 7. Interaction and modal rules

- Modals close through the close button, overlay click and Escape key.
- Opening a modal locks background scrolling; closing restores it.
- Contact and demo/download flows may differ, but neither may clip on mobile.
- A modal must not expose active background controls above its overlay.
- Do not remove titles, descriptions or actions without an explicit product decision.

## 8. SEO and GEO

- Each indexable page has a unique title, description and canonical URL.
- Localized pages declare `en`, `zh-CN`, `ar-AE` and `x-default` alternates where equivalents exist.
- Visible content, metadata and JSON-LD must describe the same facts and language.
- Keep Organization, WebSite, SoftwareApplication and FAQPage structured data valid where applicable.
- Preserve `robots.txt`, `sitemap.xml`, `llms.txt` and `llms-full.txt`.
- GEO content must be visible, useful and quotable—not hidden keyword text.
- SEO must be accurate and compliant; avoid keyword stuffing and unverifiable comparisons.

## 9. Generated pages and source ownership

- English `index.html`, `features.html`, `faq.html` and `pricing.html` are source pages.
- Chinese and Arabic counterparts are generated by `scripts/generate-language-pages.mjs`.
- Modify source pages first, regenerate localized output, then review the generated diff.
- Never hand-edit generated pages as the only fix because regeneration would erase it.

## 10. Verification gate

Before completion:

1. Run `node --check` for every changed JavaScript file.
2. Run SEO/GEO, CTA and pricing checks.
3. Check `git diff --check`.
4. Preview representative desktop and mobile routes.
5. Verify English, Chinese and Arabic; explicitly inspect RTL.
6. Verify mobile navigation, CTA/modal flow, footer contrast and logo behaviour.
7. Confirm no browser console errors on representative routes.
8. Run `npm run test:performance`, `npm run test:quality` and `npm run test:visual`.

## 11. Upgrade notes and commits

- Material releases update `CHANGELOG.md` and the status table in `UPGRADE_PLAN.md`.
- Explain architecture changes, user-visible changes, verification and known migration work.
- Create a focused Git commit automatically after checks pass when the user has requested automatic commits.
- Do not include unrelated dirty-worktree files in that commit.
- Commit messages use a concise conventional prefix such as `feat(site):`, `refactor(site):` or `fix(site):`.

## 12. Non-regression checklist

- [ ] All three locale routes render static localized content.
- [ ] Arabic pages remain correct RTL.
- [ ] Header and mobile menu work.
- [ ] CTA and modal flows work.
- [ ] Footer contrast is readable.
- [ ] Logo behaviour follows the page rule.
- [ ] Canonical, `hreflang`, JSON-LD and sitemap remain valid.
- [ ] Route, WCAG, keyboard, performance and visual gates pass.
- [ ] No new duplicate token system or unexplained override layer was introduced.
- [ ] Upgrade notes and focused commit are complete.
