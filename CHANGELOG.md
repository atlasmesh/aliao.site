# Changelog

All material Aliao AI website upgrades are recorded here.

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

- Shared runtime components still depend on `css/style.css`; they will migrate in stage 2.3 before the legacy file is retired.
- Compatibility token aliases will be removed after the final legacy consumer migrates.
