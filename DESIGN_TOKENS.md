# Aliao AI Design Tokens — v7

The executable source of truth is [`css/tokens.css`](css/tokens.css). Shared interactive components consume it through [`css/components/runtime.css`](css/components/runtime.css); values must not be copied into page-local style blocks.

## Brand direction

- Base: neutral black and warm white.
- Surfaces: `#070708`, `#0d0d10`, `#141419`, `#ffffff`, `#f6f6f3`.
- Content: `#111113` on light surfaces; white with muted grey on dark surfaces.
- Accents: violet is primary; mint, cyan, amber and rose communicate state or category.
- Corporate blue is not a primary Aliao brand colour.

## Layout

| Token | Default | Purpose |
| --- | ---: | --- |
| `--content-max` | `1240px` | Maximum content width |
| `--content-gutter` | `48px` | Desktop horizontal page gutter |
| `--content-gutter-mobile` | `32px` | Mobile horizontal page gutter |
| `--section-y` | `120px` | Standard section rhythm |
| `--section-y-compact` | `88px` | Compact section rhythm |
| `--section-y-mobile` | `78px` | Mobile section rhythm |

Use an 8px rhythm for component spacing. Optical adjustments of 2–4px are allowed for typography and icons.

## Typography

| Token | Value |
| --- | --- |
| `--font-sans` | Geist with system fallback |
| `--font-mono` | Geist Mono with system fallback |
| `--font-zh` | Noto Sans SC with Geist fallback |
| `--font-ar` | Noto Sans Arabic with Geist fallback |
| `--type-display` | `clamp(58px, 7.4vw, 104px)` |
| `--type-page-title` | `clamp(48px, 6.4vw, 82px)` |
| `--type-section-title` | `clamp(38px, 4.5vw, 58px)` |
| `--type-card-title` | `20px` |
| `--type-body` | `16px` |
| `--type-body-small` | `14px` |

Display headings use compact leading and negative tracking. Body text uses comfortable leading between 1.65 and 1.75. Arabic tracking must remain natural and must not inherit Latin letter spacing.

## Shape and depth

| Token | Value | Use |
| --- | ---: | --- |
| `--radius-control` | `12px` | Buttons, inputs and compact controls |
| `--radius-card` | `18px` | Cards and list panels |
| `--radius-panel` | `28px` | Large feature and CTA panels |
| `--shadow-card` | soft neutral shadow | Elevated light cards |
| `--shadow-dark` | deep neutral shadow | Product UI on dark surfaces |

Borders carry most hierarchy. Shadows appear only on hover or genuinely elevated product panels.

## Motion

| Token | Value |
| --- | --- |
| `--motion-fast` | `180ms` |
| `--motion-base` | `240ms` |
| `--motion-slow` | `750ms` |
| `--ease-standard` | `cubic-bezier(.22, 1, .36, 1)` |

Use motion to explain entry, hierarchy or state. All non-essential animation must collapse under `prefers-reduced-motion`.

## Compatibility aliases

`css/tokens.css` currently exposes `--black`, `--paper`, `--violet`, `--sub-*` and related aliases while older modules are migrated. These aliases are transitional: new work uses canonical `--color-*`, `--line-*`, `--radius-*`, `--shadow-*` and `--motion-*` names.

## Governance

1. Change a token only when the decision should affect multiple components.
2. Do not redefine global tokens inside a page selector.
3. Add a new token only when at least two components need the decision or when it expresses a semantic state.
4. Update this document and `CHANGELOG.md` when token meaning changes.
5. Validate English, Chinese and Arabic after typography or spacing changes.
