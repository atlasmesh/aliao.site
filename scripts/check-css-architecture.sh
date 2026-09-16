#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

echo "Checking canonical token ownership..."
test -f css/tokens.css
grep -q -- '--color-black:' css/tokens.css
grep -q '@import url("/css/tokens.css")' css/aliao-ai.css
grep -q '@import url("/css/tokens.css")' css/subpages.css
grep -q '@import url("/css/tokens.css")' css/components/runtime.css

if grep -n '^:root' css/aliao-ai.css css/subpages.css css/components/*.css css/pages/*.css; then
  echo "Global tokens must be defined only in css/tokens.css." >&2
  exit 1
fi

echo "Checking production pages for embedded style blocks..."
if grep -n '<style>' download.html 403.html 404.html 405.html blog/*.html cases/*.html compare/*.html; then
  echo "Move page CSS into its owning css/pages module." >&2
  exit 1
fi

echo "Checking family stylesheet ownership..."
for page in blog/*.html; do grep -q '/css/pages/blog.css' "$page"; done
for page in cases/*.html; do grep -q '/css/pages/cases.css' "$page"; done
for page in compare/*.html; do grep -q '/css/pages/compare.css' "$page"; done
grep -q '/css/pages/download.css' download.html

echo "Checking runtime component ownership..."
runtime_pages=(download.html 403.html 404.html 405.html blog/*.html cases/*.html compare/*.html)
for page in "${runtime_pages[@]}"; do
  grep -q '/css/components/runtime.css' "$page"
done

if grep -n 'css/style\.css' "${runtime_pages[@]}"; then
  echo "Secondary pages must not load the retired legacy stylesheet." >&2
  exit 1
fi

if [[ -e css/style.css ]]; then
  echo "css/style.css has been retired; do not recreate the legacy bundle." >&2
  exit 1
fi

if rg -n 'css/style\.css' --glob '*.html' --glob '!dist/**'; then
  echo "Production HTML must use owned design-system modules." >&2
  exit 1
fi

if grep -nE '^\.(header|nav|footer|floating-btns|modal-content)([[:space:][:punct:]]|$)' css/subpages.css; then
  echo "Runtime shell components belong in css/components/runtime.css." >&2
  exit 1
fi

if grep -n 'style="' download.html 403.html 404.html 405.html blog/*.html cases/*.html compare/*.html; then
  echo "Static presentation attributes are not allowed on secondary pages." >&2
  exit 1
fi

if grep -n 'style=' js/main.js; then
  echo "Runtime component presentation belongs in CSS, not JavaScript strings." >&2
  exit 1
fi

echo "Checking core mobile navigation contract..."
core_pages=(index.html features.html faq.html pricing.html zh/index.html zh/features.html zh/faq.html zh/pricing.html ar/index.html ar/features.html ar/faq.html ar/pricing.html)
for page in "${core_pages[@]}"; do
  grep -q '@generated:core-header:start' "$page"
  grep -q '@generated:final-cta:start' "$page"
  grep -q '@generated:core-footer:start' "$page"
  grep -q '@generated:structured-data:start' "$page"
  grep -q 'class="menu-toggle"' "$page"
  grep -q 'aria-controls="mobileNav"' "$page"
  grep -q 'class="mobile-nav" id="mobileNav"' "$page"
  grep -q 'class="mobile-languages"' "$page"
done

node scripts/generate-language-pages.mjs --check

echo "CSS architecture check passed."
