# aliao-ai-website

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
- Run pre-deploy pipeline (generate sitemap + check SEO + pricing + CTA):
  - `./scripts/deploy.sh`
- Publish after checks:
  - `./scripts/deploy.sh --deploy`
