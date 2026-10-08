# aliao-ai-website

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
- Run pre-deploy pipeline (templates + SEO/GEO + CSS + pricing + CTA + performance + accessibility + visual regression):
  - `./scripts/deploy.sh`
- Publish after checks:
  - `./scripts/deploy.sh --deploy`
