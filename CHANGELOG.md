# Changelog

All material Aliao AI website upgrades are recorded here.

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
