# DESIGN TOKENS (v6)

This file defines the unified visual tokens applied in `css/style.css`.

## Layout
- `--t-content-max`: `1160px`
- `--t-section-y-desktop`: `96px`
- `--t-section-y-mobile`: `56px`
- `--t-head-gap-desktop`: `36px`
- `--t-head-gap-mobile`: `24px`

## Typography
- `--t-fs-h1`: `clamp(34px, 4vw, 44px)`
- `--t-fs-h2`: `clamp(28px, 3.1vw, 36px)`
- `--t-fs-h3`: `20px`
- `--t-fs-body`: `16px`
- `--t-fs-body-sm`: `14px`
- `--t-lh-h`: `1.24`
- `--t-lh-body`: `1.72`
- `--t-lh-body-sm`: `1.68`

## Radius
- `--t-radius-btn`: `12px`
- `--t-radius-btn-lg`: `14px`
- `--t-radius-card`: `16px`

## Border & Shadow
- `--t-line-soft`: `rgba(148, 163, 184, 0.28)`
- `--t-shadow-card`: `0 1px 2px rgba(15, 23, 42, 0.04), 0 6px 18px rgba(15, 23, 42, 0.04)`
- `--t-shadow-card-hover`: `0 8px 24px rgba(15, 23, 42, 0.08)`
- `--t-shadow-btn`: `0 6px 16px rgba(22, 119, 255, 0.2)`
- `--t-shadow-btn-hover`: `0 10px 22px rgba(22, 119, 255, 0.24)`

## Motion
- `--t-motion-fast`: `180ms`
- `--t-motion-base`: `240ms`
- `--t-ease-standard`: `cubic-bezier(0.22, 1, 0.36, 1)`

## Practical rules
- Keep CTA text concise (2-4 Chinese chars preferred on mobile).
- Use one primary CTA per section.
- Keep body text color in muted neutral (`#64748b`) for enterprise tone.
- Prefer light card shadows and low-contrast borders.
