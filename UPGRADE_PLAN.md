# Aliao AI Website Upgrade Plan

Updated: 2026-09-16
Current target: **2.6 Accessibility and Performance**

## Goal

Evolve Aliao AI continuously without accumulating page-level patches. The end state is a single, documented design system with reusable components, static multilingual output, stable SEO/GEO and small page-specific modules.

## Architecture target

```text
css/tokens.css              Design decisions only
css/aliao-ai.css            Shared product and marketing components
css/components/runtime.css  Interactive secondary-page shell
css/subpages.css            Secondary-page content layouts
css/pages/*.css             Page-family layouts
css/page-nav-enhance.css    Scroll progress and quick navigation only
js/aliao-ai.js              New navigation and motion runtime
js/shared-header.js         Editorial-page shared header
js/i18n.js                  Translation catalogue/runtime
scripts/                    Generation and verification gates
scripts/lib/core-components.mjs  Core HTML and JSON-LD templates
tests/visual/               Stable desktop, mobile and RTL baselines
```

`css/style.css` was retired in 2.3 after every production consumer and verification script migrated to an owned module. It must not be recreated.

## Release stages

| Stage | Scope | Status |
| --- | --- | --- |
| 2.0 | English, Chinese and UAE Arabic routes; static localization; RTL | Complete |
| 2.1 | SEO/GEO metadata, structured data, AI discovery files and checks | Complete |
| 2.2-A | Homepage-aligned secondary pages and responsive visual QA | Complete |
| 2.2-B | Canonical v7 tokens, current rules, upgrade notes and focused commits | Complete |
| 2.2-C | Extract inline styles from download/editorial/case/compare pages | Complete |
| 2.3 | Replace legacy header/modal/footer runtime styles and retire `style.css` | Complete |
| 2.4 | Component templates for header, footer, CTA, cards and structured data | Complete |
| 2.5 | Automated visual regression snapshots for desktop, mobile and RTL | Complete |
| 2.6 | Automated accessibility checks and performance budgets | Next |

## Migration rules

1. Refactor one ownership boundary at a time; do not mix page copy changes with runtime rewrites unless required.
2. Extract existing behaviour before changing it, then compare desktop, mobile and RTL output.
3. Replace duplicated selectors at the source; do not add stronger selectors to win the cascade.
4. Keep compatibility aliases only until every consumer has migrated.
5. Delete obsolete CSS immediately after its final consumer is removed.
6. Source pages are English; localized core pages are generated and reviewed.
7. Every stage updates the changelog and produces a focused commit after verification.

## 2.6 work package

- Add automated landmark, heading, label, contrast and keyboard checks on representative routes.
- Establish practical page-weight and runtime budgets for the static marketing site.
- Detect broken local links, missing assets and console errors across all generated core routes.
- Keep accessibility and performance checks deterministic enough to run before every deployment.
- Document exception handling so genuine product requirements are explicit rather than silently ignored.

## Required verification

- `node --check` for changed JavaScript.
- `bash scripts/check-seo.sh`.
- `node scripts/check-seo-geo.mjs`.
- `bash scripts/check-cta.sh`.
- `bash scripts/check-pricing-structure.sh` and `bash scripts/check-pricing.sh`.
- `bash scripts/check-css-architecture.sh`.
- `git diff --check`.
- Desktop and 390px mobile preview.
- English, Simplified Chinese and UAE Arabic/RTL preview.
- Browser console error review.
- `npm run test:visual` after installing the pinned Playwright Chromium runtime.

## Definition of done

- Visual and interaction requirements are met without a new override layer.
- A component has one clear owner.
- Generated pages are regenerated and reviewed.
- SEO/GEO and accessibility semantics remain intact.
- Upgrade notes describe the user-visible and architectural changes.
- Unrelated working-tree changes are excluded from the release commit.
