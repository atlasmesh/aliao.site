# Production Header Policy Draft

Status: **declared in `_headers` (PR for review) — becomes active only after merge and deploy; verify on staging first**

The repository declares its static asset binding in `wrangler.jsonc`. The proposal below is now expressed in the root `_headers` file, which Cloudflare Workers static assets read at deploy time. Note that Cloudflare merges headers from all matching rules instead of overriding them, so each path must match exactly one `Cache-Control` rule. `scripts/serve-static.mjs` deliberately remains a hosting-neutral local test server and is not evidence of production behaviour.

`npm run test:headers` therefore reports the policy as **undeclared**, emits a CI warning and exits successfully. Once an active declarative production policy is added, the same check becomes a failing validation gate.

## Proposed policy

| Resource class | Proposed `Cache-Control` | Reason |
| --- | --- | --- |
| `/` and HTML | `public, max-age=0, must-revalidate` | Content and metadata should revalidate instead of being held as a long-lived page. |
| Unversioned files under `/css/`, `/js/` and `/assets/` | `public, max-age=3600, stale-while-revalidate=86400` | A short browser lifetime improves repeat loads without making updates difficult to revoke. |
| Content-fingerprinted static files | `public, max-age=31536000, immutable` | A changed file receives a new URL, so a one-year immutable lifetime is safe. Do not use this policy for the repository's current unversioned filenames. |

Apply these security headers to HTML at minimum, and preferably to all responses:

```text
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
```

The deploy layer may also review Content Security Policy, Permissions Policy and Strict Transport Security, but those require a separate inventory and rollout. They are intentionally not invented by this work package.

## Declarative shape for review

The following is an implementation-neutral sketch. Translate it into the syntax supported by the selected production platform only after review; keeping it in this Markdown document does not alter production responses.

```text
all responses:
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin

HTML routes:
  Cache-Control: public, max-age=0, must-revalidate

/css/*, /js/*, /assets/* (current unversioned files):
  Cache-Control: public, max-age=3600, stale-while-revalidate=86400

fingerprinted assets only:
  Cache-Control: public, max-age=31536000, immutable
```

## Adoption checklist

1. Confirm which layer owns production headers and how rule precedence works.
2. Ensure extensionless and directory-index routes receive the HTML policy.
3. Use filename fingerprints, not query strings alone, before enabling `immutable`.
4. Add the reviewed declarative configuration without modifying the local preview server.
5. Run `npm run test:headers`, deploy to a staging URL, and inspect actual `HEAD`/`GET` responses before production rollout.
