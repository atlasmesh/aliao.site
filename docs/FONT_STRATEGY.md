# Font Resilience and Self-Hosting Strategy

> **Status (2026-10-08): implemented.** Geist, Geist Mono, Noto Sans SC and Noto Sans Arabic are self-hosted from `fonts/` (official Fontsource variable WOFF2, SIL OFL 1.1; provenance, versions, SHA-256 hashes and licences in `fonts/README.md`). All Google Fonts links, preconnects and the `css/subpages.css` import were removed. Family names, fallback stacks and weight ranges are unchanged, and the visual baselines were not updated. The text below is the original plan and rationale. Space Grotesk remains unresolved.

This document turns the Google Fonts findings in `docs/ASSET_AUDIT.md` into a migration plan. This work package made no network requests, downloaded no fonts and did not change the rendered CSS.

## Current inventory

The 12 core-route HTML files load a Google Fonts stylesheet directly, and `css/subpages.css` imports another Google Fonts stylesheet for secondary pages. Both URLs request `display=swap`; the repository has no local `@font-face` declarations.

| Family | Requested weights | Current role and fallback |
| --- | --- | --- |
| Geist | 400, 500, 600, 700 | Primary Latin sans. `--font-sans` falls back to `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, then generic `sans-serif`. |
| Geist Mono | 400, 500 | Labels and code-like UI. `--font-mono` falls back to `SFMono-Regular`, Consolas, then generic `monospace`. |
| Noto Sans SC | 400, 500, 600, 700 | Simplified Chinese and a fallback in older secondary-page stacks; it ultimately falls through to the Latin system stack or generic `sans-serif`. |
| Noto Sans Arabic | 400, 500, 600, 700 | UAE Arabic core pages; it ultimately falls through to the Latin system stack and generic `sans-serif`. |

The CSS also names **Space Grotesk** in the download, blog, case and comparison page modules, but no Google Fonts request or local `@font-face` supplies it. Unless a visitor already has Space Grotesk installed, those pages therefore resolve to the following `Noto Sans SC`/generic sans fallback today. Supplying Space Grotesk later would be a visual change and must not be bundled into a resilience-only migration without reviewed baselines.

Across the stylesheets, declared weights include 400, 500, 520, 550, 560, 600, 650, 700, 800 and 900. The remote requests only provide the weights in the table, so browsers may select the nearest available face or synthesize intermediate/heavier weights. A self-hosting change must either preserve that behaviour deliberately or move to a licensed variable font and verify the resulting metrics.

## Recommended fallback stacks

Keep the existing stacks during the first self-hosting migration so a font-source change does not also become a typography redesign:

```css
--font-sans: "Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
--font-mono: "Geist Mono", "SFMono-Regular", Consolas, monospace;
--font-zh: "Noto Sans SC", var(--font-sans);
--font-ar: "Noto Sans Arabic", var(--font-sans);
```

The current CSS already has a generic fallback for every named family, and the Google Fonts URLs already opt into `swap`. No corrective CSS change is required in this work package. A later, visually reviewed typography pass may test script-specific local fallbacks such as PingFang SC/Microsoft YaHei for Chinese and Tahoma/Arial for Arabic, but inserting them now could change line breaks and component height on systems where those fonts are installed.

For self-hosted faces, use `font-display: swap` in every `@font-face` rule. This keeps text visible during font loading and matches the current Google Fonts request. Review `optional` only with real repeat-view and layout-shift measurements; do not use `block` for public-page copy.

## Self-hosting migration

1. Resolve the Space Grotesk inconsistency first: either replace those stale declarations with the existing Geist stack after visual review, or add the family and its actual weights to the licensed self-hosting scope.
2. Obtain font files only from each project's official release source. Record upstream URL, release/version, file hash and retrieval date.
3. Prefer WOFF2. Subset by script only when the subset tooling and glyph coverage are reproducible; preserve Latin symbols used by technical UI, the required Simplified Chinese repertoire, and Arabic shaping marks and numerals.
4. Add local `@font-face` rules for the approved family/style/weight matrix. Use explicit weight ranges for variable fonts or exact weights for static files, and add `font-display: swap` to every rule.
5. Keep existing family names and fallback order. Do not combine font delivery changes with letter-spacing, font-size, line-height or weight cleanup.
6. Remove `fonts.googleapis.com` stylesheets and `fonts.gstatic.com` connection hints only after all English, Chinese and Arabic routes resolve their intended local faces with third-party requests blocked.
7. Re-run generation, performance, accessibility and visual gates without updating baselines. Inspect headings, navigation, buttons, code samples, Chinese wrapping and Arabic shaping/RTL at desktop and 390px mobile widths.
8. Measure WOFF2 transfer size and layout shift. Keep only the subsets and weights that are actually required, and document any budget change before release.

## Licence checklist

- [ ] Record the exact licence and copyright notice for every family, weight and subset.
- [ ] Confirm the licence permits web embedding, redistribution, conversion to WOFF2 and subsetting.
- [ ] Preserve required OFL/licence text and reserved font names; do not assume every Google Fonts family has identical conditions.
- [ ] Verify whether renamed modified fonts are required after subsetting or metadata changes.
- [ ] Include licence files next to the self-hosted assets or in a clearly linked third-party notices location.
- [ ] Record the upstream version and hashes so future updates can be audited and reproduced.
- [ ] Review Space Grotesk separately if it remains in scope; a CSS family name is not proof that an approved font binary or licence is present.

## Privacy and operational impact

Today, a first visit to affected pages can contact `fonts.googleapis.com` for CSS and `fonts.gstatic.com` for font binaries. That exposes normal connection metadata such as the visitor's IP address and user agent to an additional party, and availability or blocking of those domains affects which font renders. The site remains readable because the CSS has fallback stacks, but text metrics can shift when the remote face arrives or fails.

Self-hosting removes those font-specific third-party requests and makes font availability subject to the site's own caching, deployment and incident controls. It also makes the site responsible for font bandwidth, correct MIME/CORS behaviour, cache invalidation, security updates and licence retention. Font files should use content-fingerprinted names before receiving a long-lived immutable cache policy.
