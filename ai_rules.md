# AI Rules - Aliao Website

Last Updated: 2026-03-06
Scope: `/Users/laok/Documents/GitHub/aliao-ai-website`

## 1) Product Goal
- Website type: Enterprise ToB official site.
- Target users: CTO / VP Engineering / enterprise decision makers.
- Primary goal: high-quality lead conversion, not traffic volume.
- Tone: professional, concise, risk-controlled, delivery-oriented.

## 2) Language & Copy Rules
- Default language: Simplified Chinese.
- Keep button copy short and clear. Prefer 2-6 Chinese characters.
- Avoid vague CTA text.
- Preferred CTA terms:
  - `免费申请`
  - `体验Demo`
  - `联系我们`
- Avoid overly complex CTA text such as:
  - `申请企业架构评审`
  - `预约基础设施评估`

## 3) UI Design System (Do Not Drift)
- Grid: 8pt rhythm on mobile, consistent spacing scale.
- Radius:
  - Button: 12px-14px
  - Card: 14px-16px
  - Modal: 16px-20px
- Motion:
  - Keep subtle; no heavy animation.
  - Respect `prefers-reduced-motion`.
- Visual style:
  - Enterprise, restrained, clean.
  - Avoid excessive glow/shadow/gradient stacking.
- Typography hierarchy:
  - H1 > H2 > H3 > body must remain stable.
  - Do not use oversized modal titles.

## 4) Header / Navigation Rules
- Mobile header must remain visible at top.
- Mobile menu must:
  - open/close reliably,
  - close on mask tap,
  - close on link click,
  - not remain behind modal.
- Brand logo behavior:
  - `index.html`: logo scrolls to top (`#top`).
  - other pages: logo goes to `/index.html`.

## 5) Modal Rules
- Modal behavior:
  - close with top-right close button,
  - close by clicking overlay,
  - lock background scroll when open.
- `免费申请` must open contact modal style (not demo download modal).
- Demo/download modal style and contact modal style can differ, but both must be:
  - visually balanced on mobile,
  - not clipped,
  - not full-screen unless explicitly required.
- Do not remove modal title/description/actions unless user explicitly asks.

## 6) Link & Jump Rules
- External links open new window with `noopener,noreferrer`.
- Current required links:
  - Web demo: `https://app.aliao.site/`
  - Desktop demo: `https://web.jianliao.net`
  - App download channels: `https://app.7688.us/jianliao`
  - TG support: `https://t.me/aliaoai`
- No hardcoded production homepage redirect logic for local testing.

## 7) Footer Rules
- Footer and bottom CTA must have sufficient contrast.
- Never allow dark text on dark background.
- Footer interactive text (`客服咨询`, domain copy) must remain readable in all states.

## 8) SEO Rules (Compliant Only)
- SEO optimization must remain compliant and legal.
- Focus keywords:
  - 企业即时通讯
  - 私有化部署
  - 加密通讯
  - 高并发
  - 安全稳定
  - 双向撤回
- Keep:
  - unique `title`/`description` per page,
  - consistent canonical usage,
  - Chinese-first metadata for Chinese audience.

## 9) Engineering Rules
- Prefer cleanup over endless override patches.
- When style conflicts grow, refactor to single-source section styles.
- Avoid adding duplicate definitions for same module in many places.
- Before finishing a change:
  - verify key interaction path,
  - run syntax check for changed JS (`node --check`),
  - ensure no regression in mobile menu/modals/footer.

## 10) Change Safety Checklist
- [ ] `免费申请` opens correct modal.
- [ ] Demo links open correct target URLs.
- [ ] Mobile menu opens and closes correctly.
- [ ] Modal does not expose background UI layers.
- [ ] Footer contrast is readable.
- [ ] Logo click behavior follows page rule.

