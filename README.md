# aliao-ai-website

Static multilingual website for Aliao AI. English core pages are the source; Simplified Chinese and UAE Arabic core pages are deterministic generated output.

## 2.x to 3.0

- 2.x established the v7 design tokens, owned CSS modules, reusable core components, static localization, SEO/GEO checks, browser quality gates, performance budgets, production headers and self-hosted fonts.
- 3.0 clarifies the product as customizable business IM, customer service and private-community operations with companion apps plus hosted or private deployment; it adds investor-facing diligence copy, a compact capability system and a repository-verified public-facts registry.
- Claims without repository evidence are not promoted as facts. Founder evidence requests live in `docs/INVESTOR_FACTS_NEEDED.md`; the public registry lives in `data/public-facts.json`.

## Architecture

```text
English source HTML + js/i18n.js + scripts/lib/core-components.mjs
                              |
                              v
              scripts/generate-language-pages.mjs
                    |                    |
                    v                    v
              zh/*.html             ar/*.html

css/tokens.css -> shared CSS modules -> css/pages/*.css
data/public-facts.json -> scripts/check-public-facts.mjs
generated/static output -> SEO, CTA, Pricing, CSS, asset, header and performance gates
```

## Local preview

- Install the pinned test runtime: `npm ci`
- Install its Chromium build once: `npx playwright install chromium`
- Start the static site: `npm run serve`
- Open `http://127.0.0.1:4175`

## Visual regression

- Compare the four desktop, mobile and Arabic RTL reference views: `npm run test:visual`
- After reviewing an intentional visual change, update baselines: `npm run test:visual:update` (macOS baselines). Linux baselines come from the manual `Visual baselines` GitHub workflow artifact.
- Baselines live in `tests/visual/__snapshots__/` and must be committed with the design change.
- Never update snapshots only to make a failed test green; inspect the diff and fix unintended layout changes first.

## Accessibility, routes and performance

- Run static generation drift, all 12 core route checks, WCAG audits and keyboard flows: `npm run test:quality`
- Check page, stylesheet, script and aggregate transfer budgets: `npm run test:performance`
- Quality tests cover landmark and heading structure, duplicate IDs, local links/assets, browser console failures, mobile navigation, skip-link focus and representative WCAG 2.2 A/AA scans.
- Performance budgets live in `scripts/check-performance.mjs`; raise them only after a measured and documented product decision.

## SEO scripts

- Source of truth for SEO indexable pages:
  - `./scripts/seo-pages.txt`
- Regenerate sitemap with git-based `lastmod`:
  - `./scripts/generate-sitemap.sh`
- Run SEO consistency checks:
  - `./scripts/check-seo.sh`
- Run pricing structure checks:
  - `./scripts/check-pricing.sh`
  - Guards pricing card/ribbon/style structure
- Run CTA guard checks:
  - `./scripts/check-cta.sh`
  - Guards key CTA anchors and action IDs on `index.html` / `download.html`
- Compatibility wrapper (runs both checks above):
  - `./scripts/check-pricing-structure.sh`
- Validate the public-facts registry and its repository evidence:
  - `npm run check:facts`
- Run pre-deploy pipeline (templates + SEO/GEO + CSS + pricing + CTA + performance + accessibility + visual regression):
  - `./scripts/deploy.sh`
- Publish after checks:
  - `./scripts/deploy.sh --deploy`

## 3.0 release checklist

- Run generation twice, then `npm run generate -- --check`; confirm the second run creates no further diff.
- Run facts, SEO/GEO, CTA, Pricing, CSS architecture, performance, headers, asset audit, changed-JavaScript syntax and `git diff --check` gates.
- In a browser-capable environment, review desktop, 390px mobile and Arabic RTL, then run `npm run test:quality` and `npm run test:visual` without regenerating baselines merely to silence a mismatch.
- Verify staging response headers, analytics consent policy and current commercial/product claims before production promotion.
- Deployment configuration and visual baselines are managed by their respective owners; this release flow must not rewrite them incidentally.
