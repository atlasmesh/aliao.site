# Aliao AI Website Upgrade Plan

Updated: 2026-10-08
Current target: **2.7 Continuous Integration and Asset Resilience**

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
tests/quality/              Route, WCAG and keyboard release gates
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
| 2.6 | Automated accessibility checks and performance budgets | Complete |
| 2.7 | Continuous integration, font strategy and asset resilience | In progress — CI and asset audit complete |

## Migration rules

1. Refactor one ownership boundary at a time; do not mix page copy changes with runtime rewrites unless required.
2. Extract existing behaviour before changing it, then compare desktop, mobile and RTL output.
3. Replace duplicated selectors at the source; do not add stronger selectors to win the cascade.
4. Keep compatibility aliases only until every consumer has migrated.
5. Delete obsolete CSS immediately after its final consumer is removed.
6. Source pages are English; localized core pages are generated and reviewed.
7. Every stage updates the changelog and produces a focused commit after verification.

## 2.6 completed work package

- Automated landmark, heading, duplicate-ID, contrast and keyboard checks cover representative routes.
- Practical page-weight and aggregate CSS/JavaScript budgets protect the static marketing site.
- Broken local links, missing assets and console errors are detected across all generated core routes.
- Accessibility and performance checks run deterministically before every deployment.
- Decorative product simulations are explicitly inert instead of appearing as unusable controls to assistive technology.

## 2.7 work package

- Run the existing generation, SEO/GEO, architecture, accessibility, performance and visual gates in continuous integration.
- Audit remote font and third-party asset dependencies, then define a privacy-conscious fallback or self-hosting strategy.
- Add cache/header verification for production assets without coupling local previews to a hosting provider.
- Keep baseline updates reviewable and store failed visual artifacts for diagnosis.
- Preserve the 2.6 budgets; increases require a documented product reason and measured review.

### First work package — complete (2026-10-08)

- Added push and pull-request CI for deterministic generation, JavaScript syntax, SEO/GEO, CTA, Pricing, CSS architecture, asset-audit freshness, accessibility, route, keyboard, performance and visual gates.
- CI installs the pinned Playwright Chromium runtime and uploads `test-results` when the visual gate fails.
- Added a deterministic repository-wide HTML/CSS/JavaScript audit of remote fonts and third-party assets, with domains, source references, purpose and self-hosting/fallback guidance in `docs/ASSET_AUDIT.md`.

### Remaining 2.7 work

- Add hosting-neutral production cache/header verification.
- Implement reviewed self-hosting or fallback changes from the asset audit in a separate visual-change work package.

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
- `npm run test:performance`.
- `npm run test:quality`.
- `npm run test:visual` after installing the pinned Playwright Chromium runtime.

## Definition of done

- Visual and interaction requirements are met without a new override layer.
- A component has one clear owner.
- Generated pages are regenerated and reviewed.
- SEO/GEO and accessibility semantics remain intact.
- Upgrade notes describe the user-visible and architectural changes.
- Unrelated working-tree changes are excluded from the release commit.
