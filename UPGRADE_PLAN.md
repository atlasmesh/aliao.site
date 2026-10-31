# Aliao AI Website Upgrade Plan

Updated: 2026-10-31
Current target: **3.0.3 — consistent terminology, sales confirmation wording and FAQ/schema assertions**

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
| 2.7 | Continuous integration, font strategy and asset resilience | Complete for CI gates and documentation; production header and font self-hosting changes shipped; remaining follow-ups listed below |
| 3.0-R3 | Investor-grade UI polish, shared capability cards, responsive accessibility and RTL | Source complete; browser gates require CI because the local sandbox rejects the preview listener with `EPERM` |
| 3.0-R4 | Static performance and accessibility cleanup, deferred analytics and shared third-party runtime | Source complete; browser gates require CI because the local sandbox rejects the preview listener with `EPERM` |
| 3.0-R5 | Generator metadata model, public-facts registry, font consistency and dead-code/resource cleanup | Source complete; deterministic non-browser gates run locally, while browser gates remain CI-owned |
| 3.0.1 | Cautious channel copy, shared localized FAQ/schema and aligned public-facts/AI discovery boundaries | Compliance tightening complete; static gates pass; quality/visual suites blocked by local preview `EPERM` |
| 3.0.2 | Chinese/Arabic demonstration copy, external-facing AI discovery wording and validation follow-up | User-reported outside-sandbox quality **36/36 passed**; visual failed homepage desktop **264658px**, pricing desktop full page **3235 vs 3175** height / **157567px**, FAQ mobile navigation **13071px**, Arabic mobile RTL **50580px**. All match `64bb97f`: existing baseline drift pending the owner's decision. See `docs/VALIDATION_3.0.2.md` |
| 3.0.3 | Chinese/Arabic terminology, sales confirmation wording, shared FAQ/schema and browser regression assertions | Static gates pass; all 36 FAQ pairs match verbatim. Quality discovers 42 tests; quality/visual execution is blocked by sandbox preview `EPERM`. See `docs/VALIDATION_3.0.3.md`; no commit, push or deployment |

## 3.0.1 compliance tightening

- Native messaging and API/webhook/plugin/MCP extensions replace unsupported channel availability assertions; specific channel availability and integration status must be confirmed with Aliao sales. Six channel records remain `needs-founder-evidence`.
- Shared FAQ generation preserves exact visible/schema text, one FAQPage per homepage/FAQ page and locale-specific `inLanguage`. Metadata, pricing, deployment choices, CSS, deployment configuration, `.assetsignore` and visual baselines are unchanged.
- Validation is recorded in `docs/VALIDATION_3.0.1.md`. Browser gates still require a permitted preview environment; this iteration is not committed, pushed or deployed.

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
- Workflows are pinned to `ubuntu-24.04` so Linux rendering (and the committed baselines) do not drift when `ubuntu-latest` migrates; moving to a newer runner requires regenerating baselines with the `Visual baselines` workflow.
- Visual baselines are platform-specific (`*-darwin.png`, `*-linux.png`). Linux baselines are generated by the manual `Visual baselines` workflow and committed after review; the Quality workflow skips the visual step with a warning until they exist.
- Preserve the 2.6 budgets; increases require a documented product reason and measured review.

### First work package — complete (2026-10-08)

- Added push and pull-request CI for deterministic generation, JavaScript syntax, SEO/GEO, CTA, Pricing, CSS architecture, asset-audit freshness, accessibility, route, keyboard, performance and visual gates.
- CI installs the pinned Playwright Chromium runtime and uploads `test-results` when the visual gate fails.
- Added a deterministic repository-wide HTML/CSS/JavaScript audit of remote fonts and third-party assets, with domains, source references, purpose and self-hosting/fallback guidance in `docs/ASSET_AUDIT.md`.

### Second work package — complete (2026-10-08)

- Added hosting-neutral production cache and security-header verification to local scripts and CI. Because no active production header policy exists, the gate reports a clear warning without failing and points to a review-only policy draft.
- Documented the actual Google Fonts families and weights, existing fallback behaviour, privacy impact, licence checklist and a staged self-hosting migration without downloading fonts or changing typography.
- Confirmed the current Google Fonts URLs already request `display=swap` and every named CSS family has a generic fallback, so no visual CSS or baseline change was needed.

### Post-2.7 follow-up

- Response headers are declared in `_headers` (2.8 branch) and gated by `test:headers`; verify real staging responses after deploy.
- Font self-hosting is implemented (`fonts/`, see `docs/FONT_STRATEGY.md`); stale Space Grotesk declarations were resolved in 3.0-R5. Remaining: review third-party analytics scripts and consent policy.

## 3.0 Round 5 architecture cleanup

```text
page + locale metadata
        |
        v
generate-language-pages.mjs ---> canonical / hreflang / OG locale / JSON-LD
        |                                      |
        v                                      v
 English + zh + ar static pages        SEO/GEO verification

public-facts.json ---> check-public-facts.mjs ---> pre-deploy facts gate
```

- One page model now owns canonical URLs, language alternates, Open Graph locales, localized metadata and JSON-LD inputs; visible FAQ lists and FAQ schema share one copy source. Generated core-page bytes remain unchanged.
- `data/public-facts.json` records only claims already present in repository pages. Channel labels remain explicitly marked `needs-founder-evidence` until implementation evidence is supplied.
- Page-family headings use the existing Geist token stack; unused compatibility aliases, dead comparison selectors and unreferenced screenshot SVGs were removed after repository-wide reference checks.

### 3.0 release checklist

1. Generate twice and confirm idempotence; require `npm run generate -- --check` and `npm run check:facts`.
2. Require SEO/GEO, CTA, Pricing, CSS architecture, performance, headers, asset audit and whitespace checks without raising budgets.
3. Run quality and visual suites in browser-capable CI; review mobile, RTL, keyboard flow and console output.
4. Verify production headers, analytics consent decisions and founder-supplied evidence before release.
5. Keep deployment configuration and visual baselines under their respective owners; do not bundle incidental changes to either.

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
- `npm run test:headers`.
- `npm run test:quality`.
- `npm run test:visual` after installing the pinned Playwright Chromium runtime.

## Definition of done

- Visual and interaction requirements are met without a new override layer.
- A component has one clear owner.
- Generated pages are regenerated and reviewed.
- SEO/GEO and accessibility semantics remain intact.
- Upgrade notes describe the user-visible and architectural changes.
- Unrelated working-tree changes are excluded from the release commit.
