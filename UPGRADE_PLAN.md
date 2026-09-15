# Aliao AI Website Upgrade Plan

Updated: 2026-09-15
Current target: **2.2 Architecture Foundation**

## Goal

Evolve Aliao AI continuously without accumulating page-level patches. The end state is a single, documented design system with reusable components, static multilingual output, stable SEO/GEO and small page-specific modules.

## Architecture target

```text
css/tokens.css              Design decisions only
css/aliao-ai.css            Shared product and marketing components
css/subpages.css            Secondary-page layouts during migration
css/page-nav-enhance.css    Scroll progress and quick navigation only
js/aliao-ai.js              New navigation and motion runtime
js/shared-header.js         Editorial-page shared header
js/i18n.js                  Translation catalogue/runtime
scripts/                    Generation and verification gates
```

`css/style.css` is a legacy dependency. It will be reduced by moving still-used components into explicit modules, verifying them, and deleting dead or duplicated selectors. It must not receive new visual systems.

## Release stages

| Stage | Scope | Status |
| --- | --- | --- |
| 2.0 | English, Chinese and UAE Arabic routes; static localization; RTL | Complete |
| 2.1 | SEO/GEO metadata, structured data, AI discovery files and checks | Complete |
| 2.2-A | Homepage-aligned secondary pages and responsive visual QA | Complete |
| 2.2-B | Canonical v7 tokens, current rules, upgrade notes and focused commits | Complete |
| 2.2-C | Extract inline styles from download/editorial/case/compare pages | Complete |
| 2.3 | Replace legacy header/modal/footer runtime styles and retire dead `style.css` rules | Next |
| 2.4 | Component templates for header, footer, CTA, cards and structured data | Planned |
| 2.5 | Automated visual regression snapshots for desktop, mobile and RTL | Planned |

## Migration rules

1. Refactor one ownership boundary at a time; do not mix page copy changes with runtime rewrites unless required.
2. Extract existing behaviour before changing it, then compare desktop, mobile and RTL output.
3. Replace duplicated selectors at the source; do not add stronger selectors to win the cascade.
4. Keep compatibility aliases only until every consumer has migrated.
5. Delete obsolete CSS immediately after its final consumer is removed.
6. Source pages are English; localized core pages are generated and reviewed.
7. Every stage updates the changelog and produces a focused commit after verification.

## 2.3 work package

- Inventory the selectors in `style.css` that are still used by secondary pages.
- Move shared header, mobile navigation, modal, footer and floating-action runtime styles into owned component modules.
- Remove duplicate and dead legacy selectors after representative interaction tests pass.
- Replace remaining legacy blue variables in functional components with canonical semantic tokens.
- Update pages to stop loading `style.css` once their final dependency is removed.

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

## Definition of done

- Visual and interaction requirements are met without a new override layer.
- A component has one clear owner.
- Generated pages are regenerated and reviewed.
- SEO/GEO and accessibility semantics remain intact.
- Upgrade notes describe the user-visible and architectural changes.
- Unrelated working-tree changes are excluded from the release commit.
